const test = require("node:test");
const assert = require("node:assert/strict");
const { createStagingStore } = require("../src/config/stagingStore");
const env = { APP_ENV: "staging", DB_MODE: "ephemeral" };
test("temporary storage rejects production and external database configuration", () => {
  for (const override of [{APP_ENV:"production"}, {DB_MODE:"postgres"}, {DATABASE_URL:"postgres://invalid.example/db"}, {DB_SCHEMA:"public"}]) {
    assert.throws(() => createStagingStore({...env,...override}), /isolated staging/);
  }
});
test("temporary accounts are isolated and duplicate email cannot overwrite credentials", async () => {
  const store = createStagingStore(env);
  const insert = "INSERT INTO users (name,email,password_hash) VALUES ($1,$2,$3) ON CONFLICT (email) DO NOTHING RETURNING id";
  const lookup = "SELECT id,name,email,password_hash,role FROM users WHERE email = $1";
  const profile = "SELECT id,name,email,role,created_at FROM users WHERE id = $1";
  const {rows:[user]} = await store.query(insert, ["Demo","demo@example.test","hash"]);
  assert.equal((await store.query(insert, ["Other","demo@example.test","other"])).rowCount,0);
  const found = await store.query(lookup, ["demo@example.test"]);
  assert.equal(found.rows[0].password_hash,"hash");
  found.rows[0].password_hash = "mutated";
  assert.equal((await store.query(lookup, ["demo@example.test"])).rows[0].password_hash,"hash");
  assert.equal("password_hash" in (await store.query(profile,[user.id])).rows[0],false);
  assert.equal((await createStagingStore(env).query(lookup,["demo@example.test"])).rowCount,0);
  await assert.rejects(store.query("DROP TABLE users"), /unsupported/);
});
