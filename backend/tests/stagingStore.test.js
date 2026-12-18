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

test("staging itineraries enforce ownership and isolate returned data", async () => {
  const store = createStagingStore(env);
  const insertUser = "INSERT INTO users (name,email,password_hash) VALUES ($1,$2,$3) ON CONFLICT (email) DO NOTHING RETURNING id";
  const {rows:[owner]} = await store.query(insertUser, ["Owner","owner@example.test","hash"]);
  const {rows:[other]} = await store.query(insertUser, ["Other","other@example.test","hash"]);
  const insertTrip = "INSERT INTO itineraries (user_id,destination,start_date,duration_days,travelers,budget,travel_style,ai_response_json) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id";
  const args = [owner.id,"Tokyo","2027-01-01",3,1,500,"culture",JSON.stringify({days:[1]})];
  const {rows:[trip]} = await store.query(insertTrip,args);
  const get = "SELECT * FROM itineraries WHERE id = $1 AND user_id = $2";
  assert.equal((await store.query(get,[trip.id,other.id])).rowCount,0);
  const found = await store.query(get,[trip.id,owner.id]);
  assert.equal(found.rowCount,1);
  found.rows[0].ai_response_json.days.push(2);
  assert.deepEqual((await store.query(get,[trip.id,owner.id])).rows[0].ai_response_json.days,[1]);
  const list = "SELECT id,destination,start_date,duration_days,travelers,budget,travel_style,ai_response_json,created_at FROM itineraries WHERE user_id = $1 ORDER BY created_at DESC";
  assert.equal((await store.query(list,[other.id])).rowCount,0);
  assert.equal((await store.query(list,[owner.id])).rowCount,1);
  assert.equal((await createStagingStore(env).query(get,[trip.id,owner.id])).rowCount,0);
  await assert.rejects(store.query(insertTrip,[0,...args.slice(1)]), /Unknown staging user/);
});
