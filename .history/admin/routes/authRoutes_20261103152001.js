const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");

router.get("/login", authController.showLogin);
router.get("/", (req, res) => res.redirect("/login"));

module.exports = router;
