const supabase = require('../config/supabase');

// ======================================================
// LẤY TIẾN ĐỘ CỦA NGƯỜI DÙNG HIỆN TẠI
// ======================================================
exports.getMyProgress = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      data,
      error,
    } = await supabase
      .from('user_progress')
      .select(`
        id,
        lesson_id,
        score,
        total_questions,
        correct_answers,
        xp_earned,
        completed,
        completed_at,
        created_at,
        updated_at,

        lessons (
          id,
          title,
          subject_id,
          grade,
          reward_xp,
          badge,
          description
        )
      `)
      .eq('user_id', userId)
      .order('updated_at', {
        ascending: false,
      });

    if (error) {
      console.error(
        'Get progress error:',
        error
      );

      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }

    /*
     * ==================================================
     * FORMAT DATA FOR FRONTEND
     *
     * Supabase:
     * snake_case
     *
     * Frontend:
     * camelCase
     * ==================================================
     */

    const formattedData = (data || []).map(
      item => ({
        // ==========================
        // PROGRESS INFO
        // ==========================

        id: item.id,

        lessonId:
          item.lesson_id,

        score:
          item.score,

        totalQuestions:
          item.total_questions ?? 0,

        correctAnswers:
          item.correct_answers ?? 0,

        xpEarned:
          item.xp_earned ?? 0,

        completed:
          item.completed === true,

        completedAt:
          item.completed_at,

        createdAt:
          item.created_at,

        updatedAt:
          item.updated_at,

        // ==========================
        // LESSON INFO
        // ==========================

        lesson: item.lessons
          ? {
              id:
                item.lessons.id,

              title:
                item.lessons.title,

              subjectId:
                item.lessons.subject_id,

              grade:
                item.lessons.grade,

              rewardXP:
                item.lessons.reward_xp ?? 0,

              badge:
                item.lessons.badge,

              description:
                item.lessons.description,
            }
          : null,
      })
    );

    return res.status(200).json({
      success: true,
      data: formattedData,
    });

  } catch (error) {
    console.error(
      'Get progress server error:',
      error
    );

    return res.status(500).json({
      success: false,
      error: 'Lỗi server',
    });
  }
};


// ======================================================
// LƯU / CẬP NHẬT TIẾN ĐỘ
// ======================================================
exports.saveProgress = async (req, res) => {
  try {
    const userId = req.user.id;

    /*
     * Frontend gửi camelCase
     */
    const {
      lessonId,
      score,
      totalQuestions,
      correctAnswers,
      xpEarned,
      completed,
    } = req.body;

    // ==================================================
    // VALIDATE LESSON
    // ==================================================

    if (!lessonId) {
      return res.status(400).json({
        success: false,
        error: 'Thiếu lessonId',
      });
    }

    // ==================================================
    // VALIDATE DATA
    // ==================================================

    if (
      typeof score !== 'number' ||
      typeof totalQuestions !== 'number' ||
      typeof correctAnswers !== 'number' ||
      typeof xpEarned !== 'number'
    ) {
      return res.status(400).json({
        success: false,
        error:
          'Dữ liệu tiến độ không hợp lệ',
      });
    }

    // ==================================================
    // VALIDATE QUESTION DATA
    // ==================================================

    if (totalQuestions < 0) {
      return res.status(400).json({
        success: false,
        error:
          'totalQuestions không hợp lệ',
      });
    }

    if (correctAnswers < 0) {
      return res.status(400).json({
        success: false,
        error:
          'correctAnswers không hợp lệ',
      });
    }

    if (
      correctAnswers >
      totalQuestions
    ) {
      return res.status(400).json({
        success: false,
        error:
          'Số câu đúng không thể lớn hơn tổng số câu',
      });
    }

    if (score < 0) {
      return res.status(400).json({
        success: false,
        error:
          'score không hợp lệ',
      });
    }

    if (xpEarned < 0) {
      return res.status(400).json({
        success: false,
        error:
          'xpEarned không hợp lệ',
      });
    }

    // ==================================================
    // NORMALIZE COMPLETED
    // ==================================================

    const isCompleted =
      completed === true;

    const now =
      new Date().toISOString();

    // ==================================================
    // PREPARE DATABASE DATA
    //
    // Database vẫn dùng snake_case
    // ==================================================

    const progressData = {
      user_id: userId,

      lesson_id: lessonId,

      score,

      total_questions:
        totalQuestions,

      correct_answers:
        correctAnswers,

      xp_earned:
        xpEarned,

      completed:
        isCompleted,

      completed_at:
        isCompleted
          ? now
          : null,

      updated_at:
        now,
    };

    // ==================================================
    // UPSERT
    // ==================================================

    const {
      data,
      error,
    } = await supabase
      .from('user_progress')
      .upsert(
        progressData,
        {
          onConflict:
            'user_id,lesson_id',
        }
      )
      .select(`
        id,
        lesson_id,
        score,
        total_questions,
        correct_answers,
        xp_earned,
        completed,
        completed_at,
        created_at,
        updated_at
      `)
      .single();

    if (error) {
      console.error(
        'Save progress error:',
        error
      );

      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }

    // ==================================================
    // FORMAT RESPONSE
    //
    // Backend response cũng camelCase
    // để frontend dùng trực tiếp.
    // ==================================================

    const formattedData = {
      id:
        data.id,

      lessonId:
        data.lesson_id,

      score:
        data.score,

      totalQuestions:
        data.total_questions ?? 0,

      correctAnswers:
        data.correct_answers ?? 0,

      xpEarned:
        data.xp_earned ?? 0,

      completed:
        data.completed === true,

      completedAt:
        data.completed_at,

      createdAt:
        data.created_at,

      updatedAt:
        data.updated_at,
    };

    return res.status(200).json({
      success: true,

      message:
        'Lưu tiến độ thành công',

      data:
        formattedData,
    });

  } catch (error) {
    console.error(
      'Save progress server error:',
      error
    );

    return res.status(500).json({
      success: false,
      error: 'Lỗi server',
    });
  }
};

