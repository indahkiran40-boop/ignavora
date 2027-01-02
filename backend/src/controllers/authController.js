const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { getPool } = require("../config/db");

async function register(req, res) {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!name || name.length > 100 || email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({ error: "Nama, email, dan password minimal 8 karakter diperlukan" });
  }

  const pool = getPool();
  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
  if (existing.rowCount) return res.status(409).json({ error: "Email sudah terdaftar" });

  const passwordHash = await bcrypt.hash(password, 12);
  const result = await pool.query(
    "INSERT INTO users (name,email,password_hash) VALUES ($1,$2,$3) ON CONFLICT (email) DO NOTHING RETURNING id",
    [name, email, passwordHash]
  );
  if (!result.rows.length) return res.status(409).json({ error: "Email sudah terdaftar" });
  const userId = result.rows[0].id;
  const token = jwt.sign(
    { id: userId, name, email, role: "user" },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
  return res.status(201).json({ token, user: { id: userId, name, email, role: "user" } });
}

async function login(req, res) {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!email || email.length > 150 || !password || Buffer.byteLength(password, "utf8") > 72) return res.status(400).json({ error: "Email dan password diperlukan" });

  const pool = getPool();
  const result = await pool.query("SELECT id,name,email,password_hash,role FROM users WHERE email = $1", [email]);
  if (!result.rows.length || !(await bcrypt.compare(password, result.rows[0].password_hash))) {
    return res.status(401).json({ error: "Email atau password salah" });
  }

  const user = result.rows[0];
  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
}

async function profile(req, res) {
  const pool = getPool();
  const result = await pool.query("SELECT id,name,email,role,created_at FROM users WHERE id = $1", [req.user.id]);
  if (!result.rows.length) return res.status(404).json({ error: "Pengguna tidak ditemukan" });
  return res.json(result.rows[0]);
}

module.exports = { register, login, profile };
