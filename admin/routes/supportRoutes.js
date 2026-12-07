const express = require("express");
const router = express.Router();

const adminAuth = require("../middleware/adminAuth");
const controller = require("../controllers/supportController");

router.use(adminAuth);

router.get("/", controller.index);
router.post("/:userId/reply", controller.reply);

module.exports = router;
