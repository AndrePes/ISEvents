const test = require("node:test");
const assert = require("node:assert/strict");
const { QueueClient } = require("@azure/storage-queue");
const { sendMail } = require("../dist/src/functions/sendMail");
const { legalAcceptance } = require("../dist/src/legalDocuments");

const acceptance = legalAcceptance(true);
const request = proof => ({
  headers: new Headers(),
  json: async () => ({
    customer: { name: "Test", email: "customer@example.org", phone: "123" },
    dateFrom: "2027-01-02", dateTo: "2027-01-03", items: [{ id: "1" }],
    legalAcceptance: proof,
  }),
});
const context = { error() {} };

test("requires both explicit confirmations and current document versions before any database access", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => { throw new Error("Unexpected request"); });
  for (const proof of [undefined, legalAcceptance(false), { ...acceptance, termsAccepted: "true" },
    { ...acceptance, privacyAcknowledged: false }, { ...acceptance, termsAccepted: false }]) {
    assert.equal((await sendMail(request(proof), context)).status, 400);
  }
  for (const key of ["privacyVersion", "termsVersion"]) {
    assert.equal((await sendMail(request({ ...acceptance, [key]: "obsolete" }), context)).status, 409);
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test("writes a guest booking with its evidence atomically and keeps evidence out of the mail queue", async t => {
  Object.assign(process.env, { SUPABASE_URL: "https://db.example.org", SUPABASE_SECRET_KEY: "test",
    AzureWebJobsStorage: "UseDevelopmentStorage=true" });
  let fail = true;
  const calls = [];
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const req = new Request(input, init);
    const path = new URL(req.url).pathname;
    if (path.endsWith("/EquipmentServices")) return Response.json([{ id: "1", name: "Tent", providerId: "p" }]);
    if (path.endsWith("/Provider")) return Response.json([{ id: "p", name: "Provider", email: "p@example.org" }]);
    assert.equal(path, "/rest/v1/rpc/create_booking_request_with_acceptance");
    calls.push(await req.json());
    if (fail) return Response.json({ code: "LA001", message: "Invalid acceptance" }, { status: 400 });
    return Response.json("booking-id");
  });
  const queued = [];
  t.mock.method(QueueClient.prototype, "sendMessage", async encoded => {
    queued.push(JSON.parse(Buffer.from(encoded, "base64").toString("utf8")));
  });
  assert.equal((await sendMail(request(acceptance), context)).status, 409);
  assert.equal(queued.length, 0);
  fail = false;
  assert.equal((await sendMail(request(acceptance), context)).status, 202);
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[1], { p_from: "2027-01-02T00:00:00.000Z", p_to: "2027-01-03T00:00:00.000Z",
    p_customer_id: null, p_acceptance: acceptance });
  assert.equal(queued.length, 1);
  assert.equal(queued[0].bookingRequestId, "booking-id");
  assert.doesNotMatch(JSON.stringify(queued[0]), /acceptance|termsVersion|privacyVersion/i);
});
