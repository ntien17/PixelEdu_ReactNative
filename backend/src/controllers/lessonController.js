const supabase = require("../config/supabase");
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
  const contentObj =
    row.content && typeof row.content === "object" && !Array.isArray(row.content)
      ? row.content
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

// ==========================================
// GET /api/lessons
// Lấy tất cả bài học
// ==========================================

exports.getCurriculum = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("lessons")
      .select("id, grade, subject_id, unlocked");

    if (error) {
      console.error("Get curriculum error:", error);
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }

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
    console.error(error);
    return res.status(500).json({
      success: false,
      error: "Không thể lấy cấu trúc chương trình học",
    });
  }
};

exports.getAllLessons = async (req, res) => {
  try {
    const { grade, subjectId, section } = req.query;

    let query = supabase
      .from("lessons")
      .select("*")
      .order("created_at", {
        ascending: true,
      });

    if (grade) {
      query = query.eq("grade", String(grade).trim());
    }

    if (subjectId) {
      query = query.eq("subject_id", normalizeSubjectId(subjectId));
    }

    const { data, error } = await query;

    if (error) {
      console.error("Get lessons error:", error);

      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }

    let lessons = (data || []).map(formatLesson);

    lessons.sort((a, b) => {
      const orderDiff = extractLessonOrder(a.title) - extractLessonOrder(b.title);
      if (orderDiff !== 0) return orderDiff;
      return Date.parse(a.createdAt || 0) - Date.parse(b.createdAt || 0);
    });

    if (section) {
      const targetSection = normalizeSectionId(section);
      lessons = lessons.filter((item) => item.section === targetSection);
    }

    return res.status(200).json({
      success: true,
      data: lessons,
    });
  } catch (error) {
    console.error(error);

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

    return res.status(200).json({
      success: true,
      data: formatLesson(data),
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
