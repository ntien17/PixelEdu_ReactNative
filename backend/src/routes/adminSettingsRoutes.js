const express = require("express");
const router = express.Router();

const requireAdmin = require("../middleware/requireAdmin");
const controller = require("../controllers/adminSettingsController");

router.use(requireAdmin);

router.get("/profile", controller.getProfile);
router.post("/change-password", controller.changePassword);

module.exports = router;
