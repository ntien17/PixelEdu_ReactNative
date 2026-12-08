const supabase = require("../config/supabase");
const { UNLOCK_PASS_PERCENT } = require("../constants/gamification");
const {
  LEARNING_SECTIONS,
  SUBJECTS,
  normalizeSubjectId,
  normalizeSectionId,
  isValidSection,
  isValidGrade,
  isValidSubjectForGrade,
  buildCurriculumTree,
} = require("../constants/curriculum");

// ==========================================
// HÀM CHUYỂN DỮ LIỆU DB → API
// ==========================================

const extractLessonOrder = (title) => {
  const match = String(title || "").trim().match(/^Bài\s+(\d+)\b/i);
  return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
};

const formatLesson = (row) => {
  const rawContent =
    row.content && typeof row.content === "object" && !Array.isArray(row.content)
      ? row.content
      : null;

  const contentObj = rawContent
    ? {
        ...rawContent,
        questions: Array.isArray(rawContent.questions)
          ? rawContent.questions.map((q, idx) => ({
              ...q,
              id: q?.id ?? idx + 1,
              type: q?.type || "multiple_choice",
              ...(q?.explanation !== undefined ? { explanation: q.explanation } : {}),
            }))
          : [],
      }
    : null;

  return {
    id: row.id,
    title: row.title,
    subjectId: row.subject_id,
    grade: row.grade,
    section: normalizeSectionId(contentObj?.section),
    rewardXP: row.reward_xp,
    stars: row.stars,
    unlocked: row.unlocked,
    badge: row.badge,
    description: row.description,
    content: contentObj,
    createdAt: row.created_at,
  };
};

const sortLessonsList = (lessons) => {
  return [...lessons].sort((a, b) => {
    const orderDiff = extractLessonOrder(a.title) - extractLessonOrder(b.title);
    if (orderDiff !== 0) return orderDiff;
    return Date.parse(a.createdAt || 0) - Date.parse(b.createdAt || 0);
  });
};

const isLessonPassed = (progressRow) => {
  if (!progressRow || progressRow.completed !== true) return false;
  const total = Number(progressRow.total_questions) || 0;
  if (total <= 0) return true;
  const scoreVal = Number(progressRow.score ?? progressRow.correct_answers) || 0;
  return (scoreVal / total) * 100 >= UNLOCK_PASS_PERCENT;
};

const attachUserUnlockStatus = async (lessons, userId) => {
  if (!userId || !Array.isArray(lessons) || lessons.length === 0) {
    return (lessons || []).map((lesson) => ({
      ...lesson,
      isUnlocked: lesson.unlocked !== false,
      lockReason: lesson.unlocked === false ? "Bài học hiện đang tạm khóa." : null,
    }));
  }

  const { data: progressRows, error: progressError } = await supabase
    .from("user_progress")
    .select("lesson_id, completed, score, correct_answers, total_questions")
    .eq("user_id", userId);

  if (progressError) {
    console.error("attachUserUnlockStatus progress query error:", progressError);
  }

  const progressMap = new Map(
    (progressRows || []).map((row) => [row.lesson_id, row]),
  );

  // Nhóm bài học đang hiển thị theo (grade, subjectId, section) giữ đúng thứ tự đã sort
  const bySectionKey = new Map();
  const bySubjectKey = new Map();

  for (const lesson of lessons) {
    if (lesson.unlocked === false) continue;
    const subKey = `${lesson.grade}::${lesson.subjectId}`;
    const secKey = `${subKey}::${lesson.section}`;
    if (!bySubjectKey.has(subKey)) bySubjectKey.set(subKey, []);
    bySubjectKey.get(subKey).push(lesson);

    if (!bySectionKey.has(secKey)) bySectionKey.set(secKey, []);
    bySectionKey.get(secKey).push(lesson);
  }

  return lessons.map((lesson) => {
    if (lesson.unlocked === false) {
      return {
        ...lesson,
        isUnlocked: false,
        lockReason: "Bài học hiện đang tạm khóa.",
      };
    }

    const subKey = `${lesson.grade}::${lesson.subjectId}`;
    const secKey = `${subKey}::${lesson.section}`;

    // Mục Ôn tập nâng cao mở khi đã hoàn thành (>=60%) các bài ở mục cơ bản
    if (lesson.section === "advanced_review") {
      const subjectLessons = bySubjectKey.get(subKey) || [];
      const basicLessons = subjectLessons.filter(
        (l) => l.section === "new_lesson" || l.section === "basic_review",
      );
      const pendingBasic = basicLessons.find(
        (l) => !isLessonPassed(progressMap.get(l.id)),
      );
      if (pendingBasic) {
        return {
          ...lesson,
          isUnlocked: false,
          lockReason:
            "Hoàn thành các bài ở mục Học bài mới & Ôn tập cơ bản để mở khóa Ôn tập nâng cao.",
        };
      }
    }

    const group = bySectionKey.get(secKey) || [];
    const indexInGroup = group.findIndex((l) => l.id === lesson.id);

    // Bài đầu tiên của mỗi mục luôn mở
    if (indexInGroup <= 0) {
      return {
        ...lesson,
        isUnlocked: true,
        lockReason: null,
      };
    }

    const prevLesson = group[indexInGroup - 1];
    if (isLessonPassed(progressMap.get(prevLesson.id))) {
      return {
        ...lesson,
        isUnlocked: true,
        lockReason: null,
      };
    }

    return {
      ...lesson,
      isUnlocked: false,
      lockReason: `Đạt từ ${UNLOCK_PASS_PERCENT}% trở lên ở bài "${prevLesson.title}" để mở khóa.`,
    };
  });
};

