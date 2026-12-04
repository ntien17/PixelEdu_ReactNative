const express = require("express");
const crypto = require("crypto");

const router = express.Router();

const adminAuth = require("../middleware/adminAuth");
const controller = require("../controllers/settingsController");

function verifyCsrf(req, res, next) {
  const expected = req.session?.csrfToken;
  const provided = req.body?._csrf;

  if (typeof expected !== "string" || typeof provided !== "string") {
    return res.status(403).send("CSRF token không hợp lệ");
  }

  const a = Buffer.from(expected);
  const b = Buffer.from(provided);

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(403).send("CSRF token không hợp lệ");
  }

  next();
}

router.use(adminAuth);

router.get("/", controller.index);
router.post("/change-password", verifyCsrf, controller.changePassword);

module.exports = router;
