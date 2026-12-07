const express = require("express");
const crypto = require("crypto");

const router = express.Router();
const authController = require("../controllers/authController");

// Middleware kiểm tra CSRF
function verifyCsrf(req, res, next) {
  const supplied = req.body?._csrf;
  const expected = req.session?.csrfToken;

  if (typeof supplied !== "string" || typeof expected !== "string") {
    console.error("CSRF ERROR:", {
      hasBody: !!req.body,
      hasSuppliedToken: !!supplied,
      hasSessionToken: !!expected,
      hasSessionCookie: !!req.headers.cookie,
    });

    return res
      .status(403)
      .send("CSRF token không hợp lệ. Vui lòng tải lại trang đăng nhập.");
  }

  const a = Buffer.from(supplied, "utf8");
  const b = Buffer.from(expected, "utf8");

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    console.error("CSRF ERROR: Token không khớp");

    return res
      .status(403)
      .send("CSRF token không hợp lệ. Vui lòng tải lại trang đăng nhập.");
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
router.get("/idle-logout", authController.idleLogout);

module.exports = router;
