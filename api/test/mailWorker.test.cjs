const test = require("node:test");
const assert = require("node:assert/strict");
const { mailWorker } = require("../dist/src/functions/mailWorker");

test("a partial Bird failure retries the same individual messages and only then completes the booking", async (t) => {
  process.env.BIRD_API_KEY = "bk_eu1_test";
  process.env.EMAIL_SENDER = "booking@example.org";
  process.env.SUPABASE_URL = "https://db.example.org";
  process.env.SUPABASE_SECRET_KEY = "test";

  const item = (name, email) => ({ name, description: "", pricePerEvent: 10, priceUnit: "EUR", provider: { name: email, email } });
  const booking = {
    version: 1, bookingRequestId: "booking-1", dateFrom: "2026-09-01", dateTo: "2026-09-01",
    customer: { name: "Customer", phone: "123", email: "customer@example.org" },
    items: [item("Stage", "a@example.org"), item("Lights", "a@example.org"), item("Tent", "b@example.org")],
  };
  const context = { log() {}, error() {} };
  const statuses = ["New"];
  const mails = [];
  let rejectCustomerMail = true;
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const req = new Request(input, init);
    if (new URL(req.url).hostname === "db.example.org") {
      if (req.method === "GET") return Response.json({ processing_status: statuses.at(-1) });
      statuses.push((await req.json()).processing_status);
      return new Response(null, { status: 204 });
    }
    assert.equal(req.url, "https://eu1.platform.bird.com/v1/email/messages");
    assert.equal(req.method, "POST");
    assert.equal(req.headers.get("authorization"), "Bearer bk_eu1_test");
    const mail = await req.json();
    assert.equal(mail.from, "booking@example.org");
    assert.equal(mail.category, "transactional");
    assert.equal(mail.to.length, 1);
    const key = req.headers.get("idempotency-key");
    assert.ok(key);
    mails.push({ ...mail, key });
    return new Response(null, { status: rejectCustomerMail && mail.to[0] === booking.customer.email ? 429 : 202 });
  });

  await assert.rejects(mailWorker(booking, context), /HTTP 429/);
  assert.deepEqual(statuses, ["New", "Processing", "Failed"]);
  const first = mails.splice(0);
  assert.equal(first.length, 3);
  assert.equal(new Set(first.map(mail => mail.key)).size, 3);
  const htmlFor = email => first.find(mail => mail.to[0] === email).html;
  assert.match(htmlFor("a@example.org"), /Stage.*Lights/s);
  assert.doesNotMatch(htmlFor("a@example.org"), /Tent/);
  assert.match(htmlFor("b@example.org"), /Tent/);
  assert.doesNotMatch(htmlFor("b@example.org"), /Stage|Lights/);
  assert.match(htmlFor(booking.customer.email), /Stage.*Lights.*Tent/s);

  rejectCustomerMail = false;
  await mailWorker(booking, context);
  assert.deepEqual(statuses.slice(-2), ["Processing", "Completed"]);
  await mailWorker(booking, context); // redelivery after completion must not send anything
  assert.deepEqual(mails, first);
});

test("two provider accounts sharing a mailbox get separate inbox rows with only their selected offers", async t => {
  Object.assign(process.env, { SUPABASE_URL: "https://db.example.org", SUPABASE_SECRET_KEY: "test",
    BIRD_API_KEY: "bk_eu1_test", EMAIL_SENDER: "booking@example.org" });
  const inbox = new Map();
  const keys = new Set();
  let bookingStatus = "Pending";
  let fail = true;
  t.mock.method(globalThis, "fetch", async (input, init) => {
    const req = new Request(input, init);
    const url = new URL(req.url);
    if (url.pathname.endsWith("/ProviderRequests")) {
      assert.equal(url.searchParams.get("on_conflict"), "booking_request_id,provider_id");
      assert.match(req.headers.get("prefer"), /resolution=ignore-duplicates/);
      for (const row of await req.json()) if (!inbox.has(row.provider_id)) inbox.set(row.provider_id, row);
    } else if (url.pathname.endsWith("/BookingRequests")) {
      if (req.method === "GET") return Response.json({ processing_status: bookingStatus });
      bookingStatus = (await req.json()).processing_status;
    } else {
      keys.add(req.headers.get("idempotency-key"));
      return new Response(null, { status: fail ? 503 : 202 });
    }
    return new Response(null, { status: 204 });
  });
  const item = (id, provider) => ({ id, name: id, description: "", priceUnit: "EUR", pricePerEvent: 10,
    provider: { id: provider, name: provider, email: "shared@example.org" } });
  const message = { version: 2, bookingRequestId: "booking-2", dateFrom: "2027-09-01", dateTo: "2027-09-01",
    customer: { name: "Kunde", email: "customer@example.org", phone: "123" },
    items: [item("Stage", "a"), item("Lights", "a"), item("Tent", "b")] };
  const context = { log() {}, error() {} };
  await assert.rejects(mailWorker(message, context), /HTTP 503/);
  assert.equal(inbox.size, 2);
  assert.deepEqual(inbox.get("a").offers.map(o => o.name), ["Stage", "Lights"]);
  assert.deepEqual(inbox.get("b").offers.map(o => o.name), ["Tent"]);
  assert.equal(inbox.get("a").customer_email, message.customer.email);
  fail = false;
  inbox.get("a").status = "declined";
  await mailWorker(message, context);
  assert.equal(inbox.get("a").status, "declined");
  assert.equal(keys.size, 3);
  assert.equal(bookingStatus, "Completed");
});
