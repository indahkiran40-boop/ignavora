const { getPool } = require("../config/db");

async function getStats(req, res) {
  const pool = getPool();
  const { rows: [itineraries] } = await pool.query("SELECT COUNT(*)::INTEGER AS total FROM itineraries");
  const { rows: partners } = await pool.query(
    `SELECT ap.id,ap.name,ap.category,COUNT(rc.id) AS clicks
     FROM affiliate_partners ap
     LEFT JOIN referral_clicks rc ON rc.partner_id = ap.id
     GROUP BY ap.id,ap.name,ap.category
     ORDER BY clicks DESC`
  );
  const { rows: destinations } = await pool.query(
    `SELECT destination,COUNT(*) AS clicks
     FROM referral_clicks
     WHERE destination IS NOT NULL
     GROUP BY destination
     ORDER BY clicks DESC`
  );
  return res.json({ totalItineraries: itineraries.total, partnerClicks: partners, destinationClicks: destinations });
}

async function updatePartner(req, res) {
  const pool = getPool();
  const fields = {};
  if (req.body.affiliate_id !== undefined) fields.affiliate_id = req.body.affiliate_id;
  if (req.body.base_url_template !== undefined) fields.base_url_template = req.body.base_url_template;
  if (req.body.is_active !== undefined) fields.is_active = Boolean(req.body.is_active);
  if (!Object.keys(fields).length) return res.status(400).json({ error: "Tidak ada perubahan partner" });

  const assignments = Object.keys(fields)
    .map((key, index) => `"${key}" = $${index + 1}`)
    .join(",");
  const result = await pool.query(
    `UPDATE affiliate_partners SET ${assignments} WHERE id = $${Object.keys(fields).length + 1} RETURNING *`,
    [...Object.values(fields), req.params.id]
  );
  if (!result.rows.length) return res.status(404).json({ error: "Partner tidak ditemukan" });
  return res.json(result.rows[0]);
}

async function upsertDestination(req, res) {
  const pool = getPool();
  const { id, slug, name, country, summary, content, image_url, is_featured = true } = req.body;
  if (!slug || !name || !country || !summary || !content) {
    return res.status(400).json({ error: "Slug, nama, negara, ringkasan, dan konten diperlukan" });
  }

  if (id) {
    const result = await pool.query(
      `UPDATE destinations SET slug=$1,name=$2,country=$3,summary=$4,content=$5,image_url=$6,is_featured=$7 WHERE id=$8 RETURNING *`,
      [slug, name, country, summary, content, image_url || null, Boolean(is_featured), id]
    );
    if (!result.rows.length) return res.status(404).json({ error: "Destinasi tidak ditemukan" });
    return res.json(result.rows[0]);
  } else {
    const result = await pool.query(
      `INSERT INTO destinations (slug,name,country,summary,content,image_url,is_featured) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [slug, name, country, summary, content, image_url || null, Boolean(is_featured)]
    );
    return res.status(201).json(result.rows[0]);
  }
}

async function getDestinations(req, res) {
  const pool = getPool();
  const { rows } = await pool.query("SELECT * FROM destinations WHERE is_featured = TRUE ORDER BY created_at DESC");
  return res.json(rows);
}

module.exports = { getStats, updatePartner, upsertDestination, getDestinations };
