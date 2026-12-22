const test = require("node:test");
const assert = require("node:assert/strict");
const { register, login } = require("../src/controllers/authController");

function response() {
  return { status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
}

test("registration rejects malformed email, oversized names and bcrypt overflow", async () => {
  for (const body of [
    { name: "Traveler", email: "invalid", password: "password123" },
    { name: "x".repeat(101), email: "a@example.com", password: "password123" },
    { name: "Traveler", email: "a@example.com", password: "é".repeat(37) },
    { name: {}, email: "a@example.com", password: "password123" }
  ]) {
    const res = response();
    await register({ body }, res);
    assert.equal(res.code, 400);
  }
});

test("login rejects missing body and oversized password", async () => {
  for (const body of [undefined, { email: "a@example.com", password: "x".repeat(73) }]) {
    const res = response();
    await login({ body }, res);
    assert.equal(res.code, 400);
  }
});

test("HTTP parser rejects malformed, oversized and unsupported JSON without echoing secrets", async () => {
  const app = require("../src/server");
  const server = app.listen(0, "127.0.0.1");
  try {
    await new Promise((resolve, reject) => {
      if (server.listening) return resolve();
      server.once("listening", resolve);
      server.once("error", reject);
    });
    const url = "http://127.0.0.1:" + server.address().port + "/api/health";
    for (const [contentType, body, status] of [
      ["application/json", '{"password":"sentinel-secret"', 400],
      ["application/json", JSON.stringify({ password: "sentinel-secret", padding: "x".repeat(1024 * 1024) }), 413],
      ["application/json; charset=bogus", '{"password":"sentinel-secret"}', 415]
    ]) {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": contentType }, body });
      assert.equal(res.status, status);
      assert.match(res.headers.get("content-type"), /application\/json/);
      const payload = await res.text();
      assert.ok(!payload.includes("sentinel-secret"));
      assert.equal(typeof JSON.parse(payload).error, "string");
    }
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
