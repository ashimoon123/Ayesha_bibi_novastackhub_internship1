const express = require("express");
const router = express.Router();
const portalController = require("../controllers/portalController");
const { authenticate, requireRole } = require("../middleware/auth");

router.use(authenticate);

router.get("/revisions", portalController.getRevisions);
router.post("/revisions", portalController.createRevision);
router.patch("/revisions/:id", requireRole("admin"), portalController.updateRevision);

router.get("/invoices", portalController.getInvoices);
router.post("/invoices", requireRole("admin"), portalController.createInvoice);

router.get("/messages/:conversationId", portalController.getMessages);
router.post("/messages", portalController.sendMessage);

router.post("/appointments", portalController.createAppointment);

module.exports = router;
