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
