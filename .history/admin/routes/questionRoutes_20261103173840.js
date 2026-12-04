const express = require("express");
const crypto = require("crypto");

const router = express.Router();

const adminAuth = require("../middleware/adminAuth");
const questionController = require("../controllers/questionController");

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

router.use(adminAuth);

router.get("/:id/questions", questionController.index);

router.post("/:id/questions", verifyCsrf, questionController.save);

module.exports = router;
