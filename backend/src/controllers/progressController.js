const supabase = require('../config/supabase');
const {
  DAILY_GOAL_DEFAULT,
  XP_FIRST_COMPLETION_RATE,
  XP_REPEAT_COMPLETION_RATE,
  computeAttemptXP,
  computeLevelFromXP,
  computeStars,
  computeStreakDays,
  getVietnamTodayKey,
  toVietnamDateKey,
} = require('../constants/gamification');
const { gradeLessonAnswers } = require('../utils/questionGrading');
const {
  checkAndUnlockAchievements,
  getUserAchievements,
} = require('../services/achievementService');

const isMissingRpcError = (error) =>
  Boolean(
    error &&
      (error.code === '42883' ||
        error.code === 'PGRST202' ||
        String(error.message || '').includes('save_lesson_progress_atomic')),
  );

// ======================================================
// LẤY TIẾN ĐỘ CỦA NGƯỜI DÙNG HIỆN TẠI (điểm cao nhất & tổng XP)
// ======================================================
exports.getMyProgress = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data, error } = await supabase
      .from('user_progress')
      .select(`
        id,
        lesson_id,
        score,
        total_questions,
        correct_answers,
        xp_earned,
        stars,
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
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Get progress error:', error);
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }

    const formattedData = (data || []).map((item) => ({
      id: item.id,
      lessonId: item.lesson_id,
      score: Number(item.score) || 0,
      totalQuestions: item.total_questions ?? 0,
      correctAnswers: item.correct_answers ?? 0,
      xpEarned: item.xp_earned ?? 0,
      stars: item.stars ?? 0,
      completed: item.completed === true,
      completedAt: item.completed_at,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
      lesson: item.lessons
        ? {
            id: item.lessons.id,
            title: item.lessons.title,
            subjectId: item.lessons.subject_id,
            grade: item.lessons.grade,
            rewardXP: item.lessons.reward_xp ?? 0,
            badge: item.lessons.badge,
            description: item.lessons.description,
          }
        : null,
    }));

    return res.status(200).json({
      success: true,
      data: formattedData,
    });
  } catch (error) {
    console.error('Get progress server error:', error);
    return res.status(500).json({
      success: false,
      error: 'Lỗi server',
    });
  }
};

// ======================================================
// LƯU / CẬP NHẬT TIẾN ĐỘ (atomic RPC + clientAttemptId idempotency)
// ======================================================
exports.saveProgress = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      lessonId,
      score,
      totalQuestions,
      correctAnswers,
      completed,
      answers,
      clientAttemptId,
    } = req.body || {};

    if (!lessonId) {
      return res.status(400).json({
        success: false,
        error: 'Thiếu lessonId',
      });
    }

    let cleanClientAttemptId = null;
    if (clientAttemptId !== undefined && clientAttemptId !== null) {
      if (typeof clientAttemptId !== 'string') {
        return res.status(400).json({
          success: false,
          error: 'clientAttemptId phải là chuỗi',
        });
      }
      const trimmed = clientAttemptId.trim();
      if (!trimmed || trimmed.length > 64) {
        return res.status(400).json({
          success: false,
          error: 'clientAttemptId không hợp lệ (tối đa 64 ký tự)',
        });
      }
      cleanClientAttemptId = trimmed;
    }

    const hasAnswers = Array.isArray(answers) && answers.length > 0;

    if (!hasAnswers) {
      if (
        typeof score !== 'number' ||
        typeof totalQuestions !== 'number' ||
        typeof correctAnswers !== 'number'
      ) {
        return res.status(400).json({
          success: false,
          error: 'Dữ liệu tiến độ không hợp lệ',
        });
      }

      if (totalQuestions < 0 || correctAnswers < 0 || score < 0) {
        return res.status(400).json({
          success: false,
          error: 'Dữ liệu điểm số không hợp lệ',
        });
      }

      if (correctAnswers > totalQuestions) {
        return res.status(400).json({
          success: false,
          error: 'Số câu đúng không thể lớn hơn tổng số câu',
        });
      }
    }

    const { data: lessonRow, error: lessonErr } = await supabase
      .from('lessons')
      .select('id, reward_xp, content')
      .eq('id', lessonId)
      .single();

    if (lessonErr || !lessonRow) {
      return res.status(404).json({
        success: false,
        error: 'Không tìm thấy bài học',
      });
    }

    let finalTotalQuestions = Number(totalQuestions) || 0;
    let finalCorrectAnswers = Number(correctAnswers) || 0;
    let pointsScore = Number(score) || 0;
    let gradedAnswers = [];

    if (hasAnswers) {
      const lessonQuestions = Array.isArray(lessonRow.content?.questions)
        ? lessonRow.content.questions
        : [];
      const graded = gradeLessonAnswers(lessonQuestions, answers);
      if (graded.error) {
        return res.status(400).json({
          success: false,
          error: graded.error,
        });
      }
      finalTotalQuestions = graded.totalQuestions;
      finalCorrectAnswers = graded.correctAnswers;
      pointsScore = graded.pointsScore;
      gradedAnswers = graded.gradedAnswers;
    }

    const isCompleted = completed === true;
    const attemptStars = computeStars(
      pointsScore,
      finalTotalQuestions,
      isCompleted,
    );

    // Ưu tiên gọi Postgres RPC nguyên tử (004_attempt_idempotency_and_rpc.sql)
    const { data: rpcRows, error: rpcErr } = await supabase.rpc(
      'save_lesson_progress_atomic',
      {
        p_user_id: userId,
        p_lesson_id: lessonId,
        p_client_attempt_id: cleanClientAttemptId,
        p_points_score: pointsScore,
        p_total_questions: finalTotalQuestions,
        p_correct_answers: finalCorrectAnswers,
        p_reward_xp: lessonRow.reward_xp ?? 0,
        p_completed: isCompleted,
        p_stars: attemptStars,
        p_answers: gradedAnswers,
        p_first_rate: XP_FIRST_COMPLETION_RATE,
        p_repeat_rate: XP_REPEAT_COMPLETION_RATE,
      },
    );

    if (!rpcErr && Array.isArray(rpcRows) && rpcRows.length > 0) {
      const row = rpcRows[0];
      const newAchievements = row.is_duplicate
        ? []
        : await checkAndUnlockAchievements(userId);

      return res.status(200).json({
        success: true,
        message: row.is_duplicate
          ? 'Đã ghi nhận kết quả trước đó (bỏ qua gửi trùng)'
          : 'Lưu tiến độ thành công',
        data: {
          id: row.progress_id,
          lessonId,
          score: Number(row.score) || 0,
          totalQuestions: row.total_questions ?? 0,
          correctAnswers: row.correct_answers ?? 0,
          xpEarned: row.xp_earned ?? 0,
          stars: row.stars ?? 0,
          completed: row.completed === true,
          completedAt: row.completed_at,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
          attemptId: row.attempt_id,
          attemptStars: row.attempt_stars ?? 0,
          attemptXpEarned: row.attempt_xp_earned ?? 0,
          xpGained: row.attempt_xp_earned ?? 0,
          isFirstCompletion: row.is_first_completion === true,
          isFirstAttempt: row.is_first_completion === true,
          duplicate: row.is_duplicate === true,
          newAchievements,
        },
      });
    }

    if (rpcErr && !isMissingRpcError(rpcErr)) {
      console.error('Save progress RPC error:', rpcErr);
      return res.status(500).json({
        success: false,
        error: rpcErr.message,
      });
    }

    // Fallback khi 004_attempt_idempotency_and_rpc.sql chưa được chạy trên Supabase
    if (rpcErr && isMissingRpcError(rpcErr)) {
      console.warn('RPC save_lesson_progress_atomic chưa có — chạy fallback JS (hãy chạy 004_attempt_idempotency_and_rpc.sql).');
    }

    const now = new Date().toISOString();
    const roundedFallbackScore = Math.round(pointsScore);

    // Fallback dedup ngắn hạn
    const dedupWindowIso = new Date(Date.now() - 5000).toISOString();
    const { data: recentDup } = await supabase
      .from('lesson_attempts')
      .select('id, score, total, xp_earned, stars, created_at')
      .eq('user_id', userId)
      .eq('lesson_id', lessonId)
      .eq('score', Math.max(0, roundedFallbackScore))
      .eq('total', Math.max(0, finalTotalQuestions))
      .gte('created_at', dedupWindowIso)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (recentDup) {
      const { data: currentProg } = await supabase
        .from('user_progress')
        .select('id, lesson_id, score, total_questions, correct_answers, xp_earned, stars, completed, completed_at, created_at, updated_at')
        .eq('user_id', userId)
        .eq('lesson_id', lessonId)
        .maybeSingle();

      if (currentProg) {
        return res.status(200).json({
          success: true,
          message: 'Đã ghi nhận kết quả trước đó (bỏ qua gửi trùng)',
          data: {
            id: currentProg.id,
            lessonId: currentProg.lesson_id,
            score: Number(currentProg.score) || 0,
            totalQuestions: currentProg.total_questions ?? 0,
            correctAnswers: currentProg.correct_answers ?? 0,
            xpEarned: currentProg.xp_earned ?? 0,
            stars: currentProg.stars ?? 0,
            completed: currentProg.completed === true,
            completedAt: currentProg.completed_at,
            createdAt: currentProg.created_at,
            updatedAt: currentProg.updated_at,
            attemptId: recentDup.id,
            attemptStars: recentDup.stars ?? 0,
            attemptXpEarned: recentDup.xp_earned ?? 0,
            xpGained: recentDup.xp_earned ?? 0,
            isFirstCompletion: false,
            isFirstAttempt: false,
            duplicate: true,
            newAchievements: [],
          },
        });
      }
    }

    const { data: existingProgress, error: existingErr } = await supabase
      .from('user_progress')
      .select('id, score, total_questions, correct_answers, xp_earned, stars, completed, completed_at')
      .eq('user_id', userId)
      .eq('lesson_id', lessonId)
      .maybeSingle();

    if (existingErr) {
      return res.status(500).json({ success: false, error: existingErr.message });
    }

    const alreadyCompleted = existingProgress?.completed === true;
    const isFirstCompletion = isCompleted && !alreadyCompleted;

    const attemptXpEarned = computeAttemptXP({
      rewardXP: lessonRow.reward_xp ?? 0,
      pointsScore,
      totalQuestions: finalTotalQuestions,
      completed: isCompleted,
      isFirstCompletion,
    });

    const { data: attemptData, error: attemptErr } = await supabase
      .from('lesson_attempts')
      .insert({
        user_id: userId,
        lesson_id: lessonId,
        score: Math.max(0, roundedFallbackScore),
        total: Math.max(0, finalTotalQuestions),
        xp_earned: attemptXpEarned,
        stars: attemptStars,
        answers: gradedAnswers,
        created_at: now,
      })
      .select('id')
      .single();

    if (attemptErr) {
      return res.status(500).json({ success: false, error: attemptErr.message });
    }
    const attemptId = attemptData?.id || null;

    const { data, error } = await supabase
      .from('user_progress')
      .upsert(
        {
          user_id: userId,
          lesson_id: lessonId,
          score: Math.max(Number(existingProgress?.score) || 0, roundedFallbackScore),
          total_questions: finalTotalQuestions || existingProgress?.total_questions || 0,
          correct_answers: Math.max(existingProgress?.correct_answers ?? 0, finalCorrectAnswers),
          xp_earned: (existingProgress?.xp_earned ?? 0) + attemptXpEarned,
          stars: Math.max(existingProgress?.stars ?? 0, attemptStars),
          completed: alreadyCompleted || isCompleted,
          completed_at: existingProgress?.completed_at || (isCompleted ? now : null),
          updated_at: now,
        },
        { onConflict: 'user_id,lesson_id' },
      )
      .select('id, lesson_id, score, total_questions, correct_answers, xp_earned, stars, completed, completed_at, created_at, updated_at')
      .single();

    if (error) {
      if (attemptId) {
        await supabase.from('lesson_attempts').delete().eq('id', attemptId);
      }
      return res.status(500).json({ success: false, error: error.message });
    }

    const newAchievements = await checkAndUnlockAchievements(userId);

    return res.status(200).json({
      success: true,
      message: 'Lưu tiến độ thành công',
      data: {
        id: data.id,
        lessonId: data.lesson_id,
        score: Number(data.score) || 0,
        totalQuestions: data.total_questions ?? 0,
        correctAnswers: data.correct_answers ?? 0,
        xpEarned: data.xp_earned ?? 0,
        stars: data.stars ?? 0,
        completed: data.completed === true,
        completedAt: data.completed_at,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
        attemptId,
        attemptStars,
        attemptXpEarned,
        xpGained: attemptXpEarned,
        isFirstCompletion,
        isFirstAttempt: isFirstCompletion,
        duplicate: false,
        newAchievements,
      },
    });
  } catch (error) {
    console.error('Save progress server error:', error);
    return res.status(500).json({
      success: false,
      error: 'Lỗi server',
    });
  }
};

// ======================================================
// LẤY LỊCH SỬ CÁC LẦN LÀM BÀI (lesson_attempts)
// ======================================================
exports.getMyAttempts = async (req, res) => {
  try {
    const userId = req.user.id;
    const { lessonId, limit } = req.query;

    let query = supabase
      .from('lesson_attempts')
      .select(`
        id,
        lesson_id,
        score,
        total,
        xp_earned,
        stars,
        answers,
        created_at,
        lessons (
          id,
          title,
          subject_id,
          grade,
          reward_xp,
          badge
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (lessonId) {
      query = query.eq('lesson_id', String(lessonId));
    }

    const maxRows = Math.min(100, Math.max(1, Number(limit) || 50));
    query = query.limit(maxRows);

    const { data, error } = await query;

    if (error) {
      console.error('Get attempts error:', error);
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }

    const formatted = (data || []).map((row) => ({
      id: row.id,
      lessonId: row.lesson_id,
      score: Number(row.score) || 0,
      total: row.total ?? 0,
      xpEarned: row.xp_earned ?? 0,
      stars: row.stars ?? 0,
      answers: Array.isArray(row.answers) ? row.answers : [],
      createdAt: row.created_at,
      lesson: row.lessons
        ? {
            id: row.lessons.id,
            title: row.lessons.title,
            subjectId: row.lessons.subject_id,
            grade: row.lessons.grade,
            rewardXP: row.lessons.reward_xp ?? 0,
            badge: row.lessons.badge,
          }
        : null,
    }));

    return res.status(200).json({
      success: true,
      data: formatted,
    });
  } catch (error) {
    console.error('Get attempts server error:', error);
    return res.status(500).json({
      success: false,
      error: 'Lỗi server',
    });
  }
};

