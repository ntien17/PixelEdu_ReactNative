const express = require("express");
const router = express.Router();

const adminAuth = require("../middleware/adminAuth");
const controller = require("../controllers/userController");

router.use(adminAuth);

router.get("/", controller.index);
router.get("/:id", controller.detail);

module.exports = router;
