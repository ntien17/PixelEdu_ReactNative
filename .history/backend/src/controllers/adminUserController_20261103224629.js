const supabase = require("../config/supabase");

const PAGE_SIZE = 20;

function formatUser(user, role) {
  return {
    id: user.id,
    email: user.email || "",
    role: role || "user",
    createdAt: user.created_at,
    lastSignInAt: user.last_sign_in_at || null,
    emailConfirmed: Boolean(user.email_confirmed_at),
  };
}

exports.getUsers = async (req, res) => {
  try {
    const page = Math.max(1, Math.floor(Number(req.query.page) || 1));

    if (!Number.isSafeInteger(page) || page > 100000) {
      return res.status(400).json({
        success: false,
        message: "Trang không hợp lệ",
      });
    }

    const { data: authData, error: authError } =
      await supabase.auth.admin.listUsers({
        page,
        perPage: PAGE_SIZE,
      });

    if (authError) throw authError;

    const users = authData.users || [];
    const ids = users.map((user) => user.id);

    let roles = [];

    if (ids.length) {
      const { data, error } = await supabase
        .from("user_roles")
        .select("user_id, role")
        .in("user_id", ids);

      if (error) throw error;
      roles = data || [];
    }

    const roleMap = new Map(roles.map((item) => [item.user_id, item.role]));

    const formattedUsers = users.map((user) =>
      formatUser(user, roleMap.get(user.id)),
    );

    return res.json({
      success: true,
      data: formattedUsers,
      pagination: {
        page,
        pageSize: PAGE_SIZE,
        hasNext: users.length === PAGE_SIZE,
      },
    });
  } catch (error) {
    console.error("GET ADMIN USERS:", error);

    return res.status(500).json({
      success: false,
      message: "Không thể tải danh sách người dùng",
    });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: authData, error: authError } =
      await supabase.auth.admin.getUserById(id);

    if (authError || !authData?.user) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người dùng",
      });
    }

    const { data: roleData, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", id)
      .maybeSingle();

    if (roleError) throw roleError;

    const { data: progress, error: progressError } = await supabase
      .from("user_progress")
      .select(
        "lesson_id, completed, xp_earned, correct_answers, total_questions",
      )
      .eq("user_id", id);

    if (progressError) throw progressError;

    const rows = progress || [];

    const completedLessons = new Set(
      rows
        .filter((item) => item.completed === true)
        .map((item) => item.lesson_id),
    ).size;

    const totalXP = rows.reduce((sum, item) => sum + (item.xp_earned || 0), 0);

    const correctAnswers = rows.reduce(
      (sum, item) => sum + (item.correct_answers || 0),
      0,
    );

    const totalQuestions = rows.reduce(
      (sum, item) => sum + (item.total_questions || 0),
      0,
    );

    return res.json({
      success: true,
      data: {
        user: formatUser(authData.user, roleData?.role),
        stats: {
          completedLessons,
          totalXP,
          correctAnswers,
          totalQuestions,
          accuracy:
            totalQuestions > 0
              ? Math.round((correctAnswers / totalQuestions) * 100)
              : 0,
        },
      },
    });
  } catch (error) {
    console.error("GET ADMIN USER DETAIL:", error);

    return res.status(500).json({
      success: false,
      message: "Không thể tải thông tin người dùng",
    });
  }
};
