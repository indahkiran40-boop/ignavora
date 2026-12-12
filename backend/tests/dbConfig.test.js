const test = require("node:test");
const assert = require("node:assert/strict");

const { buildDbConfig } = require("../src/config/db");

test("buildDbConfig uses the provisioned PostgreSQL connection string", () => {
  const config = buildDbConfig({
    DATABASE_URL: "postgres://ignavora:secret@db.example.net/ignavora",
  });

  assert.equal(config.connectionString, "postgres://ignavora:secret@db.example.net/ignavora");
  assert.equal(config.ssl, undefined);
});

test("buildDbConfig uses a PostgreSQL connection string without forcing TLS", () => {
  const config = buildDbConfig({
    DATABASE_URL: "postgres://ignavora:secret@db.example.net/ignavora",
  });

  assert.equal(config.ssl, undefined);
});
