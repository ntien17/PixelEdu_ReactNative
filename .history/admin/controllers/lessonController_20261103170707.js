const api = require("../services/apiService");

const GRADES = ["Lớp 1", "Lớp 2", "Lớp 3", "Lớp 4", "Lớp 5"];

function getHeaders(req) {
  return {
    Authorization: `Bearer ${req.session.accessToken}`,
  };
}

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    "Đã xảy ra lỗi"
  );
}

function handleApiError(req, res, error, fallback) {
  console.error("LESSON API ERROR:", getErrorMessage(error));

  if (error.response?.status === 401) {
    return req.session.destroy(() => {
      res.clearCookie("connect.sid");
      res.redirect("/login");
    });
  }

  return res
    .status(error.response?.status || 500)
    .send(fallback + ": " + getErrorMessage(error));
}

function parseLessonForm(body) {
  const title = String(body.title || "").trim();
  const subjectId = String(body.subjectId || "").trim();
  const grade = String(body.grade || "Lớp 1").trim();
  const rewardXP = Number(body.rewardXP);
  const stars = Number(body.stars);

  if (!title || !subjectId) {
    throw new Error("Tên bài học và mã môn học là bắt buộc.");
  }

  if (!GRADES.includes(grade)) {
    throw new Error("Khối lớp không hợp lệ.");
  }

  if (
    !Number.isSafeInteger(rewardXP) ||
    rewardXP < 0 ||
    !Number.isSafeInteger(stars) ||
    stars < 0
  ) {
    throw new Error("XP và số sao phải là số nguyên không âm.");
  }

  let content = null;

  if (body.content && String(body.content).trim()) {
    try {
      content = JSON.parse(body.content);
    } catch {
      throw new Error("Nội dung bài học phải là JSON hợp lệ.");
    }

    if (
      content === null ||
      typeof content !== "object" ||
      Array.isArray(content)
    ) {
      throw new Error("Nội dung bài học phải là một JSON object.");
    }
  }

  return {
    title,
    subjectId,
    grade,
    rewardXP,
    stars,
    unlocked: body.unlocked === "on",
    badge: String(body.badge || "").trim() || null,
    description: String(body.description || "").trim() || null,
    content,
  };
}

function renderForm(res, options) {
  return res.render("lessons/form", {
    title: options.isEdit ? "Sửa bài học" : "Thêm bài học",
    lesson: options.lesson,
    isEdit: options.isEdit,
    error: options.error || null,
    grades: GRADES,
  });
}

// GET /lessons
exports.index = async (req, res) => {
  try {
    const response = await api.get("/admin/lessons", {
      headers: getHeaders(req),
    });

    return res.render("lessons/index", {
      title: "Quản lý bài học",
      lessons: response.data.data || [],
      success: req.query.success || null,
      error: null,
    });
  } catch (error) {
    return handleApiError(req, res, error, "Không thể tải danh sách bài học");
  }
};

// GET /lessons/create
exports.showCreate = (req, res) => {
  return renderForm(res, {
    isEdit: false,
    lesson: {},
    error: null,
  });
};

// POST /lessons/create
exports.create = async (req, res) => {
  let lessonData;

  try {
    lessonData = parseLessonForm(req.body);
  } catch (error) {
    return res.status(400).render("lessons/form", {
      title: "Thêm bài học",
      lesson: req.body,
      isEdit: false,
      error: error.message,
      grades: GRADES,
    });
  }

  try {
    await api.post("/admin/lessons", lessonData, {
      headers: getHeaders(req),
    });

    return res.redirect("/lessons?success=created");
  } catch (error) {
    if (error.response?.status === 401) {
      return handleApiError(req, res, error, "Phiên hết hạn");
    }

    return res.status(400).render("lessons/form", {
      title: "Thêm bài học",
      lesson: req.body,
      isEdit: false,
      error: getErrorMessage(error),
      grades: GRADES,
    });
  }
};

// GET /lessons/:id/edit
exports.showEdit = async (req, res) => {
  try {
    const response = await api.get(
      `/admin/lessons/${encodeURIComponent(req.params.id)}`,
      { headers: getHeaders(req) },
    );

    return renderForm(res, {
      isEdit: true,
      lesson: response.data.data,
      error: null,
    });
  } catch (error) {
    return handleApiError(req, res, error, "Không thể tải thông tin bài học");
  }
};

// POST /lessons/:id/edit
exports.update = async (req, res) => {
  let lessonData;

  try {
    lessonData = parseLessonForm(req.body);
  } catch (error) {
    return res.status(400).render("lessons/form", {
      title: "Sửa bài học",
      lesson: { ...req.body, id: req.params.id },
      isEdit: true,
      error: error.message,
      grades: GRADES,
    });
  }

  try {
    await api.patch(
      `/admin/lessons/${encodeURIComponent(req.params.id)}`,
      lessonData,
      { headers: getHeaders(req) },
    );

    return res.redirect("/lessons?success=updated");
  } catch (error) {
    if (error.response?.status === 401) {
      return handleApiError(req, res, error, "Phiên hết hạn");
    }

    return res.status(400).render("lessons/form", {
      title: "Sửa bài học",
      lesson: { ...req.body, id: req.params.id },
      isEdit: true,
      error: getErrorMessage(error),
      grades: GRADES,
    });
  }
};

// POST /lessons/:id/delete
exports.remove = async (req, res) => {
  try {
    await api.delete(`/admin/lessons/${encodeURIComponent(req.params.id)}`, {
      headers: getHeaders(req),
    });

    return res.redirect("/lessons?success=deleted");
  } catch (error) {
    return handleApiError(req, res, error, "Không thể xóa bài học");
  }
};
