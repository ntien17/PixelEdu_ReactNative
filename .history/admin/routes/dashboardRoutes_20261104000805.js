const express = require("express");
const router = express.Router();

const adminAuth = require("../middleware/adminAuth");
const api = require("../services/apiService");

router.use(adminAuth);

router.get("/", dashboardController.index);

module.exports = router;
