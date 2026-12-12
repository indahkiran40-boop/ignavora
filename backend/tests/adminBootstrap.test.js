const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");

const { ensureInitialAdmin } = require("../src/services/adminBootstrap");

test("ensureInitialAdmin creates an admin with a hashed password", async () => {
  let inserted;
  const pool = {
    async query(sql, values) {
      inserted = { sql, values };
      return { rowCount: 1 };
    },
  };

  const created = await ensureInitialAdmin(pool, {
    INITIAL_ADMIN_NAME: "IGNAVORA Admin",
    INITIAL_ADMIN_EMAIL: "Admin@Example.com",
    INITIAL_ADMIN_PASSWORD: "a-strong-password",
  });

  assert.equal(created, true);
  assert.match(inserted.sql, /ON CONFLICT \(email\) DO UPDATE/);
  assert.equal(inserted.values[0], "IGNAVORA Admin");
  assert.equal(inserted.values[1], "admin@example.com");
  assert.equal(await bcrypt.compare("a-strong-password", inserted.values[2]), true);
});

test("ensureInitialAdmin skips bootstrap when no credentials are configured", async () => {
  const pool = { query: async () => assert.fail("query must not run") };

  assert.equal(await ensureInitialAdmin(pool, {}), false);
});

test("ensureInitialAdmin rejects incomplete or weak credentials", async () => {
  const pool = { query: async () => assert.fail("query must not run") };

  await assert.rejects(
    ensureInitialAdmin(pool, { INITIAL_ADMIN_EMAIL: "admin@example.com" }),
    /must be configured together/
  );
  await assert.rejects(
    ensureInitialAdmin(pool, {
      INITIAL_ADMIN_EMAIL: "admin@example.com",
      INITIAL_ADMIN_PASSWORD: "short",
    }),
    /at least 12 characters/
  );
});
