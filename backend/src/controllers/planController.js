const { getPool } = require("../config/db");
const { generateItinerary } = require("../services/aiService");
const { injectAffiliateLinks } = require("../services/affiliateService");

async function createPlan(req, res) {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body) || typeof body.destination !== "string") {
    return res.status(400).json({ error: "Parameter perjalanan tidak valid" });
  }
  const destination = body.destination.trim();
  if (body.startDate != null && body.startDate !== "") {
    const date = typeof body.startDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.startDate) ? new Date(body.startDate + "T00:00:00Z") : null;
    if (!date || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== body.startDate) {
      return res.status(400).json({ error: "Tanggal perjalanan tidak valid" });
    }
  }
  if (body.language != null && !["id", "en"].includes(body.language)) {
    return res.status(400).json({ error: "Bahasa tidak didukung" });
  }
  const isIntegerInput = value => typeof value === "number" || (typeof value === "string" && /^\d+$/.test(value));
  if (!isIntegerInput(body.durationDays) || (body.travelers != null && !isIntegerInput(body.travelers))) {
    return res.status(400).json({ error: "Durasi dan jumlah wisatawan harus berupa bilangan bulat" });
  }
  const durationDays = Number(req.body.durationDays);
  const travelers = Number(req.body.travelers ?? 1);
  if (destination.length > 150 || (req.body.startDate && (typeof req.body.startDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(req.body.startDate))) || !Number.isInteger(travelers) || travelers < 1 || travelers > 20 || [req.body.budget, req.body.travelStyle].some(v => v != null && (typeof v !== "string" || v.length > 100))) {
    return res.status(400).json({ error: "Parameter perjalanan tidak valid" });
  }
  if (!destination || !Number.isInteger(durationDays) || durationDays < 1 || durationDays > 30) {
    return res.status(400).json({ error: "Destinasi dan durasi 1-30 hari diperlukan" });
  }

  const pool = getPool();
  const raw = await generateItinerary({
    destination,
    startDate: req.body.startDate,
    durationDays,
    travelers: travelers,
    budget: req.body.budget,
    travelStyle: req.body.travelStyle,
    language: req.body.language,
  });

  const result = await pool.query(
    `INSERT INTO itineraries
      (user_id,destination,start_date,duration_days,travelers,budget,travel_style,ai_response_json)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING id`,
    [
      req.user?.id || null,
      destination,
      req.body.startDate || null,
      durationDays,
      travelers,
      req.body.budget || null,
      req.body.travelStyle || null,
      JSON.stringify(raw),
    ]
  );

  const enriched = await injectAffiliateLinks(raw, {
    itineraryId: result.rows[0].id,
    destination,
  });
  await pool.query("UPDATE itineraries SET ai_response_json = $1 WHERE id = $2", [
    JSON.stringify(enriched),
    result.rows[0].id,
  ]);

  return res.status(201).json({ id: result.rows[0].id, ...enriched });
}

async function getItinerary(req, res) {
  if (!/^[1-9]\d{0,9}$/.test(req.params.id) || Number(req.params.id) > 2147483647) return res.status(400).json({ error: "ID tidak valid" });
  const pool = getPool();
  const result = await pool.query("SELECT * FROM itineraries WHERE id = $1 AND user_id = $2", [req.params.id, req.user.id]);
  if (!result.rows.length) return res.status(404).json({ error: "Itinerary tidak ditemukan" });
  const row = result.rows[0];
  const ai = row.ai_response_json;
  return res.json({ id: row.id, ...ai });
}

async function getUserTrips(req, res) {
  const pool = getPool();
  const result = await pool.query(
    "SELECT id,destination,start_date,duration_days,travelers,budget,travel_style,ai_response_json,created_at FROM itineraries WHERE user_id = $1 ORDER BY created_at DESC",
    [req.user.id]
  );
  return res.json(result.rows);
}

module.exports = { createPlan, getItinerary, getUserTrips };
