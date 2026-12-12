require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { initializeDatabase } = require("./config/db");
const apiRoutes = require("./routes/apiRoutes");

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:3000" }));
app.use(express.json({ limit: "1mb" }));
app.use("/api", apiRoutes);
app.get("/api/health", (req, res) => res.json({ status: "ok", service: "IGNAVORA API" }));
app.use((error, req, res, next) => {
  console.error(error);
  const status = /GEMINI|API_KEY/.test(error.message) ? 503 : 500;
  res.status(status).json({ error: error.message || "Terjadi kesalahan server" });
});

async function start() {
  try {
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
