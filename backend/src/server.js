require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { initializeDatabase, getPool } = require("./config/db");
const apiRoutes = require("./routes/apiRoutes");

const app = express();
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.set("X-Content-Type-Options", "nosniff");
  res.set("Referrer-Policy", "no-referrer");
  res.set("X-Frame-Options", "DENY");
  if (req.path.startsWith("/api/")) res.set("Cache-Control", "no-store");
  next();
});
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:3000" }));
app.use(express.json({ limit: "1mb" }));
app.use("/api", apiRoutes);
app.get("/api/health", (req, res) => res.json({ status: "ok", service: "IGNAVORA API" }));
app.get("/api/ready", async (req, res) => {
  res.set("Cache-Control", "no-store");
  let timer;
  try {
    const pool = getPool();
    if (process.env.DB_MODE !== "ephemeral") {
      await Promise.race([
        pool.query({ text: "SELECT 1", query_timeout: 2500 }),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("Readiness timeout")), 3000); })
      ]);
    }
    return res.json({ status: "ready" });
  } catch {
    return res.status(503).json({ status: "not_ready" });
  } finally {
    clearTimeout(timer);
  }
});
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  // Parser errors may contain the entire request body, including credentials.
  if (error.type === "entity.parse.failed") return res.status(400).json({ error: "JSON tidak valid" });
  if (error.type === "entity.too.large") return res.status(413).json({ error: "Ukuran permintaan terlalu besar" });
  if (error.type === "encoding.unsupported" || error.type === "charset.unsupported") {
    return res.status(415).json({ error: "Encoding tidak didukung" });
  }
  if (error.type === "request.aborted" || error.type === "request.size.invalid") {
    return res.status(400).json({ error: "Permintaan tidak valid" });
  }
  console.error("API request failed");
  const status = /GEMINI|API_KEY/.test(String(error.message || "")) ? 503 : 500;
  res.status(status).json({ error: status === 503 ? "Layanan AI belum tersedia" : "Terjadi kesalahan server" });
});

async function start() {
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error("JWT_SECRET must contain at least 32 characters");
    await initializeDatabase();
    const port = Number(process.env.PORT || 4000);
    app.listen(port, "0.0.0.0", () => console.log(`IGNAVORA API listening on port ${port}`));
  } catch (error) {
    console.error("Application initialization failed");
    process.exit(1);
  }
}

if (require.main === module) start();

module.exports = app;
