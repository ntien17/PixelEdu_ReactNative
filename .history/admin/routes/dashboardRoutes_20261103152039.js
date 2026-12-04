const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
  res.render("dashboard/index", {
    title: "Tổng quan",
  });
});

module.exports = router;