// ==========================================
// GET /api/lessons
// Lấy tất cả bài học
// ==========================================

const fetchAllLessonsRows = async (selectCols, filters = {}) => {
  const PAGE_SIZE = 1000;
  let from = 0;
  let all = [];

  while (true) {
    let query = supabase
      .from("lessons")
      .select(selectCols)
      .order("created_at", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (filters.grade) {
      query = query.eq("grade", filters.grade);
    }
    if (filters.subjectId) {
      query = query.eq("subject_id", filters.subjectId);
    }

    const { data, error } = await query;
    if (error) throw error;
    const rows = data || [];
    all = all.concat(rows);
    if (rows.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }

  return all;
};

exports.getCurriculum = async (req, res) => {
  try {
    const data = await fetchAllLessonsRows("id, grade, subject_id, unlocked");

    const grades = buildCurriculumTree(data || []);

    return res.status(200).json({
      success: true,
      data: {
        grades,
        subjects: Object.values(SUBJECTS),
        sections: LEARNING_SECTIONS,
      },
    });
  } catch (error) {
    console.error("Get curriculum error:", error);
    return res.status(500).json({
      success: false,
      error: "Không thể lấy cấu trúc chương trình học",
    });
  }
};

exports.getAllLessons = async (req, res) => {
  try {
    const { grade, subjectId, section } = req.query;

    const data = await fetchAllLessonsRows("*", {
      grade: grade ? String(grade).trim() : undefined,
      subjectId: subjectId ? normalizeSubjectId(subjectId) : undefined,
    });

    let lessons = sortLessonsList((data || []).map(formatLesson));
    lessons = await attachUserUnlockStatus(lessons, req.user?.id);

    if (section) {
      const targetSection = normalizeSectionId(section);
      lessons = lessons.filter((item) => item.section === targetSection);
    }

    return res.status(200).json({
      success: true,
      data: lessons,
    });
  } catch (error) {
    console.error("Get lessons error:", error);

    return res.status(500).json({
      success: false,
      error: "Không thể lấy danh sách bài học",
    });
  }
};

// ==========================================
// GET /api/lessons/:id
// Lấy một bài học
// ==========================================

exports.getLessonById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("lessons")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      return res.status(404).json({
        success: false,
        error: "Không tìm thấy bài học",
      });
    }

    const formatted = formatLesson(data);

    // Lấy các bài cùng lớp & môn để tính chính xác isUnlocked theo tiến độ user
    const { data: siblingRows } = await supabase
      .from("lessons")
      .select("id, title, subject_id, grade, unlocked, created_at, content")
      .eq("grade", data.grade)
      .eq("subject_id", data.subject_id);

    const sortedSiblings = sortLessonsList((siblingRows || []).map(formatLesson));
    const withUnlock = await attachUserUnlockStatus(sortedSiblings, req.user?.id);
    const unlockMatch = withUnlock.find((item) => item.id === formatted.id);
    const enriched = {
      ...formatted,
      isUnlocked: unlockMatch
        ? unlockMatch.isUnlocked
        : formatted.unlocked !== false,
      lockReason: unlockMatch
        ? unlockMatch.lockReason
        : formatted.unlocked === false
          ? "Bài học hiện đang tạm khóa."
          : null,
    };

    return res.status(200).json({
      success: true,
      data: enriched,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      error: "Không thể lấy bài học",
    });
  }
};

