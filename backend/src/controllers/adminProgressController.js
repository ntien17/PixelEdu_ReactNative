const supabase = require("../config/supabase");

const PAGE_SIZE = 500;
const MAX_ROWS = 10000;

async function getAllRows(table, columns) {
  const result = [];

  for (let offset = 0; offset < MAX_ROWS; offset += PAGE_SIZE) {
    const { data, error } = await supabase
      .from(table)
      .select(columns)
      .order("id", { ascending: true })
      .range(offset, offset + PAGE_SIZE - 1);

    if (error) throw error;

    result.push(...(data || []));

    if ((data || []).length < PAGE_SIZE) {
      return result;
    }
  }

  throw new Error(`Vượt giới hạn đọc dữ liệu bảng ${table}`);
}

function calculateSummary(rows) {
  const completed = rows.filter((r) => r.completed === true);

  const totalXP = rows.reduce((sum, r) => sum + Number(r.xp_earned || 0), 0);

  const correctAnswers = rows.reduce(
    (sum, r) => sum + Number(r.correct_answers || 0),
    0,
  );

  const totalQuestions = rows.reduce(
    (sum, r) => sum + Number(r.total_questions || 0),
    0,
  );

  return {
    totalProgress: rows.length,
    completedLessons: completed.length,
    usersWithProgress: new Set(rows.map((r) => r.user_id)).size,
    totalXP,
    correctAnswers,
    totalQuestions,
    accuracy:
      totalQuestions > 0
        ? Math.round((correctAnswers / totalQuestions) * 10000) / 100
        : null,
  };
}

function sendError(res, error) {
  console.error("ADMIN PROGRESS ERROR:", error);

  res.status(500).json({
    success: false,
    message: "Không thể tải dữ liệu tiến độ học tập",
  });
}

