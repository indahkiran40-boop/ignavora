const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { getPool } = require("../config/db");

async function register(req, res) {
  const name = String(req.body.name || "").trim();
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!name || !email || password.length < 8) {
    return res.status(400).json({ error: "Nama, email, dan password minimal 8 karakter diperlukan" });
  }

  const pool = getPool();
  const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
  if (existing.length) return res.status(409).json({ error: "Email sudah terdaftar" });

  const passwordHash = await bcrypt.hash(password, 12);
  const [result] = await pool.query(
    "INSERT INTO users (name,email,password_hash) VALUES (?,?,?)",
    [name, email, passwordHash]
  );
  const token = jwt.sign(
    { id: result.insertId, name, email, role: "user" },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
  return res.status(201).json({ token, user: { id: result.insertId, name, email, role: "user" } });
}

async function login(req, res) {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");
  if (!email || !password) return res.status(400).json({ error: "Email dan password diperlukan" });

  const pool = getPool();
  const [rows] = await pool.query("SELECT id,name,email,password_hash,role FROM users WHERE email = ?", [email]);
  if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) {
    return res.status(401).json({ error: "Email atau password salah" });
  }

  const user = rows[0];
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
  const [rows] = await pool.query("SELECT id,name,email,role,created_at FROM users WHERE id = ?", [req.user.id]);
  if (!rows.length) return res.status(404).json({ error: "Pengguna tidak ditemukan" });
  return res.json(rows[0]);
}

module.exports = { register, login, profile };
