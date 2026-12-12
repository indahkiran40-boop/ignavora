const bcrypt = require("bcryptjs");

async function ensureInitialAdmin(pool, env = process.env) {
  const email = String(env.INITIAL_ADMIN_EMAIL || "").trim().toLowerCase();
  const password = String(env.INITIAL_ADMIN_PASSWORD || "");
  const name = String(env.INITIAL_ADMIN_NAME || "IGNAVORA Admin").trim();

  if (!email && !password) return false;
  if (!email || !password) {
    throw new Error("INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD must be configured together");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("INITIAL_ADMIN_EMAIL must be a valid email address");
  }
  if (password.length < 12) {
    throw new Error("INITIAL_ADMIN_PASSWORD must be at least 12 characters");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await pool.query(
    `INSERT INTO users (name,email,password_hash,role)
     VALUES ($1,$2,$3,'admin')
     ON CONFLICT (email) DO UPDATE
       SET name=EXCLUDED.name,password_hash=EXCLUDED.password_hash,role='admin'`,
    [name || "IGNAVORA Admin", email, passwordHash]
  );
  return true;
}

module.exports = { ensureInitialAdmin };
