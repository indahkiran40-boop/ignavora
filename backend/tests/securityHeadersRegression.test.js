const test = require("node:test");
const assert = require("node:assert/strict");

test("API health and malformed JSON do not expose sensitive data", async () => {
  const app = require("../src/server");
  const server = app.listen(0, "127.0.0.1");
  try {
    await new Promise((resolve, reject) => {
      if (server.listening) return resolve();
      server.once("listening", resolve);
      server.once("error", reject);
    });
    const base = "http://127.0.0.1:" + server.address().port;
    const health = await fetch(base + "/api/health");
    assert.equal(health.status, 200);
    assert.equal(health.headers.get("x-powered-by"), null);
    assert.equal(health.headers.get("x-content-type-options"), "nosniff");
    assert.equal(health.headers.get("x-frame-options"), "DENY");
    assert.equal(health.headers.get("cache-control"), "no-store");
    assert.equal(health.headers.get("referrer-policy"), "no-referrer");
    const marker = "synthetic-secret-regression-marker";
    const bad = await fetch(base + "/api/auth/login", {
      method: "POST", headers: {"Content-Type": "application/json"},
      body: '{"password":"' + marker + '"'
    });
    assert.equal(bad.status, 400);
    assert.equal(bad.headers.get("cache-control"), "no-store");
    assert.ok(!(await bad.text()).includes(marker));
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
