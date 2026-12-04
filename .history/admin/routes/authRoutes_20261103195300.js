const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const crypto = require("crypto");

router.get("/", (req, res) => {
  res.redirect("/login");
});

router.get("/login", authController.showLogin);

router.post("/login", verifyCsrf, authController.login);

router.post("/logout", verifyCsrf, authController.logout);

function verifyCsrf(req, res, next) {
  const supplied = req.body._csrf;
  const expected = req.session.csrfToken;

  if (typeof supplied !== "string" || typeof expected !== "string") {
    return res.status(403).send("CSRF token không hợp lệ");
  }

  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(403).send("CSRF token không hợp lệ");
  }

  next();
}

module.exports = router;
