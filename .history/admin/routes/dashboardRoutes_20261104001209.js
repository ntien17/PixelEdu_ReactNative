const express = require("express");
const router = express.Router();

const adminAuth = require("../middleware/adminAuth");
const api = require("../services/apiService");

router.use(adminAuth);

router.get("/", dashboardController.index);

router.get("/", async (req, res) => {
  let lessons = [];
  let loadError = null;

  try {
    const response = await api.get("/admin/lessons", {
      headers: {
        Authorization: `Bearer ${req.session.accessToken}`,
      },
    });

    lessons = response.data.data || [];
  } catch (error) {
    console.error(
      "DASHBOARD ERROR:",
      error.response?.data?.message || error.message,
    );

    loadError = "Không thể tải thống kê bài học.";

    if (error.response?.status === 401) {
      return req.session.destroy(() => {
        res.clearCookie("connect.sid");
        res.redirect("/login");
      });
    }
  }

  const totalQuestions = lessons.reduce((total, lesson) => {
    const questions = lesson.content?.questions;

    return total + (Array.isArray(questions) ? questions.length : 0);
  }, 0);

  return res.render("dashboard/index", {
    title: "Tổng quan",
    activePage: "dashboard",
    totalLessons: loadError ? null : lessons.length,
    totalQuestions: loadError ? null : totalQuestions,
    recentLessons: lessons.slice(-5).reverse(),
    loadError,
  });
});

module.exports = router;
