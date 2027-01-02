const test = require("node:test");
const assert = require("node:assert/strict");
const { randomBytes } = require("node:crypto");

test("isolated staging HTTP flow: register, login, plan, ownership and admin restriction", async () => {
  const keys = ["APP_ENV", "DB_MODE", "DB_SCHEMA", "DATABASE_URL", "AI_PROVIDER", "JWT_SECRET"];
  const previous = Object.fromEntries(keys.map(k => [k, process.env[k]]));
  let server;
  try {
    Object.assign(process.env, { APP_ENV: "staging", DB_MODE: "ephemeral", AI_PROVIDER: "demo", JWT_SECRET: randomBytes(48).toString("hex") });
    delete process.env.DB_SCHEMA;
    delete process.env.DATABASE_URL;
    const app = require("../src/server");
    // dotenv must never override the isolated test configuration.
    delete process.env.DB_SCHEMA;
    delete process.env.DATABASE_URL;
    await require("../src/config/db").initializeDatabase();
    server = app.listen(0, "127.0.0.1");
    await new Promise((resolve, reject) => {
      if (server.listening) return resolve();
      server.once("listening", resolve);
      server.once("error", reject);
    });
    const base = "http://127.0.0.1:" + server.address().port + "/api";
    async function request(path, status, body, token) {
      const headers = { ...(body===undefined ? {} : {"Content-Type":"application/json"}), ...(token ? {Authorization:"Bearer "+token} : {}) };
      const res = await fetch(base+path, { method:body===undefined?"GET":"POST", headers, ...(body===undefined ? {}:{body:JSON.stringify(body)}) });
      assert.equal(res.status,status,path);
      assert.equal(res.headers.get("cache-control"), "no-store", path);
      assert.equal(res.headers.get("x-content-type-options"), "nosniff", path);
      assert.equal(res.headers.get("x-frame-options"), "DENY", path);
      return res.json();
    }
    assert.equal((await request("/ready",200)).status,"ready");
    const owner = {name:"Test Owner", email:"owner@example.test", password:"test-pass-83"};
    const other = {name:"Test Guest", email:"other@example.test", password:"test-pass-84"};
    const registered = await request("/auth/register",201,owner);
    assert.equal(registered.user.role,"user");
    assert.equal("password_hash" in registered.user,false);
    await request("/auth/register",409,owner);
    const nonOwner = await request("/auth/register",201,other);
    const signedIn = await request("/auth/login",200,{email:owner.email,password:owner.password});
    await request("/auth/login",401,{email:owner.email,password:"wrong-password"});
    const profile = await request("/auth/profile",200,undefined,signedIn.token);
    assert.equal(profile.email,owner.email);
    assert.equal("password_hash" in profile,false);
    await request("/auth/profile",401);
    await request("/auth/profile",401,undefined,"invalid-token");
    await request("/plan",401,{destination:"Tokyo",durationDays:2,travelers:1,budget:"Ekonomis",language:"id"},"invalid-token");
    await request("/admin/stats",403,undefined,signedIn.token);
    const body = {destination:"Tokyo",durationDays:2,travelers:1,budget:"Ekonomis",language:"id"};
    const trip = await request("/plan",201,body,signedIn.token);
    assert.match(trip.disclaimer,/DEMO NON-AI/);
    assert.equal(trip.daily_itinerary.length,2);
    assert.equal((await request("/itineraries/"+trip.id,200,undefined,signedIn.token)).id,trip.id);
    await request("/itineraries/"+trip.id,404,undefined,nonOwner.token);
    await request("/itineraries/"+trip.id,401);
    assert.equal((await request("/user/trips",200,undefined,signedIn.token)).length,1);
    assert.equal((await request("/user/trips",200,undefined,nonOwner.token)).length,0);
    const guest = await request("/plan",201,body);
    await request("/itineraries/"+guest.id,404,undefined,signedIn.token);
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    for (const k of keys) {
      if (previous[k]===undefined) delete process.env[k]; else process.env[k]=previous[k];
    }
  }
});
