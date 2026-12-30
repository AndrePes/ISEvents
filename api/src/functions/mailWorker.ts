import { app, InvocationContext } from "@azure/functions";
import { createHash } from "node:crypto";
import { getSupabaseAdmin, requiredSetting } from "../settings";
import { escapeHtml } from "../emailHtml";
import { createBirdSender } from "../birdEmail";
import { BookingRequestMessage, MailItem } from "./types";

function parseMessage(queueEntry: unknown): BookingRequestMessage {
  const parsed = typeof queueEntry === "string" ? JSON.parse(queueEntry) : queueEntry;
  if (!parsed || typeof parsed !== "object") throw new Error("Invalid queue message");

  const message = parsed as BookingRequestMessage;
  if (![1, 2].includes(message.version) || !message.bookingRequestId || !message.customer || !Array.isArray(message.items)) {
    throw new Error("Unsupported queue message");
  }
  return message;
}

function formatDateRange(message: BookingRequestMessage): string {
  const formatter = new Intl.DateTimeFormat("de-DE", { timeZone: "UTC" });
  const from = formatter.format(new Date(`${message.dateFrom}T00:00:00.000Z`));
  const to = formatter.format(new Date(`${message.dateTo}T00:00:00.000Z`));
  return from === to ? from : `${from} – ${to}`;
}

function renderItems(items: MailItem[]): string {
  return `<ul>${items.map((item) => `<li>
    <strong>${escapeHtml(item.name)}</strong><br>
    Anbieter: ${escapeHtml(item.provider.name)}<br>
    Preis: ${escapeHtml(String(item.pricePerEvent))} ${escapeHtml(item.priceUnit)}<br>
    ${escapeHtml(item.description)}
  </li>`).join("")}</ul>`;
}

function renderProviderMail(message: BookingRequestMessage, items: MailItem[]): string {
  return `<html><body>
    <h2>Neue Anfrage</h2>
    <p>Für den Zeitraum <strong>${escapeHtml(formatDateRange(message))}</strong> ist eine neue Anfrage eingegangen.</p>
    <p>Name: ${escapeHtml(message.customer.name)}<br>
    E-Mail: ${escapeHtml(message.customer.email)}<br>
    Telefon: ${escapeHtml(message.customer.phone)}<br>
    Veranstaltung: ${escapeHtml(message.eventType || "–")}<br>
    Gäste: ${escapeHtml(message.guestCount || "–")}</p>
    <p>Nachricht: ${escapeHtml(message.message || "–")}</p>
    <h3>Angefragte Leistungen</h3>
    ${renderItems(items)}
  </body></html>`;
}

function renderCustomerMail(message: BookingRequestMessage): string {
  return `<html><body>
    <h2>Ihre Anfrage bei ISEvents</h2>
    <p>Vielen Dank für Ihre Anfrage. Wir haben die ausgewählten Anbieter informiert.</p>
    <p>Zeitraum: <strong>${escapeHtml(formatDateRange(message))}</strong></p>
    <h3>Ihre Auswahl</h3>
    ${renderItems(message.items)}
  </body></html>`;
}

export async function mailWorker(queueEntry: unknown, context: InvocationContext): Promise<void> {
  const message = parseMessage(queueEntry);
  const supabase = getSupabaseAdmin();

  const { data: requestRow, error: readError } = await supabase
    .from("BookingRequests")
    .select("processing_status")
    .eq("id", message.bookingRequestId)
    .single();
  if (readError) throw new Error(`Booking request could not be read: ${readError.message}`);
  if (requestRow.processing_status === "Completed") {
    context.log(`Booking request ${message.bookingRequestId} was already processed`);
    return;
  }

  const { error: processingError } = await supabase
    .from("BookingRequests")
    .update({ processing_status: "Processing", updated_at: new Date().toISOString() })
    .eq("id", message.bookingRequestId);
  if (processingError) throw new Error(`Booking request could not be claimed: ${processingError.message}`);

  try {
    const itemsByProvider = new Map<string, MailItem[]>();
    for (const item of message.items) {
      const key = message.version === 1 ? item.provider.email : item.provider.id;
      if (!key) throw new Error("Missing provider in queue message");
      const providerItems = itemsByProvider.get(key) ?? [];
      providerItems.push(item);
      itemsByProvider.set(key, providerItems);
    }

    if (message.version === 2) {
      const rows = [...itemsByProvider].map(([providerId, items]) => ({
        booking_request_id: message.bookingRequestId, provider_id: providerId, provider_name: items[0].provider.name,
        customer_name: message.customer.name, customer_email: message.customer.email, customer_phone: message.customer.phone,
        date_from: message.dateFrom, date_to: message.dateTo, offers: items.map(({ id, name }) => ({ id, name })),
      }));
      const { error } = await supabase.from("ProviderRequests").upsert(rows, {
        onConflict: "booking_request_id,provider_id", ignoreDuplicates: true,
      });
      if (error) throw new Error(`Provider requests could not be saved: ${error.message}`);
    }

    const sendEmail = createBirdSender(requiredSetting("BIRD_API_KEY"), requiredSetting("EMAIL_SENDER", "SENDER_ADDRESS"));
    const sends = [...itemsByProvider.entries()].map(([key, items]) => {
      const providerKey = createHash("sha256").update(key).digest("hex");
      return sendEmail(items[0].provider.email, "ISEvents – Neue Anfrage", renderProviderMail(message, items),
        `booking-provider/${message.bookingRequestId}/${providerKey}`);
    });
    sends.push(sendEmail(message.customer.email, "ISEvents – Ihre Anfrage", renderCustomerMail(message),
      `booking-customer/${message.bookingRequestId}`));

    await Promise.all(sends);

    const { error: completedError } = await supabase
      .from("BookingRequests")
      .update({ processing_status: "Completed", updated_at: new Date().toISOString() })
      .eq("id", message.bookingRequestId);
    if (completedError) throw new Error(`Booking request could not be completed: ${completedError.message}`);
  } catch (error) {
    await supabase
      .from("BookingRequests")
      .update({ processing_status: "Failed", updated_at: new Date().toISOString() })
      .eq("id", message.bookingRequestId);
    context.error(error);
    throw error;
  }
}

app.storageQueue("mailWorker", {
  queueName: process.env.MAIL_QUEUE_NAME ?? "mail-requests",
  connection: "AzureWebJobsStorage",
  handler: mailWorker,
});
