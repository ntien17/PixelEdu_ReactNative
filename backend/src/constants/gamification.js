// ============================================================================
// Hằng số & hàm tính Gamification dùng chung cho toàn bộ Backend
// ============================================================================

const XP_FIRST_COMPLETION_RATE = 1.0;
const XP_REPEAT_COMPLETION_RATE = 0.25;

// Ngưỡng % đúng để mở khóa bài học tiếp theo
const UNLOCK_PASS_PERCENT = 60;

// Mục tiêu số bài học hằng ngày (1–3 bài/ngày)
const DAILY_GOAL_DEFAULT = 2;

// Ngưỡng sao (1–3) thống nhất với GamePlayModal.tsx
const STAR_THRESHOLDS = {
  THREE: 85,
  TWO: 50,
};

// Trần điểm tối đa hợp lệ cho mỗi lượt chơi theo từng gameId
const GAME_SCORE_CAPS = {
  // Arcade hồi năng lượng (+15% táo, +10% trả lời đúng câu hỏi) nên trần 1000 bảo vệ BXH mà không chặn bé chơi giỏi
  pixel_runner: 1000,
  whack_a_mole: 1000,
  mixed_challenge: 160,
  match_words: 100,
  fill_blank: 120,
  drag_drop_cards: 150,
  quick_hands: 160,
  memory_flip: 100,
  guess_vocab: 125,
  quiz_battle: 160,
};

const VALID_GAME_IDS = Object.keys(GAME_SCORE_CAPS);

const VN_TIMEZONE_OFFSET_MS = 7 * 60 * 60 * 1000;

/**
 * Bảng Level dùng CÙNG mốc XP với PIXEL_BADGES (frontend/src/constants/badges.ts)
 * để HomeScreen và ProfileScreen hiển thị nhất quán một hệ cấp bậc:
 *   - Level 1 (0 XP)    <-> pixel_newcomer  ("Mầm Non Pixel")
 *   - Level 2 (150 XP)  <-> pixel_explorer  ("Nhà Thám Hiểm")
 *   - Level 3 (300 XP)  <-> pixel_scholar   ("Học Giả Nhí")
 *   - Level 4 (600 XP)  <-> pixel_knight    ("Hiệp Sĩ Tri Thức")
 *   - Level 5 (1000 XP) <-> pixel_master    ("Bậc Thầy Pixel")
 *   - Level 6 (2000 XP) <-> pixel_champion  ("Quán Quân Học Tập")
 *   - Level 7 (3500 XP) <-> pixel_legend    ("Huyền Thoại Pixel")
 */
const LEVEL_TIERS = [
  { level: 1, minXP: 0, title: "Mầm Non Pixel", icon: "✨" },
  { level: 2, minXP: 150, title: "Nhà Thám Hiểm", icon: "🔭" },
  { level: 3, minXP: 300, title: "Học Giả Nhí", icon: "📘" },
  { level: 4, minXP: 600, title: "Hiệp Sĩ Tri Thức", icon: "🛡️" },
  { level: 5, minXP: 1000, title: "Bậc Thầy Pixel", icon: "🧙‍♂️" },
  { level: 6, minXP: 2000, title: "Quán Quân Học Tập", icon: "🏆" },
  { level: 7, minXP: 3500, title: "Huyền Thoại Pixel", icon: "👑" },
];

/**
 * Chuyển timestamp UTC sang chuỗi ngày YYYY-MM-DD theo múi giờ Việt Nam (UTC+7).
 */
