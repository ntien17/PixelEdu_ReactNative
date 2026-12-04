const express = require("express");
const router = express.Router();

const adminAuth = require("../middleware/adminAuth");
const lessonController = require("../controllers/lessonController");
const crypto = require("crypto");

router.use(adminAuth);

router.get("/", lessonController.index);

router.get("/create", lessonController.showCreate);
router.post("/create", verifyCsrf, lessonController.create);

router.get("/:id/edit", lessonController.showEdit);

router.post("/:id/edit", verifyCsrf, lessonController.update);
router.post("/:id/delete", verifyCsrf, lessonController.remove);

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
