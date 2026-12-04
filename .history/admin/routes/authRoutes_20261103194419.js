const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const verifyCsrf = require("../middleware/verifyCsrf");

router.get("/", (req, res) => {
  res.redirect("/login");
});

router.get("/login", authController.showLogin);

router.post("/login", verifyCsrf, authController.login);

router.post("/logout", verifyCsrf, authController.logout);

module.exports = router;
