const express = require("express");
const router = express.Router();

const adminAuth = require("../middleware/adminAuth");
const controller = require("../controllers/progressController");

router.use(adminAuth);

router.get("/", controller.index);
router.get("/users/:userId", controller.detail);

module.exports = router;
