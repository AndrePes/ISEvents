import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import { QueueClient } from "@azure/storage-queue";
import { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAdmin, requiredSetting } from "../settings";
import { termsVersion, privacyVersion } from "../legalDocuments";
import { BookingRequestMessage, CreateBookingRequestBody, MailItem } from "./types";

const queueName = process.env.MAIL_QUEUE_NAME ?? "mail-requests";

class RequestError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

function getQueueClient(): QueueClient {
  return new QueueClient(requiredSetting("AzureWebJobsStorage"), queueName);
}

function assertDate(value: unknown, field: string): asserts value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new RequestError(400, `${field} must use YYYY-MM-DD format`);
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new RequestError(400, `${field} is not a valid date`);
  }
}

function requiredText(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new RequestError(400, `${field} is required`);
  }
  const normalized = value.trim();
  if (normalized.length > maxLength) {
    throw new RequestError(400, `${field} exceeds ${maxLength} characters`);
  }
  return normalized;
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function parseBody(input: unknown) {
  if (!input || typeof input !== "object") {
    throw new RequestError(400, "Request body must be a JSON object");
  }

  const value = input as Partial<CreateBookingRequestBody>;
  const acceptance = value.legalAcceptance;
  if (acceptance?.termsAccepted !== true || acceptance.privacyAcknowledged !== true) {
    throw new RequestError(400, "Bitte stimmen Sie den AGB zu und bestätigen Sie die Kenntnisnahme der Datenschutzerklärung.");
  }
  if (acceptance.termsVersion !== termsVersion || acceptance.privacyVersion !== privacyVersion) {
    throw new RequestError(409, "Die Dokumentversionen haben sich geändert. Bitte laden Sie die Seite neu und prüfen Sie die Dokumente erneut.");
  }
  assertDate(value.dateFrom, "dateFrom");
  assertDate(value.dateTo, "dateTo");
  if (value.dateFrom > value.dateTo) throw new RequestError(400, "dateFrom must not be after dateTo");
  if (!Array.isArray(value.items) || value.items.length === 0) {
    throw new RequestError(400, "At least one item is required");
  }
  if (value.items.length > 100) throw new RequestError(400, "A maximum of 100 items is allowed");

  const itemIds = [...new Set(value.items.map((item, index) =>
    requiredText(item?.id, `items[${index}].id`, 100)))];

  const customerEmail = requiredText(value.customer?.email, "customer.email", 320);
  if (!isEmail(customerEmail)) {
    throw new RequestError(400, "customer.email is invalid");
  }

  return {
    acceptance,
    customer: {
      name: requiredText(value.customer?.name, "customer.name", 200),
      email: customerEmail,
      phone: requiredText(value.customer?.phone, "customer.phone", 100),
    },
    dateFrom: value.dateFrom,
    dateTo: value.dateTo,
    eventType: typeof value.eventType === "string" ? value.eventType.slice(0, 100) : "",
    guestCount: typeof value.guestCount === "string" ? value.guestCount.slice(0, 20) : "",
    message: typeof value.message === "string" ? value.message.slice(0, 4_000) : "",
    itemIds,
  };
}

// Resolve ownership and mail recipients from the catalog, never from browser data.
async function loadItems(db: SupabaseClient, ids: string[]): Promise<MailItem[]> {
  const { data: offers, error } = await db.from("EquipmentServices")
    .select("id,name,description,price,priceUnit,providerId").in("id", ids).eq("visible", true);
  if (error) {
    if (error.code === "22P02") throw new RequestError(400, "Ungültige Angebots-ID.");
    throw new Error("Angebote konnten nicht geladen werden.");
  }
  if (offers.length !== ids.length) throw new RequestError(400, "Ein ausgewähltes Angebot ist nicht mehr verfügbar.");
  const { data: providers, error: providerError } = await db.from("Provider")
    .select("id,name,email").in("id", [...new Set(offers.map(row => row.providerId))]);
  if (providerError) throw new Error("Anbieter konnten nicht geladen werden.");
  const byId = new Map(offers.map(row => [String(row.id), row]));
  const byProvider = new Map(providers.map(row => [row.id, row]));
  return ids.map(id => {
    const row = byId.get(id);
    const provider = byProvider.get(row?.providerId);
    if (!provider?.email || !isEmail(provider.email)) throw new RequestError(400, "Anbieter nicht erreichbar.");
    return { id, name: row.name, description: row.description ?? "", pricePerEvent: Number(row.price) || 0,
      priceUnit: row.priceUnit ?? "", provider: { id: provider.id, name: provider.name, email: provider.email } };
  });
}

async function getAuthenticatedCustomerId(request: HttpRequest, supabase: SupabaseClient): Promise<string | null> {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return null;

  const { data, error } = await supabase.auth.getUser(authorization.slice("Bearer ".length));
  if (error || !data.user) throw new RequestError(401, "Invalid access token");
  return data.user.id;
}

export async function sendMail(
  request: HttpRequest,
  context: InvocationContext
): Promise<HttpResponseInit> {
  let bookingRequestId: string | undefined;
  let supabase: SupabaseClient | undefined;

  try {
    const { itemIds, acceptance, ...body } = parseBody(await request.json());
    supabase = getSupabaseAdmin();
    const customerId = await getAuthenticatedCustomerId(request, supabase);
    const items = await loadItems(supabase, itemIds);
    const { data, error } = await supabase.rpc("create_booking_request_with_acceptance", {
      p_from: `${body.dateFrom}T00:00:00.000Z`,
      p_to: `${body.dateTo}T00:00:00.000Z`,
      p_customer_id: customerId,
      p_acceptance: acceptance,
    });

    if (error?.code === "LA001") {
      throw new RequestError(409, "Bitte laden Sie die Seite neu und bestätigen Sie die aktuellen Dokumente.");
    }
    if (error || typeof data !== "string" || !data) {
      throw new Error(`Booking request could not be saved: ${error?.message ?? "missing id"}`);
    }
    bookingRequestId = data;

    const queueMessage: BookingRequestMessage = { version: 2, bookingRequestId, ...body, items };
    const serializedMessage = JSON.stringify(queueMessage);
    if (Buffer.byteLength(serializedMessage, "utf8") > 48_000) {
      throw new RequestError(413, "Request is too large for the mail queue");
    }

    // Azure Functions Queue triggers expect base64 messages by default.
    await getQueueClient().sendMessage(Buffer.from(serializedMessage, "utf8").toString("base64"));

    return { status: 202, jsonBody: { bookingRequestId, processingStatus: "Pending" } };
  } catch (error) {
    if (bookingRequestId && supabase) {
      await supabase
        .from("BookingRequests")
        .update({ processing_status: "EnqueueFailed", updated_at: new Date().toISOString() })
        .eq("id", bookingRequestId);
    }
    context.error(error);
    const status = error instanceof RequestError ? error.status : 500;
    return {
      status,
      jsonBody: {
        error: status < 500 && error instanceof Error ? error.message : "Booking request could not be queued",
      },
    };
  }
}

app.http("sendMail", { methods: ["POST"], authLevel: "anonymous", handler: sendMail });
