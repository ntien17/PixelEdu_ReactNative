const express = require("express");
const router = express.Router();
const adminAuth = require("../middleware/adminAuth");
const controller = require("../controllers/userController");
const crypto = require("crypto");

function verifyCsrf(req, res, next) {
  const supplied = req.body?._csrf;
  const expected = req.session?.csrfToken;
  if (typeof supplied !== "string" || typeof expected !== "string")
    return res.status(403).send("CSRF token không hợp lệ");
  const a = Buffer.from(supplied, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b))
    return res.status(403).send("CSRF token không hợp lệ");
  next();
}

router.use(adminAuth);
router.get("/", controller.index);
router.post("/create", verifyCsrf, controller.create);
router.post("/:id/update", verifyCsrf, controller.update);
router.post("/:id/lock", verifyCsrf, controller.lock);
router.post("/:id/unlock", verifyCsrf, controller.unlock);
router.post("/:id/delete", verifyCsrf, controller.remove);
router.get("/:id", controller.detail);
module.exports = router;
