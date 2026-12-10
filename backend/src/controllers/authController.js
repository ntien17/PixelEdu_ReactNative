const supabase = require("../config/supabase");
const supabaseAuth = require("../config/supabaseAuth");
const { isValidGrade } = require("../constants/curriculum");

/**
 * POST /api/auth/register
 * Đăng ký tài khoản học sinh PixelEdu.
 */
exports.register = async (req, res) => {
  try {
    const { email, password, fullName } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      password.length < 6
    ) {
      return res.status(400).json({
        success: false,
        message: "Email không hợp lệ hoặc mật khẩu quá ngắn",
      });
    }

    const { data, error } = await supabaseAuth.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: typeof fullName === "string" ? fullName.trim() : "",
        },
      },
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Đăng ký thành công",
      data,
    });
  } catch (error) {
    console.error("STUDENT REGISTER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Lỗi máy chủ khi đăng ký",
    });
  }
};

/**
 * POST /api/auth/login
 * Đăng nhập học sinh bằng Supabase Auth.
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập email và mật khẩu",
      });
    }

    const { data, error } = await supabaseAuth.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (error || !data?.user || !data?.session) {
      console.warn(
        "STUDENT LOGIN FAILED:",
        error?.code,
        error?.message || "Không có session",
      );

      const isBannedError =
        error?.code === "user_banned" ||
        /banned/i.test(error?.message || "");

      if (isBannedError) {
        return res.status(403).json({
          success: false,
          code: "ACCOUNT_LOCKED",
          message: "Tài khoản đã bị khóa, vui lòng liên hệ admin để mở khóa.",
        });
      }

      return res.status(401).json({
        success: false,
        message:
          "Email hoặc mật khẩu không chính xác, hoặc tài khoản chưa được xác thực",
      });
    }

    const bannedUntil = data.user.banned_until;
    if (bannedUntil && new Date(bannedUntil).getTime() > Date.now()) {
      return res.status(403).json({
        success: false,
        code: "ACCOUNT_LOCKED",
        message: "Tài khoản đã bị khóa, vui lòng liên hệ admin để mở khóa.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Đăng nhập thành công",
      data: {
        user: {
          id: data.user.id,
          email: data.user.email,
          fullName: data.user.user_metadata?.full_name || "",
        },
        session: data.session,
      },
    });
  } catch (error) {
    console.error("STUDENT LOGIN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Lỗi máy chủ khi đăng nhập",
    });
  }
};

/**
 * POST /api/auth/refresh
 * Làm mới access token từ refresh token của học sinh.
 */
exports.refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body || {};
    if (typeof refreshToken !== "string" || !refreshToken.trim()) {
      return res.status(400).json({
        success: false,
        message: "Thiếu refresh token",
      });
    }

    const { data, error } = await supabaseAuth.auth.refreshSession({
      refresh_token: refreshToken.trim(),
    });

    if (error || !data?.user || !data?.session) {
      return res.status(401).json({
        success: false,
        message: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
      });
    }

    const { data: authUser } = await supabase.auth.admin.getUserById(
      data.user.id,
    );
    const bannedUntil = authUser?.user?.banned_until;
    if (bannedUntil && new Date(bannedUntil).getTime() > Date.now()) {
      return res.status(403).json({
        success: false,
        code: "ACCOUNT_LOCKED",
        message: "Tài khoản đã bị khóa, vui lòng liên hệ admin để mở khóa.",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        user: {
          id: data.user.id,
          email: data.user.email,
          fullName: data.user.user_metadata?.full_name || "",
        },
        session: data.session,
      },
    });
  } catch (error) {
    console.error("STUDENT REFRESH ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Lỗi máy chủ khi làm mới phiên đăng nhập",
    });
  }
};

const formatUserProfile = (user) => {
  const meta = user.user_metadata || {};
  return {
    id: user.id,
    email: user.email,
    fullName: meta.full_name || "",
    nickname: meta.nickname || meta.full_name || "",
    grade: meta.grade || "Lớp 1",
    avatar: meta.avatar || "🐷",
    createdAt: user.created_at || null,
  };
};

/**
 * GET /api/auth/profile
 * Lấy thông tin hồ sơ học sinh hiện tại.
 */
exports.getProfile = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      data: formatUserProfile(req.user),
    });
  } catch (error) {
    console.error("GET PROFILE ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Không thể lấy thông tin hồ sơ",
    });
  }
};

/**
 * PATCH /api/auth/profile
 * Cập nhật thông tin hồ sơ học sinh (fullName, nickname, grade, avatar).
 */
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { fullName, nickname, grade, avatar } = req.body || {};
    const currentMeta = req.user.user_metadata || {};
    const nextMeta = { ...currentMeta };

    if (fullName !== undefined) {
      if (typeof fullName !== "string" || !fullName.trim()) {
        return res.status(400).json({
          success: false,
          message: "Tên hiển thị không được để trống",
        });
      }
      nextMeta.full_name = fullName.trim();
    }

    if (nickname !== undefined) {
      if (typeof nickname !== "string" || !nickname.trim()) {
        return res.status(400).json({
          success: false,
          message: "Biệt danh không được để trống",
        });
      }
      nextMeta.nickname = nickname.trim();
    }

    if (grade !== undefined) {
      const normalizedGrade = String(grade).trim();
      if (!isValidGrade(normalizedGrade)) {
        return res.status(400).json({
          success: false,
          message: "Khối lớp phải từ Lớp 1 đến Lớp 5",
        });
      }
      nextMeta.grade = normalizedGrade;
    }

    if (avatar !== undefined) {
      if (typeof avatar !== "string" || !avatar.trim()) {
        return res.status(400).json({
          success: false,
          message: "Avatar không hợp lệ",
        });
      }
      nextMeta.avatar = avatar.trim();
    }

    const { data, error } = await supabase.auth.admin.updateUserById(userId, {
      user_metadata: nextMeta,
    });

    if (error || !data?.user) {
      return res.status(400).json({
        success: false,
        message: error?.message || "Không thể cập nhật hồ sơ",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Cập nhật hồ sơ thành công",
      data: formatUserProfile(data.user),
    });
  } catch (error) {
    console.error("UPDATE PROFILE ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Lỗi máy chủ khi cập nhật hồ sơ",
    });
  }
};
