const crypto = require("crypto");
const { getPool } = require("../config/db");

function buildPartnerUrl(template, keyword, affiliateId) {
  return template
    .replaceAll("{QUERY}", encodeURIComponent(keyword || ""))
    .replaceAll("{AFF_ID}", encodeURIComponent(affiliateId || ""));
}

function sign(params) {
  return crypto.createHmac("sha256", process.env.JWT_SECRET).update(JSON.stringify(["affiliate-v1", ...["partnerId", "itineraryId", "dest", "url"].map(k => params.get(k))])).digest("hex");
}

function trackingUrl(partnerId, itineraryId, destination, targetUrl) {
  const params = new URLSearchParams({
    partnerId: String(partnerId),
    itineraryId: String(itineraryId || ""),
    dest: destination || "",
    url: targetUrl,
  });
  params.set("sig", sign(params));
  return `/api/redirect?${params.toString()}`;
}

async function injectAffiliateLinks(itinerary, meta) {
  const pool = getPool();
  const { rows: partners } = await pool.query(
    "SELECT id,name,category,base_url_template,affiliate_id FROM affiliate_partners WHERE is_active = TRUE"
  );
  const partnerFor = (category) => partners.find((partner) => partner.category === category && partner.affiliate_id && !partner.affiliate_id.startsWith("PLACEHOLDER_"));

  const hotelPartner = partnerFor("hotel");
  const activityPartner = partnerFor("activity");
  const flightPartner = partnerFor("flight");

  itinerary.hotel_recommendations = (itinerary.hotel_recommendations || []).map((hotel) => {
    if (!hotelPartner) return hotel;
    const target = buildPartnerUrl(hotelPartner.base_url_template, hotel.search_keyword, hotelPartner.affiliate_id);
    return { ...hotel, booking_url: trackingUrl(hotelPartner.id, meta.itineraryId, meta.destination, target) };
  });

  itinerary.daily_itinerary = (itinerary.daily_itinerary || []).map((day) => ({
    ...day,
    activities: (day.activities || []).map((activity) => {
      if (!activityPartner) return activity;
      const target = buildPartnerUrl(activityPartner.base_url_template, activity.search_keyword, activityPartner.affiliate_id);
      return { ...activity, booking_url: trackingUrl(activityPartner.id, meta.itineraryId, meta.destination, target) };
    }),
  }));

  if (flightPartner) {
    const target = buildPartnerUrl(
      flightPartner.base_url_template,
      `${meta.destination} flight`,
      flightPartner.affiliate_id
    );
    itinerary.flight_booking = {
      name: flightPartner.name,
      search_keyword: `${meta.destination} flight`,
      booking_url: trackingUrl(flightPartner.id, meta.itineraryId, meta.destination, target),
    };
  }

  return itinerary;
}

async function logAndResolveRedirect(req, res) {
  const partnerId = Number(req.query.partnerId);
  const itineraryId = req.query.itineraryId ? Number(req.query.itineraryId) : null;
  const targetUrl = req.query.url;
  if (!partnerId || !targetUrl) return res.status(400).json({ error: "Parameter redirect tidak lengkap" });

  const keys = ["partnerId", "itineraryId", "dest", "url", "sig"];
  if (keys.some(k => typeof req.query[k] !== "string") || !/^[a-f0-9]{64}$/.test(req.query.sig)) return res.status(400).json({ error: "Redirect tidak valid" });
  const params = new URLSearchParams(keys.map(k => [k, req.query[k]]));
  if (!crypto.timingSafeEqual(Buffer.from(sign(params), "hex"), Buffer.from(req.query.sig, "hex"))) return res.status(403).json({ error: "Redirect tidak valid" });
  let target;
  try { target = new URL(targetUrl); } catch { return res.status(400).json({ error: "URL tidak valid" }); }
  if (target.protocol !== "https:" || target.username || target.password) return res.status(400).json({ error: "URL tidak valid" });
  const pool = getPool();
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  const ip = forwarded || req.socket.remoteAddress || "";
  const ipHash = ip ? crypto.createHash("sha256").update(ip).digest("hex") : null;

  await pool.query(
    "INSERT INTO referral_clicks (partner_id,itinerary_id,destination,clicked_url,user_ip_hash) VALUES ($1,$2,$3,$4,$5)",
    [partnerId, itineraryId, req.query.dest || null, targetUrl, ipHash]
  );
  return res.redirect(302, targetUrl);
}

module.exports = { buildPartnerUrl, injectAffiliateLinks, logAndResolveRedirect };