function toVietnamDateKey(dateInput) {
  const ms =
    dateInput instanceof Date
      ? dateInput.getTime()
      : Date.parse(String(dateInput || ""));
  if (Number.isNaN(ms)) return null;
  const vnDate = new Date(ms + VN_TIMEZONE_OFFSET_MS);
  const year = vnDate.getUTCFullYear();
  const month = String(vnDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(vnDate.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getVietnamTodayKey(now = new Date()) {
  return toVietnamDateKey(now);
}

function shiftDateKey(dateKey, deltaDays) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const utcMs = Date.UTC(y, m - 1, d) + deltaDays * 24 * 60 * 60 * 1000;
  const dt = new Date(utcMs);
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const day = String(dt.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Tính số sao (0..3) từ điểm đạt được (pointsScore) và tổng số câu.
 */
function computeStars(pointsScore, totalQuestions, completed = true) {
  if (!completed) return 0;
  if (!totalQuestions || totalQuestions <= 0) return 1;
  const percent = (pointsScore / totalQuestions) * 100;
  if (percent >= STAR_THRESHOLDS.THREE) return 3;
  if (percent >= STAR_THRESHOLDS.TWO) return 2;
  return 1;
}

/**
 * Tính XP nhận được cho lần làm bài hiện tại.
 * - Lần hoàn thành đầu tiên: 100% baseXP
 * - Các lần sau: 25% baseXP (tối thiểu 1 XP nếu baseXP > 0)
 */
function computeAttemptXP({
  rewardXP,
  pointsScore,
  totalQuestions,
  completed,
  isFirstCompletion,
}) {
  if (!completed || !rewardXP || rewardXP <= 0 || !totalQuestions || totalQuestions <= 0) {
    return 0;
  }
  const ratio = Math.min(1, Math.max(0, pointsScore / totalQuestions));
  const baseXP = Math.round(ratio * rewardXP);
  if (baseXP <= 0) return 0;

  if (isFirstCompletion) {
    return Math.round(baseXP * XP_FIRST_COMPLETION_RATE);
  }
  return Math.max(1, Math.round(baseXP * XP_REPEAT_COMPLETION_RATE));
}

/**
 * Tính Level từ tổng XP dựa trên LEVEL_TIERS.
 */
function computeLevelFromXP(totalXP) {
  const xp = Math.max(0, Number(totalXP) || 0);
  let current = LEVEL_TIERS[0];
  let next = LEVEL_TIERS[1] || null;

  for (let i = 0; i < LEVEL_TIERS.length; i++) {
    if (xp >= LEVEL_TIERS[i].minXP) {
      current = LEVEL_TIERS[i];
      next = LEVEL_TIERS[i + 1] || null;
    }
  }

  const nextLevelXP = next ? next.minXP : current.minXP;
  const xpToNext = next ? Math.max(0, next.minXP - xp) : 0;
  let levelProgressPercent = 100;
  if (next && next.minXP > current.minXP) {
    levelProgressPercent = Math.min(
      100,
      Math.max(
        0,
        Math.round(((xp - current.minXP) / (next.minXP - current.minXP)) * 100),
      ),
    );
  }

  return {
    level: current.level,
    levelTitle: current.title,
    levelIcon: current.icon,
    totalXP: xp,
    currentLevelXP: current.minXP,
    nextLevelXP,
    xpToNext,
    levelProgressPercent,
  };
}

/**
 * Tính chuỗi ngày học liên tiếp (streak) theo múi giờ Việt Nam (UTC+7).
 */
function computeStreakDays(dateKeySet, todayKey = getVietnamTodayKey()) {
  if (!dateKeySet || dateKeySet.size === 0) {
    return { streakDays: 0, studiedToday: false };
  }

  const studiedToday = dateKeySet.has(todayKey);
  const yesterdayKey = shiftDateKey(todayKey, -1);

  let cursor = studiedToday
    ? todayKey
    : dateKeySet.has(yesterdayKey)
      ? yesterdayKey
      : null;

  if (!cursor) {
    return { streakDays: 0, studiedToday: false };
  }

  let streakDays = 0;
  while (dateKeySet.has(cursor)) {
    streakDays += 1;
    cursor = shiftDateKey(cursor, -1);
  }

  return { streakDays, studiedToday };
}

module.exports = {
  XP_FIRST_COMPLETION_RATE,
  XP_REPEAT_COMPLETION_RATE,
  UNLOCK_PASS_PERCENT,
  DAILY_GOAL_DEFAULT,
  STAR_THRESHOLDS,
  GAME_SCORE_CAPS,
  VALID_GAME_IDS,
  LEVEL_TIERS,
  toVietnamDateKey,
  getVietnamTodayKey,
  shiftDateKey,
  computeStars,
  computeAttemptXP,
  computeLevelFromXP,
  computeStreakDays,
};
