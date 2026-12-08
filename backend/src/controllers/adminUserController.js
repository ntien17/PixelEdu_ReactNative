const supabase = require("../config/supabase");

const PAGE_SIZE = 20;

function formatUser(user, role) {
  const bannedUntil = user.banned_until;

  const isLocked = Boolean(
    bannedUntil && new Date(bannedUntil).getTime() > Date.now(),
  );

  return {
    id: user.id,
    email: user.email || "",
    role: role || "user",

    createdAt: user.created_at,
    lastSignInAt: user.last_sign_in_at || null,
    emailConfirmed: Boolean(user.email_confirmed_at),

    isLocked,
    bannedUntil: bannedUntil || null,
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

////

const { createClient } = require("@supabase/supabase-js");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USER_BAN_DURATION = "876000h";

function validEmail(email) {
  return (
    typeof email === "string" &&
    email.length <= 254 &&
    EMAIL_PATTERN.test(email)
  );
}

function validPassword(password) {
  return (
    typeof password === "string" &&
    password.length >= 6 &&
    password.length <= 20
  );
}

function getBearerToken(req) {
  const match = req.headers.authorization?.match(/^Bearer\s+(.+)$/i);
  return match?.[1] || null;
}

function createIsolatedAuthClient() {
  const key =
    process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!process.env.SUPABASE_URL || !key) {
    throw new Error("Thiếu cấu hình Supabase Auth");
  }

  return createClient(process.env.SUPABASE_URL, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

async function getAuthenticatedAdmin(req) {
  const token = getBearerToken(req);

  if (!token) {
    const error = new Error("Thiếu access token");
    error.status = 401;
    throw error;
  }

  const authClient = createIsolatedAuthClient();
  const { data, error } = await authClient.auth.getUser(token);

  if (error || !data?.user) {
    const err = new Error("Phiên đăng nhập không hợp lệ");
    err.status = 401;
    throw err;
  }

  const { data: roleRow, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (roleError) throw roleError;

  if (roleRow?.role !== "admin") {
    const err = new Error("Không có quyền Admin");
    err.status = 403;
    throw err;
  }

  return data.user;
}

async function verifyAdminPassword(req, password) {
  const admin = await getAuthenticatedAdmin(req);

  if (!admin.email || typeof password !== "string" || !password) {
    return false;
  }

  const authClient = createIsolatedAuthClient();

  const { data, error } = await authClient.auth.signInWithPassword({
    email: admin.email,
    password,
  });

  return !error && data?.user?.id === admin.id;
}

async function getTargetUser(id) {
  const { data, error } = await supabase.auth.admin.getUserById(id);

  if (error || !data?.user) return null;

  return data.user;
}

async function isAdminUser(id) {
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", id)
    .maybeSingle();

  if (error) throw error;

  return data?.role === "admin";
}

function sendAdminError(res, error) {
  console.error("ADMIN USER ERROR:", error.message);

  return res.status(error.status || 500).json({
    success: false,
    message: error.status
      ? error.message
      : "Không thể thực hiện thao tác quản lý người dùng",
  });
}

///

exports.createUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!validEmail(email) || !validPassword(password)) {
      return res.status(400).json({
        success: false,
        message: "Email không hợp lệ hoặc mật khẩu phải có 12–128 ký tự",
      });
    }

    // Tạo tài khoản và xác thực email ngay
    const { data, error } = await supabase.auth.admin.createUser({
      email: email.trim().toLowerCase(),
      password,
      email_confirm: true,
    });

    if (error || !data?.user) {
      return res.status(400).json({
        success: false,
        message:
          "Không thể tạo tài khoản học sinh. Hãy kiểm tra email và mật khẩu.",
      });
    }

    const userId = data.user.id;

    // Phân quyền tài khoản học sinh
    const { error: roleError } = await supabase.from("user_roles").insert({
      user_id: userId,
      role: "user",
    });

    if (roleError) {
      // Xóa tài khoản vừa tạo nếu không lưu được vai trò
      const { error: rollbackError } =
        await supabase.auth.admin.deleteUser(userId);

      if (rollbackError) {
        console.error("ROLLBACK USER FAILED:", userId, rollbackError.message);
      }

      throw roleError;
    }

    return res.status(201).json({
      success: true,
      message: "Đã tạo và xác thực tài khoản học sinh thành công",
      data: {
        id: userId,
        email: data.user.email,
        role: "user",
        emailConfirmed: Boolean(data.user.email_confirmed_at),
      },
    });
  } catch (error) {
    return sendAdminError(res, error);
  }
};

//

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { email } = req.body;

    if (!validEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Email không hợp lệ",
      });
    }

    const target = await getTargetUser(id);

    if (!target) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người dùng",
      });
    }

    // Không chỉnh sửa tài khoản Admin bằng form sinh viên.
    if (await isAdminUser(id)) {
      return res.status(403).json({
        success: false,
        message: "Không thể sửa tài khoản Admin tại đây",
      });
    }

    const { data, error } = await supabase.auth.admin.updateUserById(id, {
      email: email.trim().toLowerCase(),
      email_confirm: false,
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: "Không thể cập nhật email người dùng",
      });
    }

    return res.json({
      success: true,
      message: "Cập nhật người dùng thành công",
      data: {
        id: data.user.id,
        email: data.user.email,
      },
    });
  } catch (error) {
    return sendAdminError(res, error);
  }
};