// ==========================================
// POST /api/lessons
// Tạo bài học
// ==========================================

exports.createLesson = async (req, res) => {
  try {
    const {
      title,
      subjectId,
      grade,
      section,
      rewardXP,
      stars,
      unlocked,
      badge,
      description,
      content,
    } = req.body;

    const normalizedGrade = (grade || "Lớp 1").trim();
    const normalizedSubjectId = normalizeSubjectId(subjectId);

    // Validate
    if (!title || !normalizedSubjectId) {
      return res.status(400).json({
        success: false,
        error: "title và subjectId là bắt buộc",
      });
    }

    if (!isValidGrade(normalizedGrade)) {
      return res.status(400).json({
        success: false,
        error: "Khối lớp phải từ Lớp 1 đến Lớp 5",
      });
    }

    if (!isValidSubjectForGrade(normalizedGrade, normalizedSubjectId)) {
      return res.status(400).json({
        success: false,
        error: `Môn học '${normalizedSubjectId}' không thuộc ${normalizedGrade}`,
      });
    }

    if (section !== undefined && !isValidSection(section)) {
      return res.status(400).json({
        success: false,
        error: "Mục học tập không hợp lệ",
      });
    }

    const resolvedSection = normalizeSectionId(
      section || (content && typeof content === "object" ? content.section : null),
    );
    const mergedContent =
      content && typeof content === "object" && !Array.isArray(content)
        ? { ...content, section: resolvedSection }
        : { intro: "", questions: [], section: resolvedSection };

    const lessonData = {
      title: title.trim(),
      subject_id: normalizedSubjectId,
      grade: normalizedGrade,
      reward_xp: rewardXP ?? 100,
      stars: stars ?? 0,
      unlocked: unlocked ?? true,
      badge: badge || null,
      description: description || null,
      content: mergedContent,
    };

    const { data, error } = await supabase
      .from("lessons")
      .insert(lessonData)
      .select()
      .single();

    if (error) {
      console.error("Create lesson error:", error);

      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Tạo bài học thành công",
      data: formatLesson(data),
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      error: "Không thể tạo bài học",
    });
  }
};

// ==========================================
// PATCH /api/lessons/:id
// Cập nhật bài học
// ==========================================

