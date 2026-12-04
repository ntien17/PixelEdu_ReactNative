const supabase = require("../config/supabase");

// ==========================================
// HÀM CHUYỂN DỮ LIỆU DB → API
// ==========================================

const formatLesson = (row) => {
  return {
    id: row.id,
    title: row.title,
    subjectId: row.subject_id,
    grade: row.grade,
    rewardXP: row.reward_xp,
    stars: row.stars,
    unlocked: row.unlocked,
    badge: row.badge,
    description: row.description,
    content: row.content || null,
    createdAt: row.created_at,
  };
};

// ==========================================
// GET /api/lessons
// Lấy tất cả bài học
// ==========================================

exports.getAllLessons = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("lessons")
      .select("*")
      .order("created_at", {
        ascending: true,
      });

    if (error) {
      console.error("Get lessons error:", error);

      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }

    const lessons = (data || []).map(formatLesson);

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
      rewardXP,
      stars,
      unlocked,
      badge,
      description,
      content,
    } = req.body;

    // Validate
    if (!title || !subjectId) {
      return res.status(400).json({
        success: false,
        error: "title và subjectId là bắt buộc",
      });
    }

    const lessonData = {
      title: title.trim(),
      subject_id: subjectId,
      grade: grade || "Lớp 1",
      reward_xp: rewardXP ?? 100,
      stars: stars ?? 0,
      unlocked: unlocked ?? true,
      badge: badge || null,
      description: description || null,
      content: content || null,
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

    if (subjectId !== undefined) {
      updateData.subject_id = subjectId;
    }

    if (grade !== undefined) {
      updateData.grade = grade;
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
    if (content !== undefined) {
      updateData.content = content;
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
