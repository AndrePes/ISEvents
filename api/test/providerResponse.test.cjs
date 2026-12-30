const test = require("node:test");
const assert = require("node:assert/strict");
const { respondToProviderRequest } = require("../dist/src/functions/respondToProviderRequest");

// Exercise the HTTP handler against a filtered in-memory row and a fake Bird transport.
function setup(t) {
  Object.assign(process.env, { SUPABASE_URL: "https://db.example.org", SUPABASE_SECRET_KEY: "test",
    BIRD_API_KEY: "bk_eu1_test", EMAIL_SENDER: "booking@example.org" });
  const row = { id: "00000000-0000-4000-8000-000000000001", provider_id: "owner", status: "pending",
    customer_name: "Gast", customer_email: "customer@example.org", provider_name: "Licht & Ton",
    offers: [{ name: "Bühne <XL>" }], date_from: "2027-01-01", date_to: "2027-01-02" };
  const bird = { status: 202, sends: [] };
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const req = new Request(input, init);
    const url = new URL(req.url);
    if (url.pathname === "/auth/v1/user") return Response.json({ id: req.headers.get("authorization").split(" ")[1] });
    if (url.hostname === "eu1.platform.bird.com") {
      bird.sends.push({ body: await req.json(), key: req.headers.get("idempotency-key") });
      return new Response(null, { status: bird.status });
    }
    assert.equal(url.pathname, "/rest/v1/ProviderRequests");
    const matches = [...url.searchParams].every(([key, value]) => key === "select" || value === `eq.${row[key]}`);
    if (req.method === "PATCH" && matches) Object.assign(row, await req.json());
    return Response.json(matches ? [row] : []);
  });
  const respond = (decision, token = "owner") => respondToProviderRequest({
    params: { id: row.id }, headers: new Headers(token ? { Authorization: `Bearer ${token}` } : {}),
    json: async () => ({ decision, provider_id: "owner", customer_email: "ignored@example.org" }),
  }, { error() {} });
  return { row, bird, respond };
}

test("only the owner can decide; a decline is final and sends no email", async t => {
  const { row, bird, respond } = setup(t);
  assert.equal((await respond("accept", "")).status, 401);
  assert.equal((await respond("accept", "other-account")).status, 404);
  assert.equal(row.status, "pending");
  assert.deepEqual((await respond("decline")).jsonBody, { status: "declined" });
  assert.equal((await respond("accept")).status, 409);
  assert.equal(bird.sends.length, 0);
});

test("acceptance retries the stored confirmation after a Bird failure, without reversing the decision", async t => {
  const { row, bird, respond } = setup(t);
  bird.status = 503;
  assert.equal((await respond("accept")).status, 502);
  assert.equal(row.status, "accepting");
  assert.equal((await respond("decline")).status, 409);
  bird.status = 202;
  assert.deepEqual((await respond("accept")).jsonBody, { status: "accepted" });
  assert.equal(row.status, "accepted");
  await respond("accept");
  assert.equal(bird.sends.length, 2);
  assert.deepEqual(bird.sends[0], bird.sends[1]);
  assert.ok(bird.sends[0].key);
  const mail = bird.sends[0].body;
  assert.deepEqual(mail.to, [row.customer_email]);
  assert.match(mail.html, /Licht &amp; Ton/);
  assert.match(mail.html, /Bühne &lt;XL&gt;/);
  assert.match(mail.html, /verfügbar/);
  assert.match(mail.html, /Kontakt mit Ihnen aufnehmen/);
});
