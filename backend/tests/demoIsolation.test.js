const test = require("node:test");
const assert = require("node:assert/strict");
const { generateItinerary } = require("../src/services/aiService");

test("demo provider is restricted to isolated ephemeral staging", async () => {
  const keys = ["AI_PROVIDER", "APP_ENV", "DB_MODE", "DATABASE_URL", "DB_SCHEMA"];
  const saved = Object.fromEntries(keys.map(k => [k, process.env[k]]));
  try {
    process.env.AI_PROVIDER = "demo";
    process.env.DB_MODE = "ephemeral";
    delete process.env.DATABASE_URL;
    const input = { destination: "Phnom Penh", durationDays: 3, budget: "Ekonomis" };
    process.env.APP_ENV = "production";
    await assert.rejects(generateItinerary(input), /restricted/);
    process.env.APP_ENV = "staging";
    process.env.DATABASE_URL = "postgres://invalid.example/test";
    await assert.rejects(generateItinerary(input), /restricted/);
    delete process.env.DATABASE_URL;
    process.env.DB_SCHEMA = "public";
    await assert.rejects(generateItinerary(input), /restricted/);
    delete process.env.DB_SCHEMA;
    const result = await generateItinerary(input);
    assert.match(result.disclaimer, /DEMO NON-AI/);
    assert.deepEqual(result.daily_itinerary.map(d => d.day), [1, 2, 3]);
    assert.equal(result.hotel_recommendations.length, 0);
    assert.equal(result.estimated_total_cost, "Belum diverifikasi");
  } finally {
    for (const k of keys) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  }
});
