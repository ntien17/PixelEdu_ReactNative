const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const crypto = require("crypto");

router.get("/", (req, res) => {
  res.redirect("/login");
});

router.get("/login", authController.showLogin);

router.post("/login", authController.login);

router.post("/logout", authController.logout);

module.exports = router;