exports.getSummary = async (req, res) => {
  try {
    const [progress, lessons] = await Promise.all([
      getAllRows(
        "user_progress",
        "id,user_id,lesson_id,score,total_questions," +
          "correct_answers,xp_earned,completed," +
          "created_at,updated_at,completed_at",
      ),
      getAllRows("lessons", "id,title,subject_id,grade"),
    ]);

    const lessonMap = new Map(lessons.map((lesson) => [lesson.id, lesson]));

    const subjects = {};

    for (const lesson of lessons) {
      if (!subjects[lesson.subject_id]) {
        subjects[lesson.subject_id] = {
          subjectId: lesson.subject_id,
          totalLessons: 0,
          progressRecords: 0,
          completedRecords: 0,
          totalXP: 0,
        };
      }

      subjects[lesson.subject_id].totalLessons++;
    }

    for (const row of progress) {
      const lesson = lessonMap.get(row.lesson_id);
      if (!lesson) continue;

      const subject = subjects[lesson.subject_id];

      subject.progressRecords++;

      if (row.completed === true) {
        subject.completedRecords++;
      }

      subject.totalXP += Number(row.xp_earned || 0);
    }

    return res.json({
      success: true,
      data: {
        summary: calculateSummary(progress),
        subjects: Object.values(subjects),
      },
    });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.getProgress = async (req, res) => {
  try {
    const progress = await getAllRows(
      "user_progress",
      "id,user_id,lesson_id,score,total_questions," +
        "correct_answers,xp_earned,completed," +
        "created_at,updated_at,completed_at",
    );

    const lessons = await getAllRows("lessons", "id,title,subject_id,grade");

    const lessonMap = new Map(lessons.map((lesson) => [lesson.id, lesson]));

    const rows = progress.map((row) => ({
      ...row,
      lesson: lessonMap.get(row.lesson_id) || null,
    }));

    rows.sort(
      (a, b) =>
        new Date(b.updated_at || b.created_at || 0) -
        new Date(a.updated_at || a.created_at || 0),
    );

    return res.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.getUserProgress = async (req, res) => {
  try {
    const { userId } = req.params;

    const { data: userData, error: userError } =
      await supabase.auth.admin.getUserById(userId);

    if (userError || !userData?.user) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người dùng",
      });
    }

    const { data, error } = await supabase
      .from("user_progress")
      .select(
        "id,user_id,lesson_id,score,total_questions," +
          "correct_answers,xp_earned,completed," +
          "created_at,updated_at,completed_at",
      )
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (error) throw error;

    const rows = data || [];

    return res.json({
      success: true,
      data: {
        user: {
          id: userData.user.id,
          email: userData.user.email,
        },
        summary: calculateSummary(rows),
        progress: rows,
      },
    });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const gradeFilter = req.query.grade ? String(req.query.grade).trim() : "";
    const subjectFilter = req.query.subjectId
      ? String(req.query.subjectId).trim().toLowerCase()
      : "";

    let lessonsQuery = supabase
      .from("lessons")
      .select("id, title, grade, subject_id, unlocked, content");
    if (gradeFilter) lessonsQuery = lessonsQuery.eq("grade", gradeFilter);
    if (subjectFilter) lessonsQuery = lessonsQuery.eq("subject_id", subjectFilter);

    const [{ data: lessonsData, error: lessonsErr }, { data: progressData, error: progErr }, { data: attemptsData }] =
      await Promise.all([
        lessonsQuery,
        supabase
          .from("user_progress")
          .select("lesson_id, completed, correct_answers, total_questions"),
        supabase
          .from("lesson_attempts")
          .select("lesson_id, answers")
          .limit(2000),
      ]);

    if (lessonsErr) throw lessonsErr;
    if (progErr) throw progErr;

    const lessonMap = new Map((lessonsData || []).map((l) => [l.id, l]));

    // 1. Bài học hoàn thành thấp nhất
    const progByLesson = new Map();
    for (const row of progressData || []) {
      if (!lessonMap.has(row.lesson_id)) continue;
      const prev = progByLesson.get(row.lesson_id) || {
        attemptsCount: 0,
        completedCount: 0,
        scoreSumPercent: 0,
      };
      prev.attemptsCount += 1;
      if (row.completed) prev.completedCount += 1;
      const pct =
        row.total_questions > 0
          ? (row.correct_answers / row.total_questions) * 100
          : 0;
      prev.scoreSumPercent += pct;
      progByLesson.set(row.lesson_id, prev);
    }

    const lowestCompletionLessons = (lessonsData || [])
      .map((lesson) => {
        const stats = progByLesson.get(lesson.id) || {
          attemptsCount: 0,
          completedCount: 0,
          scoreSumPercent: 0,
        };
        const completionRate =
          stats.attemptsCount > 0
            ? Math.round((stats.completedCount / stats.attemptsCount) * 100)
            : 0;
        const avgScorePercent =
          stats.attemptsCount > 0
            ? Math.round(stats.scoreSumPercent / stats.attemptsCount)
            : 0;

        return {
          lessonId: lesson.id,
          title: lesson.title,
          grade: lesson.grade,
          subjectId: lesson.subject_id,
          attemptsCount: stats.attemptsCount,
          completedCount: stats.completedCount,
          completionRate,
          avgScorePercent,
        };
      })
      .sort((a, b) => {
        if (a.completionRate !== b.completionRate) {
          return a.completionRate - b.completionRate;
        }
        return b.attemptsCount - a.attemptsCount;
      })
      .slice(0, 20);

    // 2. Câu hỏi sai nhiều nhất
    const questionStatsMap = new Map();
    for (const att of attemptsData || []) {
      const lesson = lessonMap.get(att.lesson_id);
      if (!lesson || !Array.isArray(att.answers)) continue;

      const lessonQuestions = Array.isArray(lesson.content?.questions)
        ? lesson.content.questions
        : [];

      for (const ans of att.answers) {
        const qId = ans?.questionId;
        if (qId === undefined || qId === null) continue;
        const key = `${att.lesson_id}::${qId}`;
        if (!questionStatsMap.has(key)) {
          const matchedQ = lessonQuestions.find(
            (q) => String(q.id) === String(qId),
          );
          questionStatsMap.set(key, {
            lessonId: lesson.id,
            lessonTitle: lesson.title,
            grade: lesson.grade,
            subjectId: lesson.subject_id,
            questionId: qId,
            questionText: matchedQ?.question || `Câu hỏi #${qId}`,
            totalAnswers: 0,
            wrongCount: 0,
          });
        }
        const entry = questionStatsMap.get(key);
        entry.totalAnswers += 1;
        if (ans.isCorrect === false) {
          entry.wrongCount += 1;
        }
      }
    }

    const mostMissedQuestions = Array.from(questionStatsMap.values())
      .filter((item) => item.wrongCount > 0)
      .map((item) => ({
        ...item,
        wrongRate:
          item.totalAnswers > 0
            ? Math.round((item.wrongCount / item.totalAnswers) * 100)
            : 0,
      }))
      .sort((a, b) => {
        if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
        return b.wrongRate - a.wrongRate;
      })
      .slice(0, 20);

    return res.json({
      success: true,
      data: {
        lowestCompletionLessons,
        mostMissedQuestions,
      },
    });
  } catch (error) {
    return sendError(res, error);
  }
};
