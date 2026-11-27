const express = require("express");
const router = express.Router();
const inquiryController = require("../controllers/inquiryController");
const { authenticate, requireRole } = require("../middleware/auth");

router.post("/", inquiryController.createInquiry);
router.get("/", authenticate, requireRole("admin"), inquiryController.getInquiries);
router.patch("/:id", authenticate, requireRole("admin"), inquiryController.updateInquiryStatus);

module.exports = router;
