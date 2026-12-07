const supabase = require("../config/supabase");
const {
  GAME_SCORE_CAPS,
  VALID_GAME_IDS,
} = require("../constants/gamification");

// Tối thiểu 5 giây giữa 2 lần gửi điểm cho cùng (userId, gameId)
const GAME_SUBMIT_COOLDOWN_MS = 5000;
const lastSubmitByUserGame = new Map();

/**
 * GET /api/games/questions?grade=Lớp 1&subjectId=math&limit=50
 * Lấy ngân hàng câu hỏi mở khóa toàn bộ (không giới hạn bởi tiến độ bài học) cho phần Trò chơi.
 */
exports.getGameQuestions = async (req, res) => {
  try {
    const grade = String(req.query.grade || "Lớp 1").trim();
    const subjectId = String(req.query.subjectId || "all").trim().toLowerCase();
    const limit = Math.min(200, Math.max(1, Number(req.query.limit) || 50));

    let query = supabase
      .from("lessons")
      .select("id, grade, subject_id, content")
      .eq("grade", grade);

    if (subjectId && subjectId !== "all") {
      query = query.eq("subject_id", subjectId);
    }

    const { data, error } = await query;

    if (error) {
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }

    const pool = [];
    for (const row of data || []) {
      const questions = row.content?.questions;
      if (!Array.isArray(questions)) continue;
      for (const q of questions) {
        if (
          q &&
          typeof q.question === "string" &&
          Array.isArray(q.options) &&
          q.options.length >= 2 &&
          typeof q.answer === "string"
        ) {
          pool.push({
            id: `${row.id}-${q.id ?? pool.length + 1}`,
            question: q.question,
            options: q.options,
            answer: q.answer,
            explanation: q.explanation || `Đáp án đúng là "${q.answer}".`,
            subjectId: row.subject_id,
            grade: row.grade,
          });
        }
      }
    }

    // Fisher-Yates shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    return res.status(200).json({
      success: true,
      data: {
        totalAvailable: pool.length,
        questions: pool.slice(0, limit),
      },
    });
  } catch (error) {
    console.error("getGameQuestions error:", error);
    return res.status(500).json({
      success: false,
      error: "Không thể tải ngân hàng câu hỏi trò chơi",
    });
  }
};

/**
 * GET /api/games/my-scores
 * Lấy điểm kỷ lục trò chơi của học sinh hiện tại (tách biệt hoàn toàn với XP bài học).
 */
exports.getMyScores = async (req, res) => {
  try {
    const userId = req.user.id;
    const { data, error } = await supabase
      .from("game_scores")
      .select("id, grade, subject_id, game_id, best_score, plays_count, updated_at")
      .eq("user_id", userId);

    if (error) {
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }

    const scores = (data || []).map((row) => ({
      id: row.id,
      grade: row.grade,
      subjectId: row.subject_id,
      gameId: row.game_id,
      bestScore: row.best_score ?? 0,
      playsCount: row.plays_count ?? 1,
      updatedAt: row.updated_at,
    }));

    const totalBestScore = scores.reduce((sum, item) => sum + item.bestScore, 0);

    return res.status(200).json({
      success: true,
      data: { scores, totalBestScore },
    });
  } catch (error) {
    console.error("getMyScores error:", error);
    return res.status(500).json({
      success: false,
      error: "Không thể tải điểm trò chơi",
    });
  }
};

/**
 * POST /api/games/scores
 * Lưu hoặc cập nhật kỷ lục điểm trò chơi (kiểm tra gameId hợp lệ và giới hạn điểm tối đa).
 */
exports.saveGameScore = async (req, res) => {
  try {
    const userId = req.user.id;
    const { grade, subjectId, gameId, score } = req.body || {};

    if (
      typeof grade !== "string" ||
      typeof subjectId !== "string" ||
      typeof gameId !== "string" ||
      !grade.trim() ||
      !subjectId.trim() ||
      !gameId.trim() ||
      typeof score !== "number" ||
      !Number.isFinite(score) ||
      score < 0
    ) {
      return res.status(400).json({
        success: false,
        error: "Dữ liệu điểm trò chơi không hợp lệ",
      });
    }

    const cleanGrade = grade.trim();
    const cleanSubject = subjectId.trim();
    const cleanGame = gameId.trim();

    if (!VALID_GAME_IDS.includes(cleanGame)) {
      return res.status(400).json({
        success: false,
        error: `gameId '${cleanGame}' không hợp lệ`,
      });
    }

    const rateKey = `${userId}::${cleanGame}`;
    const nowMs = Date.now();
    const lastMs = lastSubmitByUserGame.get(rateKey) || 0;
    if (nowMs - lastMs < GAME_SUBMIT_COOLDOWN_MS) {
      return res.status(429).json({
        success: false,
        error: "Bạn gửi điểm quá nhanh, vui lòng đợi vài giây rồi thử lại.",
      });
    }
    lastSubmitByUserGame.set(rateKey, nowMs);

    const maxAllowedScore = GAME_SCORE_CAPS[cleanGame];
    let cleanScore = Math.round(score);

    if (cleanScore > maxAllowedScore) {
      console.warn(
        `Game score clamped: user=${userId} game=${cleanGame} rawScore=${cleanScore} cap=${maxAllowedScore}`,
      );
      cleanScore = maxAllowedScore;
    }

    const { data: existing, error: fetchError } = await supabase
      .from("game_scores")
      .select("id, best_score, plays_count")
      .eq("user_id", userId)
      .eq("grade", cleanGrade)
      .eq("subject_id", cleanSubject)
      .eq("game_id", cleanGame)
      .maybeSingle();

    if (fetchError) {
      return res.status(500).json({
        success: false,
        error: fetchError.message,
      });
    }

    const nextBest = Math.max(existing?.best_score ?? 0, cleanScore);
    const nextPlays = (existing?.plays_count ?? 0) + 1;
    const now = new Date().toISOString();

    const { data: saved, error: upsertError } = await supabase
      .from("game_scores")
      .upsert(
        {
          user_id: userId,
          grade: cleanGrade,
          subject_id: cleanSubject,
          game_id: cleanGame,
          best_score: nextBest,
          plays_count: nextPlays,
          updated_at: now,
        },
        { onConflict: "user_id,grade,subject_id,game_id" },
      )
      .select("id, grade, subject_id, game_id, best_score, plays_count, updated_at")
      .single();

    if (upsertError) {
      return res.status(500).json({
        success: false,
        error: upsertError.message,
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        id: saved.id,
        grade: saved.grade,
        subjectId: saved.subject_id,
        gameId: saved.game_id,
        bestScore: saved.best_score,
        playsCount: saved.plays_count,
        updatedAt: saved.updated_at,
      },
    });
  } catch (error) {
    console.error("saveGameScore error:", error);
    return res.status(500).json({
      success: false,
      error: "Không thể lưu điểm trò chơi",
    });
  }
};
