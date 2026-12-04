const express = require("express");
const router = express.Router();

const adminAuth = require("../middleware/adminAuth");
const dashboardController = require("../controllers/dashboardController");

// Chỉ Admin được truy cập Dashboard
router.use(adminAuth);

// Trang Dashboard
router.get("/", dashboardController.index);

module.exports = router;
