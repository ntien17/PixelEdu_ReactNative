const express = require("express");
const crypto = require("crypto");

const router = express.Router();
const authController = require("../controllers/authController");

// Middleware kiểm tra CSRF
function verifyCsrf(req, res, next) {
  const supplied = req.body?._csrf;
  const expected = req.session?.csrfToken;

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

// Trang mặc định
router.get("/", (req, res) => {
  return res.redirect("/login");
});

// Đăng nhập
router.get("/login", authController.showLogin);

router.post("/login", verifyCsrf, authController.login);

// Đăng xuất
router.post("/logout", verifyCsrf, authController.logout);

module.exports = router;
