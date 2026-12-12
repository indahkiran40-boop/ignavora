const jwt = require("jsonwebtoken");

function auth(requiredRole, optional = false) {
  return (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (optional && !header) return next();
    if (!token) return res.status(401).json({ error: "Autentikasi diperlukan" });

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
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
