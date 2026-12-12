const mysql = require("mysql2/promise");

function buildDbConfig(env = process.env) {
  return {
    host: env.DB_HOST || "localhost",
    port: Number(env.DB_PORT || 3306),
    user: env.DB_USER || "root",
    password: env.DB_PASSWORD || "",
    ssl: env.DB_SSL === "true" ? {} : undefined,
  };
}

let pool;

async function initializeDatabase() {
  const dbConfig = buildDbConfig();
  const database = process.env.DB_NAME || "ignavora_db";

  if (process.env.DB_CREATE_DATABASE !== "false") {
    const bootstrap = await mysql.createConnection(dbConfig);
    await bootstrap.query(
      "CREATE DATABASE IF NOT EXISTS ?? CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci",
      [database]
    );
    await bootstrap.end();
  }

  pool = mysql.createPool({
    ...dbConfig,
    database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  await pool.query(`CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user','admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);
  await pool.query(`CREATE TABLE IF NOT EXISTS itineraries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    destination VARCHAR(150) NOT NULL,
    start_date VARCHAR(50),
    duration_days INT NOT NULL,
    travelers INT DEFAULT 1,
    budget VARCHAR(100),
    travel_style VARCHAR(100),
    ai_response_json JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  )`);
  await pool.query(`CREATE TABLE IF NOT EXISTS affiliate_partners (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category ENUM('hotel','flight','activity') NOT NULL,
    base_url_template TEXT NOT NULL,
    affiliate_id VARCHAR(150) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
  )`);
  await pool.query(`CREATE TABLE IF NOT EXISTS referral_clicks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    partner_id INT NOT NULL,
    itinerary_id INT NULL,
    destination VARCHAR(150),
    clicked_url TEXT NOT NULL,
    user_ip_hash VARCHAR(64),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (partner_id) REFERENCES affiliate_partners(id) ON DELETE CASCADE
  )`);
  await pool.query(`CREATE TABLE IF NOT EXISTS destinations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(150) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    country VARCHAR(100) NOT NULL,
    summary TEXT NOT NULL,
    content LONGTEXT NOT NULL,
    image_url TEXT,
    is_featured BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`);

  const [partners] = await pool.query("SELECT COUNT(*) AS count FROM affiliate_partners");
  if (partners[0].count === 0) {
    await pool.query(
      "INSERT INTO affiliate_partners (name,category,base_url_template,affiliate_id) VALUES ?",
      [[
        ["Agoda", "hotel", "https://agoda.com{QUERY}&cid={AFF_ID}", "PLACEHOLDER_AGODA_ID"],
        ["Klook", "activity", "https://klook.com{QUERY}&aid={AFF_ID}", "PLACEHOLDER_KLOOK_ID"],
        ["Trip.com", "flight", "https://trip.com{AFF_ID}&keyword={QUERY}", "PLACEHOLDER_TRIP_ID"],
      ]]
    );
  }

  const [destinations] = await pool.query("SELECT COUNT(*) AS count FROM destinations");
  if (destinations[0].count === 0) {
    await pool.query(
      "INSERT INTO destinations (slug,name,country,summary,content,image_url,is_featured) VALUES ?",
      [[
        ["bali-indonesia", "Bali", "Indonesia", "Pantai, budaya, dan alam di Bali.", "Bali menawarkan pantai, pura, sawah, dan pengalaman kuliner untuk perjalanan santai maupun petualangan.", "https://images.unsplash.com/photo-1537996194471-e657df975ab4", true],
        ["yogyakarta-indonesia", "Yogyakarta", "Indonesia", "Pusat budaya Jawa dan gerbang wisata dekat Borobudur.", "Yogyakarta memadukan keraton, kuliner, industri kreatif, pegunungan, dan akses ke situs warisan dunia.", "https://images.unsplash.com/photo-1584810359583-96fc3448beaa", true],
        ["lombok-indonesia", "Lombok", "Indonesia", "Pulau dengan pantai, bukit, dan tiga gunung besar.", "Lombok cocok untuk wisata pantai, trekking, dan eksplorasi desa sekitar Gili serta Mandalika.", "https://images.unsplash.com/photo-1507525428034-b723cf961d3e", true],
      ]]
    );
  }
}

function getPool() {
  if (!pool) throw new Error("Database pool has not been initialized");
  return pool;
}

module.exports = { buildDbConfig, initializeDatabase, getPool };
