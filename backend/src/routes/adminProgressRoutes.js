const express = require("express");
const router = express.Router();

const requireAdmin = require("../middleware/requireAdmin");
const controller = require("../controllers/adminProgressController");

router.use(requireAdmin);

router.get("/summary", controller.getSummary);
router.get("/analytics", controller.getAnalytics);
router.get("/", controller.getProgress);
router.get("/users/:userId", controller.getUserProgress);

module.exports = router;
