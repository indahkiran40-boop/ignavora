const { getPool } = require("../config/db");
const { generateItinerary } = require("../services/aiService");
const { injectAffiliateLinks } = require("../services/affiliateService");

async function createPlan(req, res) {
  const destination = String(req.body.destination || "").trim();
  const durationDays = Number(req.body.durationDays);
  if (!destination || !Number.isInteger(durationDays) || durationDays < 1 || durationDays > 30) {
    return res.status(400).json({ error: "Destinasi dan durasi 1-30 hari diperlukan" });
  }

  const pool = getPool();
  const raw = await generateItinerary({
    destination,
    startDate: req.body.startDate,
    durationDays,
    travelers: Number(req.body.travelers || 1),
    budget: req.body.budget,
    travelStyle: req.body.travelStyle,
    language: req.body.language,
  });

  const [result] = await pool.query(
    `INSERT INTO itineraries
      (user_id,destination,start_date,duration_days,travelers,budget,travel_style,ai_response_json)
     VALUES (?,?,?,?,?,?,?,?)`,
    [
      req.user?.id || null,
      destination,
      req.body.startDate || null,
      durationDays,
      Number(req.body.travelers || 1),
      req.body.budget || null,
      req.body.travelStyle || null,
      JSON.stringify(raw),
    ]
  );

  const enriched = await injectAffiliateLinks(raw, {
    itineraryId: result.insertId,
    destination,
  });
  await pool.query("UPDATE itineraries SET ai_response_json = ? WHERE id = ?", [
    JSON.stringify(enriched),
    result.insertId,
  ]);

  return res.status(201).json({ id: result.insertId, ...enriched });
}

async function getItinerary(req, res) {
  const pool = getPool();
  const [rows] = await pool.query("SELECT * FROM itineraries WHERE id = ?", [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: "Itinerary tidak ditemukan" });
  const row = rows[0];
  const ai = typeof row.ai_response_json === "string"
    ? JSON.parse(row.ai_response_json)
    : row.ai_response_json;
  return res.json({ id: row.id, ...ai });
}

async function getUserTrips(req, res) {
  const pool = getPool();
  const [rows] = await pool.query(
    "SELECT id,destination,start_date,duration_days,travelers,budget,travel_style,ai_response_json,created_at FROM itineraries WHERE user_id = ? ORDER BY created_at DESC",
    [req.user.id]
  );
  return res.json(rows);
}

module.exports = { createPlan, getItinerary, getUserTrips };
