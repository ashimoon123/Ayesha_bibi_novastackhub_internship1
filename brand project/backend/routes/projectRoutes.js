const express = require("express");
const router = express.Router();
const projectController = require("../controllers/projectController");
const { authenticate, requireRole } = require("../middleware/auth");

router.use(authenticate);

router.get("/", projectController.getProjects);
router.get("/:id", projectController.getProjectById);
router.post("/", requireRole("admin"), projectController.createProject);
router.patch("/:id", requireRole("admin"), projectController.updateProject);
router.post("/:id/milestones", requireRole("admin"), projectController.addMilestone);

module.exports = router;
