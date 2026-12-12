const rateLimit = require("express-rate-limit");

const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Batas pembuatan rencana telah tercapai. Coba lagi dalam satu jam." },
});

module.exports = aiLimiter;
