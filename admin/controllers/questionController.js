const api = require("../services/apiService");
const { getSubjectLabel, getSectionLabel } = require("../constants/curriculum");

const MAX_QUESTIONS = 100;
const OPTIONS_PER_QUESTION = 4;

function headers(req) {
  return {
    Authorization: `Bearer ${req.session.accessToken}`,
  };
}

function errorMessage(error) {
  return (
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    "Đã xảy ra lỗi"
  );
}

function handleError(req, res, error) {
  console.error("QUESTION ERROR:", errorMessage(error));

  if (error.response?.status === 401) {
    return req.session.destroy(() => {
      res.clearCookie("connect.sid");
      res.redirect("/login");
    });
  }

  return res
    .status(error.response?.status || 500)
    .send("Không thể xử lý câu hỏi: " + errorMessage(error));
}

function normalizeContent(content) {
  if (!content || typeof content !== "object" || Array.isArray(content)) {
    return { intro: "", questions: [] };
  }

  return {
    ...content,
    intro: content.intro || "",
    questions: Array.isArray(content.questions) ? content.questions : [],
  };
}

function validateQuestions(questions) {
  if (!Array.isArray(questions)) {
    throw new Error("Danh sách câu hỏi không hợp lệ.");
  }

  if (questions.length > MAX_QUESTIONS) {
    throw new Error(`Tối đa ${MAX_QUESTIONS} câu hỏi trong một bài học.`);
  }

  const ids = new Set();

  return questions.map((item, index) => {
    const id = Number(item.id);
    const question = String(item.question || "").trim();
    const options = item.options;
    const correctIndex = Number(item.correctIndex);

    if (!Number.isSafeInteger(id) || id <= 0 || ids.has(id)) {
      throw new Error(`ID câu hỏi ${index + 1} không hợp lệ hoặc bị trùng.`);
    }

    ids.add(id);

    if (!question) {
      throw new Error(`Câu hỏi ${index + 1} chưa có nội dung.`);
    }

    if (!Array.isArray(options) || options.length !== OPTIONS_PER_QUESTION) {
      throw new Error(`Câu hỏi ${index + 1} phải có 4 đáp án.`);
    }

    const cleanOptions = options.map((option) => String(option || "").trim());

    if (cleanOptions.some((option) => !option)) {
      throw new Error(`Câu hỏi ${index + 1} có đáp án để trống.`);
    }

    if (new Set(cleanOptions).size !== cleanOptions.length) {
      throw new Error(`Câu hỏi ${index + 1} có đáp án trùng nhau.`);
    }

    if (
      !Number.isInteger(correctIndex) ||
      correctIndex < 0 ||
      correctIndex >= OPTIONS_PER_QUESTION
    ) {
      throw new Error(`Câu hỏi ${index + 1} chưa chọn đáp án đúng.`);
    }

    return {
      id,
      question,
      options: cleanOptions,
      answer: cleanOptions[correctIndex],
    };
  });
}

// GET /lessons/:id/questions
exports.index = async (req, res) => {
  try {
    const response = await api.get(
      `/admin/lessons/${encodeURIComponent(req.params.id)}`,
      { headers: headers(req) },
    );

    const lesson = response.data.data;
    const content = normalizeContent(lesson.content);

    return res.render("questions/index", {
      title: "Quản lý câu hỏi & bài tập",
      lesson,
      content,
      subjectLabel: getSubjectLabel(lesson.subjectId),
      sectionLabel: getSectionLabel(lesson.section || content.section),
      error: null,
      success: req.query.success === "saved",
    });
  } catch (error) {
    return handleError(req, res, error);
  }
};

// POST /lessons/:id/questions
exports.save = async (req, res) => {
  try {
    const submitted = JSON.parse(req.body.questionsJson || "[]");
    const questions = validateQuestions(submitted);

    const response = await api.get(
      `/admin/lessons/${encodeURIComponent(req.params.id)}`,
      { headers: headers(req) },
    );

    const lesson = response.data.data;
    const existingContent = normalizeContent(lesson.content);

    const updatedContent = {
      ...existingContent,
      intro: String(req.body.intro || "").trim(),
      questions,
    };

    await api.patch(
      `/admin/lessons/${encodeURIComponent(req.params.id)}`,
      { content: updatedContent },
      { headers: headers(req) },
    );

    return res.redirect(
      `/lessons/${encodeURIComponent(req.params.id)}/questions?success=saved`,
    );
  } catch (error) {
    if (error.response?.status === 401) {
      return handleError(req, res, error);
    }

    if (error.response) {
      return handleError(req, res, error);
    }

    return res
      .status(400)
      .send("Dữ liệu câu hỏi không hợp lệ: " + errorMessage(error));
  }
};
