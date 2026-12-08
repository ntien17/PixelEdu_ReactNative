const express = require("express");
const crypto = require("crypto");
const router = express.Router();
const adminAuth = require("../middleware/adminAuth");
const controller = require("../controllers/userController");

router.use(adminAuth);

// CSRF token do admin/app.js tạo và lưu trong session.
function verifyCsrf(req, res, next) {
  const supplied = req.body?._csrf;
  const expected = req.session?.csrfToken;
  if (typeof supplied !== "string" || typeof expected !== "string") {
    return res.status(403).send("CSRF token không hợp lệ. Hãy tải lại trang.");
  }
  const a = Buffer.from(supplied, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(403).send("CSRF token không hợp lệ. Hãy tải lại trang.");
  }
  next();
}

router.get("/", controller.index);
router.get("/:id", controller.detail);
router.post("/", verifyCsrf, controller.create);
router.post("/:id/edit", verifyCsrf, controller.update);
router.post("/:id/password", verifyCsrf, controller.resetPassword);
router.post("/:id/lock", verifyCsrf, controller.lock);
router.post("/:id/unlock", verifyCsrf, controller.unlock);
router.post("/:id/delete", verifyCsrf, controller.remove);

module.exports = router;