exports.resetUserPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { password, mode } = req.body || {};

    const target = await getTargetUser(id);
    if (!target) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người dùng",
      });
    }

    if (await isAdminUser(id)) {
      return res.status(403).json({
        success: false,
        message: "Không thể đổi mật khẩu tài khoản Admin tại đây",
      });
    }

    let nextPassword = "";
    if (mode === "random") {
      const num = Math.floor(100000 + Math.random() * 900000);
      nextPassword = `Pixel@${num}`;
    } else {
      if (
        typeof password !== "string" ||
        password.length < 6 ||
        password.length > 128
      ) {
        return res.status(400).json({
          success: false,
          message: "Mật khẩu mới phải có từ 6 đến 128 ký tự",
        });
      }
      nextPassword = password;
    }

    const { data, error } = await supabase.auth.admin.updateUserById(id, {
      password: nextPassword,
    });

    if (error || !data?.user) {
      return res.status(400).json({
        success: false,
        message: error?.message || "Không thể cập nhật mật khẩu người dùng",
      });
    }

    return res.json({
      success: true,
      message:
        mode === "random"
          ? "Đã reset mật khẩu ngẫu nhiên thành công"
          : "Đã đổi mật khẩu người dùng thành công",
      data: {
        id: data.user.id,
        email: data.user.email,
        temporaryPassword: mode === "random" ? nextPassword : null,
      },
    });
  } catch (error) {
    return sendAdminError(res, error);
  }
};

//

exports.lockUser = async (req, res) => {
  try {
    const admin = await getAuthenticatedAdmin(req);
    const { id } = req.params;

    if (id === admin.id || (await isAdminUser(id))) {
      return res.status(403).json({
        success: false,
        message: "Không được khóa tài khoản Admin",
      });
    }

    const target = await getTargetUser(id);

    if (!target) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người dùng",
      });
    }

    const { error } = await supabase.auth.admin.updateUserById(id, {
      ban_duration: USER_BAN_DURATION,
    });

    if (error) throw error;

    return res.json({
      success: true,
      message: "Đã khóa tài khoản người dùng",
    });
  } catch (error) {
    return sendAdminError(res, error);
  }
};

exports.unlockUser = async (req, res) => {
  try {
    const admin = await getAuthenticatedAdmin(req);
    const { id } = req.params;

    if (id === admin.id || (await isAdminUser(id))) {
      return res.status(403).json({
        success: false,
        message: "Không được thay đổi trạng thái tài khoản Admin",
      });
    }

    const target = await getTargetUser(id);

    if (!target) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người dùng",
      });
    }

    const { error } = await supabase.auth.admin.updateUserById(id, {
      ban_duration: "none",
    });

    if (error) throw error;

    return res.json({
      success: true,
      message: "Đã mở khóa tài khoản",
    });
  } catch (error) {
    return sendAdminError(res, error);
  }
};

//

exports.deleteUser = async (req, res) => {
  try {
    const admin = await getAuthenticatedAdmin(req);
    const { id } = req.params;
    const { adminPassword, confirmation } = req.body;

    if (confirmation !== "XOA VINH VIEN") {
      return res.status(400).json({
        success: false,
        message: "Bạn chưa xác nhận xóa vĩnh viễn",
      });
    }

    if (id === admin.id || (await isAdminUser(id))) {
      return res.status(403).json({
        success: false,
        message: "Không được xóa tài khoản Admin",
      });
    }

    const target = await getTargetUser(id);

    if (!target) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy người dùng",
      });
    }

    const verified = await verifyAdminPassword(req, adminPassword);

    if (!verified) {
      return res.status(403).json({
        success: false,
        message: "Mật khẩu Admin không chính xác",
      });
    }

    const { error } = await supabase.auth.admin.deleteUser(id);

    if (error) throw error;

    return res.json({
      success: true,
      message: "Đã xóa vĩnh viễn tài khoản người dùng",
    });
  } catch (error) {
    return sendAdminError(res, error);
  }
};
