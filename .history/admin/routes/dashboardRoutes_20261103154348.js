const express = require("express");
const router = express.Router();

const adminAuth = require("../middleware/adminAuth");

router.use(adminAuth);

router.get("/", (req, res) => {
  res.render("dashboard/index", {
    title: "Tổng quan",
    admin: req.session.admin,
  });
});

module.exports = router;
