const api = require("../services/apiService");
const {
  LEARNING_SECTIONS,
  SUBJECTS,
  GRADE_CONFIGS,
  GRADES,
  SUBJECTS_BY_GRADE,
  getSubjectLabel,
  getSectionLabel,
  isValidSection,
  isValidSubjectForGrade,
} = require("../constants/curriculum");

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
  const subjectId = String(body.subjectId || "").trim().toLowerCase();
  const grade = String(body.grade || "Lớp 1").trim();
  const section = String(body.section || "new_lesson").trim().toLowerCase();
  const rewardXP = Number(body.rewardXP);
  const stars = Number(body.stars);

  if (!title || !subjectId) {
    throw new Error("Tên bài học và môn học là bắt buộc.");
  }

  if (!GRADES.includes(grade)) {
    throw new Error("Khối lớp không hợp lệ.");
  }

  if (!isValidSubjectForGrade(grade, subjectId)) {
    throw new Error(`Môn học '${subjectId}' không thuộc ${grade}.`);
  }

  if (!isValidSection(section)) {
    throw new Error("Mục học tập không hợp lệ.");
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
    section,
    rewardXP,
    stars,
    unlocked: body.unlocked === "on",
    badge: String(body.badge || "").trim() || null,
    description: String(body.description || "").trim() || null,
    content,
  };
}

function renderForm(res, options) {
  return res.status(options.status || 200).render("lessons/form", {
    title: options.isEdit ? "Sửa bài học" : "Thêm bài học",
    lesson: options.lesson,
    isEdit: options.isEdit,
    error: options.error || null,
    grades: GRADES,
    learningSections: LEARNING_SECTIONS,
    subjectsByGrade: SUBJECTS_BY_GRADE,
    allSubjects: Object.values(SUBJECTS),
  });
}

// GET /lessons
exports.index = async (req, res) => {
  try {
    const selectedGrade = String(req.query.grade || "").trim();
    const selectedSubject = String(req.query.subjectId || "").trim().toLowerCase();
    const selectedSection = String(req.query.section || "").trim().toLowerCase();

    const params = {};
    if (selectedGrade && GRADES.includes(selectedGrade)) {
      params.grade = selectedGrade;
    }
    if (selectedSubject) {
      params.subjectId = selectedSubject;
    }
    if (selectedSection && isValidSection(selectedSection)) {
      params.section = selectedSection;
    }

    const response = await api.get("/admin/lessons", {
      headers: getHeaders(req),
      params,
    });

    return res.render("lessons/index", {
      title: "Quản lý bài học",
      lessons: response.data.data || [],
      grades: GRADES,
      gradeConfigs: GRADE_CONFIGS,
      learningSections: LEARNING_SECTIONS,
      subjectsByGrade: SUBJECTS_BY_GRADE,
      allSubjects: Object.values(SUBJECTS),
      selectedGrade,
      selectedSubject,
      selectedSection,
      getSubjectLabel,
      getSectionLabel,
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
    return renderForm(res, {
      status: 400,
      isEdit: false,
      lesson: req.body,
      error: error.message,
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

    return renderForm(res, {
      status: 400,
      isEdit: false,
      lesson: req.body,
      error: getErrorMessage(error),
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
    return renderForm(res, {
      status: 400,
      isEdit: true,
      lesson: { ...req.body, id: req.params.id },
      error: error.message,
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

    return renderForm(res, {
      status: 400,
      isEdit: true,
      lesson: { ...req.body, id: req.params.id },
      error: getErrorMessage(error),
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
