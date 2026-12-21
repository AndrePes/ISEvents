import { app, HttpRequest, HttpResponseInit, InvocationContext } from "@azure/functions";
import { createBirdSender } from "../birdEmail";
import { escapeHtml } from "../emailHtml";
import { getSupabaseAdmin, requiredSetting } from "../settings";

const failure = (status: number, error: string): HttpResponseInit => ({ status, jsonBody: { error } });

export async function respondToProviderRequest(request: HttpRequest, context: InvocationContext): Promise<HttpResponseInit> {
  const token = request.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return failure(401, "Bitte melden Sie sich an.");
  const id = request.params.id;
  if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)) return failure(400, "Ungültige Anfrage-ID.");
  const body = await request.json().catch(() => null) as { decision?: string } | null;
  const decision = body?.decision;
  if (decision !== "accept" && decision !== "decline") return failure(400, "Ungültige Antwort.");

  try {
    const db = getSupabaseAdmin();
    const { data: auth, error: authError } = await db.auth.getUser(token);
    if (authError || !auth.user) return failure(401, "Die Anmeldung ist abgelaufen.");
    const providerId = auth.user.id;
    const target = decision === "accept" ? "accepted" : "declined";
    const fields = "id,status,provider_name,customer_name,customer_email,offers,date_from,date_to";
    // Both decisions compete for the same pending row. Once acceptance starts,
    // a failed or uncertain send can be retried, but cannot turn into a decline.
    const claim = await db.from("ProviderRequests").update({ status: decision === "accept" ? "accepting" : "declined" })
      .eq("id", id).eq("provider_id", providerId).eq("status", "pending").select(fields).maybeSingle();
    if (claim.error) throw claim.error;
    let row = claim.data;
    if (!row) {
      const current = await db.from("ProviderRequests").select(fields).eq("id", id).eq("provider_id", providerId).maybeSingle();
      if (current.error) throw current.error;
      row = current.data;
    }
    if (!row) return failure(404, "Anfrage nicht gefunden.");
    if (row.status === target) return { jsonBody: { status: target } };
    if (row.status !== "accepting" || decision !== "accept") return failure(409, "Diese Anfrage wurde bereits beantwortet.");

    const offers = row.offers.map(({ name }: { name: string }) => `<li>${escapeHtml(name)}</li>`).join("");
    const date = (value: string) => value.split("-").reverse().join(".");
    const period = row.date_from === row.date_to ? date(row.date_from) : `${date(row.date_from)} – ${date(row.date_to)}`;
    const html = `<p>Guten Tag ${escapeHtml(row.customer_name)},</p>
      <p>${escapeHtml(row.provider_name)} hat Ihre Anfrage angenommen. Die folgenden Angebote sind für den Zeitraum ${escapeHtml(period)} verfügbar:</p>
      <ul>${offers}</ul><p>Der Anbieter wird Kontakt mit Ihnen aufnehmen, um die Einzelheiten zu besprechen.</p>`;
    try {
      const send = createBirdSender(requiredSetting("BIRD_API_KEY"), requiredSetting("EMAIL_SENDER", "SENDER_ADDRESS"));
      await send(row.customer_email, "ISEvents – Ihre angefragten Angebote sind verfügbar", html, `booking-accepted/${id}`);
    } catch (error) {
      context.error(error);
      return failure(502, "Die Zusage wurde gespeichert. Bitte versuchen Sie den E-Mail-Versand erneut.");
    }
    const { error } = await db.from("ProviderRequests").update({ status: "accepted" })
      .eq("id", id).eq("provider_id", providerId).eq("status", "accepting");
    if (error) throw error;
    return { jsonBody: { status: "accepted" } };
  } catch (error) {
    context.error(error);
    return failure(500, "Die Antwort konnte nicht abgeschlossen werden.");
  }
}

app.http("respondToProviderRequest", {
  methods: ["POST"], authLevel: "anonymous", route: "provider-requests/{id}/response", handler: respondToProviderRequest,
});
