require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { initializeDatabase, getPool } = require("./config/db");
const apiRoutes = require("./routes/apiRoutes");

const app = express();
app.disable("x-powered-by");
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
  console.error(error);
  const status = /GEMINI|API_KEY/.test(error.message) ? 503 : 500;
  res.status(status).json({ error: status === 503 ? "Layanan AI belum tersedia" : "Terjadi kesalahan server" });
});

async function start() {
  try {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error("JWT_SECRET must contain at least 32 characters");
    await initializeDatabase();
    const port = Number(process.env.PORT || 4000);
    app.listen(port, () => console.log(`IGNAVORA API listening on http://localhost:${port}`));
  } catch (error) {
    console.error("Database initialization failed:", error.message);
    process.exit(1);
  }
}

if (require.main === module) start();

module.exports = app;
