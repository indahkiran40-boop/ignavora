const jwt = require("jsonwebtoken");

function auth(requiredRole) {
  return (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: "Autentikasi diperlukan" });

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (requiredRole && payload.role !== requiredRole) {
        return res.status(403).json({ error: "Akses ditolak" });
      }
      req.user = payload;
      next();
    } catch {
      return res.status(401).json({ error: "Token tidak valid atau kedaluwarsa" });
    }
  };
}

module.exports = auth;
