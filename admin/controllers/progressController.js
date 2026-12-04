const api = require("../services/apiService");

function authHeaders(req) {
  return {
    Authorization: `Bearer ${req.session.accessToken}`,
  };
}

function handleError(req, res, error) {
  if (error.response?.status === 401) {
    return req.session.destroy(() => {
      res.clearCookie("connect.sid");
      res.redirect("/login");
    });
  }

  console.error(
    "ADMIN PROGRESS:",
    error.response?.data?.message || error.message,
  );

  return res.status(500).send("Không thể tải thống kê tiến độ học tập");
}

exports.index = async (req, res) => {
  try {
    const headers = authHeaders(req);

    const [summaryResponse, progressResponse] = await Promise.all([
      api.get("/admin/progress/summary", { headers }),
      api.get("/admin/progress", { headers }),
    ]);

    return res.render("progress/index", {
      title: "Tiến độ học tập",
      activePage: "progress",
      summary: summaryResponse.data.data.summary,
      subjects: summaryResponse.data.data.subjects,
      progress: progressResponse.data.data,
    });
  } catch (error) {
    return handleError(req, res, error);
  }
};

exports.detail = async (req, res) => {
  try {
    const response = await api.get(
      `/admin/progress/users/${encodeURIComponent(req.params.userId)}`,
      { headers: authHeaders(req) },
    );

    return res.render("progress/detail", {
      title: "Tiến độ học sinh",
      activePage: "progress",
      ...response.data.data,
    });
  } catch (error) {
    return handleError(req, res, error);
  }
};
