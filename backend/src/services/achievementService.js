const supabase = require("../config/supabase");
const {
  UNLOCK_PASS_PERCENT,
  computeStreakDays,
  toVietnamDateKey,
} = require("../constants/gamification");

function isMissingAchievementTable(error) {
  return Boolean(error && (error.code === "42P01" || error.code === "PGRST205"));
}

/**
 * Kiểm tra và trao các huy hiệu mới cho user (idempotent: không trao trùng nếu đã có).
 * @returns {Promise<Array<{id: string, code: string, title: string, description: string, icon: string, unlockedAt: string}>>}
 */
async function checkAndUnlockAchievements(userId) {
  const [
    { data: allAchievements, error: achErr },
    { data: existingUserAch, error: uaErr },
    { data: progressRows },
    { data: attemptRows },
    { data: lessonRows },
  ] = await Promise.all([
    supabase.from("achievements").select("*"),
    supabase
      .from("user_achievements")
      .select("achievement_id")
      .eq("user_id", userId),
    supabase
      .from("user_progress")
      .select("lesson_id, completed, correct_answers, total_questions")
      .eq("user_id", userId),
    supabase
      .from("lesson_attempts")
      .select("stars, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    supabase.from("lessons").select("id, grade, subject_id, unlocked"),
  ]);

  if (achErr || uaErr) {
    if (isMissingAchievementTable(achErr) || isMissingAchievementTable(uaErr)) {
      console.warn("Achievement tables missing — run 002_achievements.sql");
      return [];
    }
    console.error("Achievement fetch error:", achErr || uaErr);
    return [];
  }

  const unlockedSet = new Set(
    (existingUserAch || []).map((row) => row.achievement_id),
  );

  // Tính các metric phục vụ xét điều kiện
  const completedRows = (progressRows || []).filter((r) => r.completed === true);
  const completedCount = completedRows.length;

  // 1. Consecutive 3 stars
  let maxConsecutive3Stars = 0;
  let currentRun = 0;
  for (const att of attemptRows || []) {
    if (att.stars === 3) {
      currentRun += 1;
      if (currentRun > maxConsecutive3Stars) maxConsecutive3Stars = currentRun;
    } else {
      break; // Tính chuỗi liên tiếp gần nhất
    }
  }

  // 2. Streak days theo múi giờ Việt Nam (UTC+7)
  const dateKeys = new Set();
  for (const att of attemptRows || []) {
    const key = toVietnamDateKey(att.created_at);
    if (key) dateKeys.add(key);
  }
  const { streakDays } = computeStreakDays(dateKeys);

  // 3. Subject completed (có ít nhất 1 cặp grade+subject_id hoàn thành hết bài đang mở)
  const completedLessonIds = new Set(completedRows.map((r) => r.lesson_id));
  const lessonsBySubject = new Map();
  for (const lesson of lessonRows || []) {
    if (lesson.unlocked === false) continue;
    const key = `${lesson.grade}::${lesson.subject_id}`;
    if (!lessonsBySubject.has(key)) lessonsBySubject.set(key, []);
    lessonsBySubject.get(key).push(lesson.id);
  }

  let completedSubjectsCount = 0;
  for (const ids of lessonsBySubject.values()) {
    if (ids.length > 0 && ids.every((id) => completedLessonIds.has(id))) {
      completedSubjectsCount += 1;
    }
  }

  // Đánh giá từng huy hiệu chưa đạt
  const newlyQualified = [];
  for (const ach of allAchievements || []) {
    if (unlockedSet.has(ach.id)) continue;

    const target = Number(ach.condition_value) || 1;
    let passed = false;

    if (ach.condition_type === "completed_count") {
      passed = completedCount >= target;
    } else if (ach.condition_type === "consecutive_3_stars") {
      passed = maxConsecutive3Stars >= target;
    } else if (ach.condition_type === "streak_days") {
      passed = streakDays >= target;
    } else if (ach.condition_type === "subject_completed") {
      passed = completedSubjectsCount >= target;
    }

    if (passed) {
      newlyQualified.push(ach);
    }
  }

  if (newlyQualified.length === 0) return [];

  const now = new Date().toISOString();
  const rowsToInsert = newlyQualified.map((ach) => ({
    user_id: userId,
    achievement_id: ach.id,
    unlocked_at: now,
  }));

  // Dùng upsert với ignoreDuplicates để đảm bảo idempotent tuyệt đối
  const { error: insertErr } = await supabase
    .from("user_achievements")
    .upsert(rowsToInsert, {
      onConflict: "user_id,achievement_id",
      ignoreDuplicates: true,
    });

  if (insertErr) {
    console.error("Unlock achievements insert error:", insertErr);
    return [];
  }

  return newlyQualified.map((ach) => ({
    id: ach.id,
    code: ach.code,
    title: ach.title,
    description: ach.description,
    icon: ach.icon,
    unlockedAt: now,
  }));
}

/**
 * Lấy danh sách toàn bộ huy hiệu kèm trạng thái đã đạt / chưa đạt của user.
 */
async function getUserAchievements(userId) {
  const [{ data: allAchievements, error: achErr }, { data: userAch, error: uaErr }] =
    await Promise.all([
      supabase.from("achievements").select("*").order("created_at", { ascending: true }),
      supabase
        .from("user_achievements")
        .select("achievement_id, unlocked_at")
        .eq("user_id", userId),
    ]);

  if (achErr || uaErr) {
    if (isMissingAchievementTable(achErr) || isMissingAchievementTable(uaErr)) {
      console.warn("Achievement tables missing — run 002_achievements.sql");
      return [];
    }
    console.error("getUserAchievements error:", achErr || uaErr);
    throw achErr || uaErr;
  }

  const unlockedMap = new Map(
    (userAch || []).map((row) => [row.achievement_id, row.unlocked_at]),
  );

  return (allAchievements || []).map((ach) => {
    const unlockedAt = unlockedMap.get(ach.id) || null;
    return {
      id: ach.id,
      code: ach.code,
      title: ach.title,
      description: ach.description,
      icon: ach.icon,
      conditionType: ach.condition_type,
      conditionValue: ach.condition_value,
      unlocked: unlockedAt !== null,
      unlockedAt,
    };
  });
}

module.exports = {
  checkAndUnlockAchievements,
  getUserAchievements,
  UNLOCK_PASS_PERCENT,
};
