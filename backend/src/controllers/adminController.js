const { getPool } = require("../config/db");

async function getStats(req, res) {
  const pool = getPool();
  const [[itineraries]] = await pool.query("SELECT COUNT(*) AS total FROM itineraries");
  const [partners] = await pool.query(
    `SELECT ap.id,ap.name,ap.category,COUNT(rc.id) AS clicks
     FROM affiliate_partners ap
     LEFT JOIN referral_clicks rc ON rc.partner_id = ap.id
     GROUP BY ap.id,ap.name,ap.category
     ORDER BY clicks DESC`
  );
  const [destinations] = await pool.query(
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

  await pool.query(
    `UPDATE affiliate_partners SET ${Object.keys(fields).map((key) => `\`${key}\` = ?`).join(",")} WHERE id = ?`,
    [...Object.values(fields), req.params.id]
  );
  const [rows] = await pool.query("SELECT * FROM affiliate_partners WHERE id = ?", [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: "Partner tidak ditemukan" });
  return res.json(rows[0]);
}

async function upsertDestination(req, res) {
  const pool = getPool();
  const { id, slug, name, country, summary, content, image_url, is_featured = true } = req.body;
  if (!slug || !name || !country || !summary || !content) {
    return res.status(400).json({ error: "Slug, nama, negara, ringkasan, dan konten diperlukan" });
  }

  if (id) {
    await pool.query(
      `UPDATE destinations SET slug=?,name=?,country=?,summary=?,content=?,image_url=?,is_featured=? WHERE id=?`,
      [slug, name, country, summary, content, image_url || null, Boolean(is_featured), id]
    );
  } else {
    await pool.query(
      `INSERT INTO destinations (slug,name,country,summary,content,image_url,is_featured) VALUES (?,?,?,?,?,?,?)`,
      [slug, name, country, summary, content, image_url || null, Boolean(is_featured)]
    );
  }
  const [rows] = await pool.query("SELECT * FROM destinations WHERE slug = ?", [slug]);
  return res.status(id ? 200 : 201).json(rows[0]);
}

async function getDestinations(req, res) {
  const pool = getPool();
  const [rows] = await pool.query("SELECT * FROM destinations WHERE is_featured = TRUE ORDER BY created_at DESC");
  return res.json(rows);
}

module.exports = { getStats, updatePartner, upsertDestination, getDestinations };
