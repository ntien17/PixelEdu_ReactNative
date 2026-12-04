const api = require("../services/apiService");
const { getSubjectName } = require("../constants/curriculum");

const MAX_USER_PAGES = 100;

function authHeaders(req) {
  return {
    Authorization: `Bearer ${req.session.accessToken}`,
  };
}

async function countUsers(headers) {
  let total = 0;

  for (let page = 1; page <= MAX_USER_PAGES; page++) {
    const response = await api.get("/admin/users", {
      headers,
      params: { page },
    });

    const users = response.data.data || [];
    total += users.length;

    if (!response.data.pagination?.hasNext) {
      return total;
    }
  }

  throw new Error("Vượt giới hạn phân trang người dùng");
}

function buildActivity(rows) {
  const now = new Date();

  // Nhóm theo ngày UTC để không phụ thuộc timezone của server.
  const dates = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCDate(date.getUTCDate() - i);

    dates.push(date.toISOString().slice(0, 10));
  }

  const counts = Object.fromEntries(dates.map((date) => [date, 0]));

  for (const row of rows) {
    const timestamp = row.updated_at || row.created_at;
    if (!timestamp) continue;

    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) continue;

    const key = date.toISOString().slice(0, 10);

    if (Object.hasOwn(counts, key)) {
      counts[key]++;
    }
  }

  return dates.map((date) => ({
    date,
    count: counts[date],
  }));
}

exports.index = async (req, res) => {
  try {
    const headers = authHeaders(req);

    const [userCount, lessonsResponse, summaryResponse, progressResponse] =
      await Promise.all([
        countUsers(headers),
        api.get("/admin/lessons", { headers }),
        api.get("/admin/progress/summary", { headers }),
        api.get("/admin/progress", { headers }),
      ]);

    const lessons = lessonsResponse.data.data || [];
    const progressData = summaryResponse.data.data;
    const progress = progressResponse.data.data || [];

    const summary = progressData.summary;
    const subjects = progressData.subjects || [];

    const completed = progress.filter((item) => item.completed === true).length;

    const pending = progress.length - completed;

    const lessonSubjects = {};

    for (const lesson of lessons) {
      const subject = lesson.subjectId || "other";

      lessonSubjects[subject] = (lessonSubjects[subject] || 0) + 1;
    }

    const recentLessons = [...lessons]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 5);

    return res.render("dashboard/index", {
      title: "Tổng quan",
      activePage: "dashboard",

      stats: {
        totalUsers: userCount,
        totalLessons: lessons.length,
        completedLessons: summary.completedLessons,
        totalXP: summary.totalXP,
        accuracy: summary.accuracy,
        usersWithProgress: summary.usersWithProgress,
      },

      charts: {
        xpBySubject: subjects.map((s) => ({
          subject: getSubjectName(s.subjectId),
          value: s.totalXP,
        })),

        lessonsBySubject: Object.entries(lessonSubjects).map(
          ([subject, value]) => ({
            subject: getSubjectName(subject),
            value,
          }),
        ),

        completion: [
          { label: "Hoàn thành", value: completed },
          { label: "Chưa hoàn thành", value: pending },
        ],

        activity: buildActivity(progress),
      },

      recentLessons,
    });
  } catch (error) {
    console.error(
      "DASHBOARD ERROR:",
      error.response?.data?.message || error.message,
    );

    if (error.response?.status === 401) {
      return req.session.destroy(() => {
        res.clearCookie("connect.sid");
        res.redirect("/login");
      });
    }

    return res.status(503).render("dashboard/error", {
      title: "Tổng quan",
      activePage: "dashboard",
      message: "Không thể tải dữ liệu Dashboard.",
    });
  }
};
