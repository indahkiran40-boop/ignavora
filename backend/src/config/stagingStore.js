// Disposable in-process storage; never connects to PostgreSQL.
function createStagingStore(env = process.env) {
  if (env.APP_ENV !== "staging" || env.DB_MODE !== "ephemeral" || env.DATABASE_URL || env.DB_SCHEMA) {
    throw new Error("Ephemeral storage requires isolated staging");
  }
  const users = new Map(), trips = new Map();
  // Random IDs prevent stale tokens from referring to sequential IDs after a restart.
  const { randomInt } = require("node:crypto");
  function id(map) {
    let n;
    do { n = randomInt(1, 2147483647); } while (map.has(n));
    return n;
  }
  function capacity(map, limit) {
    if (map.size >= limit) throw new Error("Staging storage capacity reached");
  }
  function result(rows) { return { rows: structuredClone(rows), rowCount: rows.length }; }
  return {
    async query(sql, p = []) {
      const q = sql.trim().replace(/\s+/g, " ");
      const byEmail = () => [...users.values()].find(u => u.email === p[0]);
      if (q === "SELECT id FROM users WHERE email = $1") {
        const u = byEmail(); return result(u ? [{id:u.id}] : []);
      }
      if (q === "INSERT INTO users (name,email,password_hash) VALUES ($1,$2,$3) ON CONFLICT (email) DO NOTHING RETURNING id") {
        if ([...users.values()].some(u => u.email === p[1])) return result([]);
        capacity(users, 500);
        const n = id(users);
        users.set(n,{id:n,name:p[0],email:p[1],password_hash:p[2],role:"user",created_at:new Date().toISOString()});
        return result([{id:n}]);
      }
      if (q === "SELECT id,name,email,password_hash,role FROM users WHERE email = $1") {
        const u = byEmail(); return result(u ? [u] : []);
      }
      if (q === "SELECT id,name,email,role,created_at FROM users WHERE id = $1") {
        const u = users.get(Number(p[0]));
        if (!u) return result([]);
        const {password_hash,...profile} = u; return result([profile]);
      }
      if (q === "INSERT INTO itineraries (user_id,destination,start_date,duration_days,travelers,budget,travel_style,ai_response_json) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id") {
        if (p[0] != null && !users.has(Number(p[0]))) throw new Error("Unknown staging user");
        capacity(trips, 1000);
        const n = id(trips);
        trips.set(n,{id:n,user_id:p[0],destination:p[1],start_date:p[2],duration_days:p[3],travelers:p[4],budget:p[5],travel_style:p[6],ai_response_json:JSON.parse(p[7]),created_at:new Date().toISOString()});
        return result([{id:n}]);
      }
      if (q === "UPDATE itineraries SET ai_response_json = $1 WHERE id = $2") {
        const trip = trips.get(Number(p[1]));
        if (trip) trip.ai_response_json = JSON.parse(p[0]);
        return {rows:[],rowCount:trip?1:0};
      }
      if (q === "SELECT * FROM itineraries WHERE id = $1 AND user_id = $2") {
        const trip = trips.get(Number(p[0]));
        return result(trip && trip.user_id === p[1] ? [trip] : []);
      }
      if (q === "SELECT id,destination,start_date,duration_days,travelers,budget,travel_style,ai_response_json,created_at FROM itineraries WHERE user_id = $1 ORDER BY created_at DESC") {
        return result([...trips.values()].filter(t=>t.user_id===p[0]).reverse().map(({user_id,...t})=>t));
      }
      if (q === "SELECT id,name,category,base_url_template,affiliate_id FROM affiliate_partners WHERE is_active = TRUE" || q === "SELECT * FROM destinations WHERE is_featured = TRUE ORDER BY created_at DESC") return result([]);
      throw new Error("Query unsupported in isolated staging");
    }
  };
}
module.exports = { createStagingStore };