// ======================================================
// GAMIFICATION SUMMARY (Streak UTC+7, Level, Mục tiêu hằng ngày theo lesson_id khác nhau)
// ======================================================
exports.getProgressSummary = async (req, res) => {
  try {
    const userId = req.user.id;

    const [{ data: progressRows, error: progErr }, { data: attemptRows, error: attErr }] =
      await Promise.all([
        supabase
          .from('user_progress')
          .select('xp_earned, correct_answers, completed')
          .eq('user_id', userId),
        supabase
          .from('lesson_attempts')
          .select('lesson_id, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: false }),
      ]);

    if (progErr || attErr) {
      return res.status(500).json({
        success: false,
        error: (progErr || attErr).message,
      });
    }

    const totalXP = (progressRows || []).reduce(
      (sum, row) => sum + (row.xp_earned || 0),
      0,
    );
    const completedLessons = (progressRows || []).filter(
      (row) => row.completed === true,
    ).length;
    const totalCorrect = (progressRows || []).reduce(
      (sum, row) => sum + (row.correct_answers || 0),
      0,
    );

    const todayKey = getVietnamTodayKey();
    const dateKeySet = new Set();
    const todayDistinctLessons = new Set();

    for (const att of attemptRows || []) {
      const key = toVietnamDateKey(att.created_at);
      if (!key) continue;
      dateKeySet.add(key);
      if (key === todayKey && att.lesson_id) {
        todayDistinctLessons.add(att.lesson_id);
      }
    }

    const dailyCompleted = todayDistinctLessons.size;
    const { streakDays, studiedToday } = computeStreakDays(dateKeySet, todayKey);
    const levelInfo = computeLevelFromXP(totalXP);

    const dailyTarget = DAILY_GOAL_DEFAULT;
    const dailyPercent = Math.min(
      100,
      Math.round((dailyCompleted / dailyTarget) * 100),
    );

    return res.status(200).json({
      success: true,
      data: {
        totalXP,
        completedLessons,
        totalCorrect,
        streakDays,
        studiedToday,
        todayDateVN: todayKey,
        dailyGoal: {
          target: dailyTarget,
          completed: dailyCompleted,
          percent: dailyPercent,
          reached: dailyCompleted >= dailyTarget,
        },
        level: levelInfo,
      },
    });
  } catch (error) {
    console.error('Get progress summary error:', error);
    return res.status(500).json({
      success: false,
      error: 'Lỗi server',
    });
  }
};

// ======================================================
// DANH SÁCH HUY HIỆU (ACHIEVEMENTS) CỦA NGƯỜI DÙNG
// ======================================================
exports.getMyAchievements = async (req, res) => {
  try {
    const achievements = await getUserAchievements(req.user.id);
    return res.status(200).json({
      success: true,
      data: achievements,
    });
  } catch (error) {
    console.error('Get my achievements error:', error);
    return res.status(500).json({
      success: false,
      error: 'Không thể tải danh sách huy hiệu',
    });
  }
};
