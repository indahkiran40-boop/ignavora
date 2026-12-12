const test = require("node:test");
const assert = require("node:assert/strict");

const { buildDbConfig } = require("../src/config/db");

test("buildDbConfig enables TLS when DB_SSL is true", () => {
  const config = buildDbConfig({
    DB_HOST: "mysql.example.net",
    DB_PORT: "3307",
    DB_USER: "ignavora",
    DB_PASSWORD: "secret",
    DB_SSL: "true",
  });

  assert.equal(config.host, "mysql.example.net");
  assert.equal(config.port, 3307);
  assert.deepEqual(config.ssl, {});
});

test("buildDbConfig leaves TLS disabled for local connections by default", () => {
  const config = buildDbConfig({});

  assert.equal(config.host, "localhost");
  assert.equal(config.port, 3306);
  assert.equal(config.ssl, undefined);
});
