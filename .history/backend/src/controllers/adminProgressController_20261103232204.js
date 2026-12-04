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
