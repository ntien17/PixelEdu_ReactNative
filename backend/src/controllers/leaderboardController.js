const supabase = require("../config/supabase");
const { VALID_GAME_IDS } = require("../constants/gamification");

const TOP_LIMIT = 20;
const USER_CACHE_TTL_MS = 5 * 60 * 1000; // Cache thông tin hiển thị học sinh trong 5 phút

let cachedUserMap = null;
let cachedUserMapExpiresAt = 0;

/**
 * Lấy map thông tin hiển thị của học sinh (chỉ dùng nickname/full_name, TUYỆT ĐỐI không dùng email).
 * Cache trong bộ nhớ 5 phút để tránh gọi auth.admin.listUsers mỗi request.
 */
async function getUserDisplayMap() {
  const now = Date.now();
  if (cachedUserMap && now < cachedUserMapExpiresAt) {
    return cachedUserMap;
  }

  const map = new Map();
  let page = 1;
  const perPage = 1000;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage,
    });
    if (error || !data?.users) break;

    for (const user of data.users) {
      const meta = user.user_metadata || {};
      const nickname = typeof meta.nickname === "string" ? meta.nickname.trim() : "";
      const fullName = typeof meta.full_name === "string" ? meta.full_name.trim() : "";
      const displayName = nickname || fullName || `Học sinh #${user.id.slice(0, 4).toUpperCase()}`;

      map.set(user.id, {
        displayName,
        avatar: typeof meta.avatar === "string" && meta.avatar ? meta.avatar : "🐷",
        grade: typeof meta.grade === "string" && meta.grade ? meta.grade : "Lớp 1",
      });
    }

    if (data.users.length < perPage) break;
    page += 1;
  }

  cachedUserMap = map;
  cachedUserMapExpiresAt = now + USER_CACHE_TTL_MS;
  return map;
}

function buildRankedList(scoreRows, userMap, currentUserId) {
  const sorted = [...scoreRows].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.secondaryCount - a.secondaryCount;
  });

  const ranked = sorted.map((item, idx) => {
    const profile = userMap.get(item.userId) || {
      displayName: `Học sinh #${String(item.userId).slice(0, 4).toUpperCase()}`,
      avatar: "🐷",
      grade: "Lớp 1",
    };

    return {
      rank: idx + 1,
      displayName: profile.displayName,
      avatar: profile.avatar,
      grade: profile.grade,
      score: item.score,
      secondaryCount: item.secondaryCount,
      isMe: item.userId === currentUserId,
    };
  });

  const myRank = ranked.find((entry) => entry.isMe) || null;
  return {
    top: ranked.slice(0, TOP_LIMIT),
    myRank,
    totalUsers: ranked.length,
  };
}

/**
 * GET /api/leaderboard/lessons
 * Bảng xếp hạng điểm XP Bài học (tách biệt với Trò chơi).
 */
exports.getLessonsLeaderboard = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const [{ data, error }, userMap] = await Promise.all([
      supabase.from("user_progress").select("user_id, xp_earned, completed"),
      getUserDisplayMap(),
    ]);

    if (error) {
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }

    const byUser = new Map();
    for (const row of data || []) {
      const prev = byUser.get(row.user_id) || {
        userId: row.user_id,
        score: 0,
        secondaryCount: 0,
      };
      prev.score += row.xp_earned || 0;
      if (row.completed) prev.secondaryCount += 1;
      byUser.set(row.user_id, prev);
    }

    const result = buildRankedList(Array.from(byUser.values()), userMap, currentUserId);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("getLessonsLeaderboard error:", error);
    return res.status(500).json({
      success: false,
      error: "Không thể tải bảng xếp hạng bài học",
    });
  }
};

/**
 * GET /api/leaderboard/games?gameId=...
 * Bảng xếp hạng điểm Trò chơi (tách biệt với Bài học).
 * Hỗ trợ lọc theo từng trò chơi (gameId) hoặc tổng hợp tất cả trò chơi.
 */
exports.getGamesLeaderboard = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const rawGameId = typeof req.query.gameId === "string" ? req.query.gameId.trim() : "";
    const targetGameId = rawGameId && rawGameId !== "all" ? rawGameId : "";

    if (targetGameId && !VALID_GAME_IDS.includes(targetGameId)) {
      return res.status(400).json({
        success: false,
        error: "gameId không hợp lệ",
      });
    }

    let query = supabase
      .from("game_scores")
      .select("user_id, best_score, plays_count");

    if (targetGameId) {
      query = query.eq("game_id", targetGameId);
    }

    const [{ data, error }, userMap] = await Promise.all([
      query,
      getUserDisplayMap(),
    ]);

    if (error) {
      return res.status(500).json({
        success: false,
        error: error.message,
      });
    }

    const byUser = new Map();
    for (const row of data || []) {
      const prev = byUser.get(row.user_id) || {
        userId: row.user_id,
        score: 0,
        secondaryCount: 0,
      };
      const rowBest = row.best_score || 0;
      prev.score = targetGameId
        ? Math.max(prev.score, rowBest)
        : prev.score + rowBest;
      prev.secondaryCount += row.plays_count || 0;
      byUser.set(row.user_id, prev);
    }

    const result = buildRankedList(Array.from(byUser.values()), userMap, currentUserId);

    return res.status(200).json({
      success: true,
      data: {
        ...result,
        gameId: targetGameId || null,
      },
    });
  } catch (error) {
    console.error("getGamesLeaderboard error:", error);
    return res.status(500).json({
      success: false,
      error: "Không thể tải bảng xếp hạng trò chơi",
    });
  }
};
