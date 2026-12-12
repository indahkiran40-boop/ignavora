const express = require("express");
const auth = require("../middlewares/authMiddleware");
const aiLimiter = require("../middlewares/rateLimiter");
const authController = require("../controllers/authController");
const planController = require("../controllers/planController");
const adminController = require("../controllers/adminController");
const { logAndResolveRedirect } = require("../services/affiliateService");

const router = express.Router();
const { rateLimit } = require("express-rate-limit");
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: "draft-7", legacyHeaders: false, message: { error: "Terlalu banyak percobaan. Coba lagi nanti." } });

router.post("/plan", aiLimiter, auth(undefined, true), async (req, res, next) => {
  try {
    await planController.createPlan(req, res);
  } catch (error) {
    next(error);
  }
});
router.get("/itineraries/:id", auth(), (req, res, next) => planController.getItinerary(req, res).catch(next));
router.get("/redirect", (req, res, next) => logAndResolveRedirect(req, res).catch(next));
router.post("/auth/register", authLimiter, (req, res, next) => authController.register(req, res).catch(next));
router.post("/auth/login", authLimiter, (req, res, next) => authController.login(req, res).catch(next));
router.get("/auth/profile", auth(), (req, res, next) => authController.profile(req, res).catch(next));
router.get("/user/trips", auth(), (req, res, next) => planController.getUserTrips(req, res).catch(next));
router.get("/destinations", (req, res, next) => adminController.getDestinations(req, res).catch(next));
router.get("/admin/stats", auth("admin"), (req, res, next) => adminController.getStats(req, res).catch(next));
router.put("/admin/partners/:id", auth("admin"), (req, res, next) => adminController.updatePartner(req, res).catch(next));
router.post("/admin/destinations", auth("admin"), (req, res, next) => adminController.upsertDestination(req, res).catch(next));

module.exports = router;
