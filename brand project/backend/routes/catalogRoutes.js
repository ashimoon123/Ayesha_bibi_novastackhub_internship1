const express = require("express");
const router = express.Router();
const catalog = require("../controllers/catalogController");
const { authenticate, requireRole } = require("../middleware/auth");

// Public read endpoints
router.get("/services", catalog.services.list);
router.get("/portfolio", catalog.portfolio.list);
router.get("/blog", catalog.blog.list);
router.get("/testimonials", catalog.testimonials.list);

// Admin write endpoints
router.post("/services", authenticate, requireRole("admin"), catalog.services.create);
router.delete("/services/:id", authenticate, requireRole("admin"), catalog.services.remove);

router.post("/portfolio", authenticate, requireRole("admin"), catalog.portfolio.create);
router.delete("/portfolio/:id", authenticate, requireRole("admin"), catalog.portfolio.remove);

router.post("/blog", authenticate, requireRole("admin"), catalog.blog.create);
router.delete("/blog/:id", authenticate, requireRole("admin"), catalog.blog.remove);

router.post("/testimonials", authenticate, requireRole("admin"), catalog.testimonials.create);
router.delete("/testimonials/:id", authenticate, requireRole("admin"), catalog.testimonials.remove);

module.exports = router;
