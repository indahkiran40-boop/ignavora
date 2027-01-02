const test = require("node:test");
const assert = require("node:assert/strict");
const { logAndResolveRedirect } = require("../src/services/affiliateService");

function response() {
  return { status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
}

test("unsigned redirect is rejected before database access", async () => {
  const res = response();
  await logAndResolveRedirect({ query: { partnerId: "1", url: "https://example.com" } }, res);
  assert.equal(res.code, 400);
});

test("forged signature is rejected before database access", async () => {
  const old = process.env.JWT_SECRET;
  process.env.JWT_SECRET = "test-secret-not-for-production-123456";
  try {
    const res = response();
    await logAndResolveRedirect({ query: { partnerId: "1", itineraryId: "", dest: "Bali", url: "https://example.com", sig: "0".repeat(64) } }, res);
    assert.equal(res.code, 403);
  } finally {
    if (old === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = old;
  }
});
