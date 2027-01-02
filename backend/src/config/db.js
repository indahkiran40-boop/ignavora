const { Pool } = require("pg");
const { ensureInitialAdmin } = require("../services/adminBootstrap");

function buildDbConfig(env = process.env) {
  const schema = env.DB_SCHEMA;
  if (schema && schema !== "ignavora_staging") throw new Error("Unsupported DB_SCHEMA");
  if (env.APP_ENV === "staging" && schema !== "ignavora_staging") throw new Error("Staging requires isolated DB_SCHEMA");
  return {
    connectionString: env.DATABASE_URL,
    ...(schema ? { options: "-c search_path=ignavora_staging" } : {}),
  };
}

let pool;

async function initializeDatabase() {
  if (process.env.DB_MODE === "ephemeral") {
    const { createStagingStore } = require("./stagingStore");
    pool = createStagingStore(process.env);
    return;
  }
  if (process.env.DB_MODE && process.env.DB_MODE !== "postgres") throw new Error("Unsupported DB_MODE");
  const config = buildDbConfig();
  if (!config.connectionString) {
    throw new Error("DATABASE_URL belum dikonfigurasi");
  }

  pool = new Pool({ ...config, max: 10 });
  if (process.env.DB_SCHEMA) {
    const { rows } = await pool.query("SELECT current_schema() AS schema");
    if (rows[0].schema !== "ignavora_staging") throw new Error("Staging schema missing or inaccessible");
  }

  await pool.query(`CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(10) NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
  await pool.query(`CREATE TABLE IF NOT EXISTS itineraries (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    destination VARCHAR(150) NOT NULL,
    start_date VARCHAR(50),
    duration_days INTEGER NOT NULL,
    travelers INTEGER DEFAULT 1,
    budget VARCHAR(100),
    travel_style VARCHAR(100),
    ai_response_json JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
  await pool.query(`CREATE TABLE IF NOT EXISTS affiliate_partners (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(20) NOT NULL CHECK (category IN ('hotel','flight','activity')),
    base_url_template TEXT NOT NULL,
    affiliate_id VARCHAR(150) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
  )`);
  await pool.query(`CREATE TABLE IF NOT EXISTS referral_clicks (
    id SERIAL PRIMARY KEY,
    partner_id INTEGER NOT NULL REFERENCES affiliate_partners(id) ON DELETE CASCADE,
    itinerary_id INTEGER,
    destination VARCHAR(150),
    clicked_url TEXT NOT NULL,
    user_ip_hash VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
  await pool.query(`CREATE TABLE IF NOT EXISTS destinations (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(150) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    country VARCHAR(100) NOT NULL,
    summary TEXT NOT NULL,
    content TEXT NOT NULL,
    image_url TEXT,
    is_featured BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);

  const { rows: partners } = await pool.query("SELECT COUNT(*)::INTEGER AS count FROM affiliate_partners");
  if (partners[0].count === 0) {
    await pool.query(
      `INSERT INTO affiliate_partners (name,category,base_url_template,affiliate_id)
       VALUES
         ('Agoda','hotel','https://agoda.com{QUERY}&cid={AFF_ID}','PLACEHOLDER_AGODA_ID'),
         ('Klook','activity','https://klook.com{QUERY}&aid={AFF_ID}','PLACEHOLDER_KLOOK_ID'),
         ('Trip.com','flight','https://trip.com{AFF_ID}&keyword={QUERY}','PLACEHOLDER_TRIP_ID')`
    );
  }

  await pool.query(
    `INSERT INTO destinations (slug,name,country,summary,content,image_url,is_featured)
     VALUES
       ('bali-indonesia','Bali','Indonesia','Pantai, budaya, dan alam di Bali.','Bali menawarkan pantai, pura, sawah, dan pengalaman kuliner untuk perjalanan santai maupun petualangan.','https://images.unsplash.com/photo-1537996194471-e657df975ab4',TRUE),
       ('yogyakarta-indonesia','Yogyakarta','Indonesia','Pusat budaya Jawa dan gerbang wisata dekat Borobudur.','Yogyakarta memadukan keraton, kuliner, industri kreatif, pegunungan, dan akses ke situs warisan dunia.','https://images.unsplash.com/photo-1584810359583-96fc3448beaa',TRUE),
       ('lombok-indonesia','Lombok','Indonesia','Pulau dengan pantai, bukit, dan tiga gunung besar.','Lombok cocok untuk wisata pantai, trekking, dan eksplorasi desa sekitar Gili serta Mandalika.','https://images.unsplash.com/photo-1507525428034-b723cf961d3e',TRUE)
     ON CONFLICT (slug) DO NOTHING`
  );

  if (await ensureInitialAdmin(pool)) {
    console.log("Initial admin account is ready.");
  }
}

function getPool() {
  if (!pool) throw new Error("Database pool has not been initialized");
  return pool;
}

module.exports = { buildDbConfig, initializeDatabase, getPool };