exports.updateLesson = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      subjectId,
      grade,
      section,
      rewardXP,
      stars,
      unlocked,
      badge,
      description,
      content,
    } = req.body;

    // Chỉ cập nhật những field được gửi lên
    const updateData = {};

    if (title !== undefined) {
      updateData.title = title.trim();
    }

    if (subjectId !== undefined || grade !== undefined) {
      let targetGrade = grade !== undefined ? String(grade).trim() : null;
      let targetSubjectId =
        subjectId !== undefined ? normalizeSubjectId(subjectId) : null;

      if (!targetGrade || !targetSubjectId) {
        const { data: existing, error: existingError } = await supabase
          .from("lessons")
          .select("grade, subject_id")
          .eq("id", id)
          .single();

        if (existingError || !existing) {
          return res.status(404).json({
            success: false,
            error: "Không tìm thấy bài học",
          });
        }

        targetGrade = targetGrade || existing.grade;
        targetSubjectId = targetSubjectId || existing.subject_id;
      }

      if (!isValidGrade(targetGrade)) {
        return res.status(400).json({
          success: false,
          error: "Khối lớp phải từ Lớp 1 đến Lớp 5",
        });
      }

      if (!isValidSubjectForGrade(targetGrade, targetSubjectId)) {
        return res.status(400).json({
          success: false,
          error: `Môn học '${targetSubjectId}' không thuộc ${targetGrade}`,
        });
      }

      if (subjectId !== undefined) {
        updateData.subject_id = targetSubjectId;
      }
      if (grade !== undefined) {
        updateData.grade = targetGrade;
      }
    }

    if (rewardXP !== undefined) {
      updateData.reward_xp = rewardXP;
    }

    if (stars !== undefined) {
      updateData.stars = stars;
    }

    if (unlocked !== undefined) {
      updateData.unlocked = unlocked;
    }

    if (badge !== undefined) {
      updateData.badge = badge;
    }

    if (description !== undefined) {
      updateData.description = description;
    }
    if (content !== undefined || section !== undefined) {
      if (section !== undefined && !isValidSection(section)) {
        return res.status(400).json({
          success: false,
          error: "Mục học tập không hợp lệ",
        });
      }

      let baseContent =
        content !== undefined &&
        content !== null &&
        typeof content === "object" &&
        !Array.isArray(content)
          ? { ...content }
          : null;

      if (baseContent === null) {
        const { data: existingRow } = await supabase
          .from("lessons")
          .select("content")
          .eq("id", id)
          .single();

        baseContent =
          existingRow?.content &&
          typeof existingRow.content === "object" &&
          !Array.isArray(existingRow.content)
            ? { ...existingRow.content }
            : { intro: "", questions: [] };
      }

      if (section !== undefined) {
        baseContent.section = normalizeSectionId(section);
      } else if (!baseContent.section) {
        baseContent.section = "new_lesson";
      }

      updateData.content = baseContent;
    }

    // Không có dữ liệu để update
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        error: "Không có dữ liệu cần cập nhật",
      });
    }

    const { data, error } = await supabase
      .from("lessons")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Update lesson error:", error);

      return res.status(404).json({
        success: false,
        error: "Không tìm thấy bài học hoặc cập nhật thất bại",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Cập nhật bài học thành công",
      data: formatLesson(data),
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      error: "Không thể cập nhật bài học",
    });
  }
};

// ==========================================
// DELETE /api/lessons/:id
// Xóa bài học
// ==========================================

exports.deleteLesson = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("lessons")
      .delete()
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Delete lesson error:", error);

      return res.status(404).json({
        success: false,
        error: "Không tìm thấy bài học",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Xóa bài học thành công",
      data: formatLesson(data),
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      error: "Không thể xóa bài học",
    });
  }
};

// ==========================================
// POST /api/admin/lessons/:id/duplicate
// Nhân bản bài học
// ==========================================

exports.duplicateLesson = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: original, error: fetchError } = await supabase
      .from("lessons")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError || !original) {
      return res.status(404).json({
        success: false,
        error: "Không tìm thấy bài học gốc để nhân bản",
      });
    }

    const { data: created, error: insertError } = await supabase
      .from("lessons")
      .insert({
        title: `${original.title} (Bản sao)`,
        subject_id: original.subject_id,
        grade: original.grade,
        reward_xp: original.reward_xp,
        stars: 0,
        unlocked: false,
        badge: original.badge,
        description: original.description,
        content: original.content,
      })
      .select()
      .single();

    if (insertError) {
      return res.status(500).json({
        success: false,
        error: insertError.message,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Nhân bản bài học thành công",
      data: formatLesson(created),
    });
  } catch (error) {
    console.error("Duplicate lesson error:", error);
    return res.status(500).json({
      success: false,
      error: "Không thể nhân bản bài học",
    });
  }
};
