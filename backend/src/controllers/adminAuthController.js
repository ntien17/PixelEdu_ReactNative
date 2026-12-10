const supabaseAuth = require("../config/supabaseAuth");
const supabase = require("../config/supabase");

// POST /api/admin/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    // 1. Kiểm tra dữ liệu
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

    // 2. Đăng nhập Supabase
    const { data: authData, error: authError } =
      await supabaseAuth.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

    if (authError || !authData?.user || !authData?.session) {
      return res.status(401).json({
        success: false,
        message: "Email hoặc mật khẩu không chính xác",
      });
    }

    // 3. Kiểm tra quyền Admin
    const { data: roleData, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", authData.user.id)
      .maybeSingle();

    if (roleError) {
      console.error("ADMIN ROLE ERROR:", roleError);

      return res.status(500).json({
        success: false,
        message: "Không thể kiểm tra quyền quản trị",
      });
    }

    if (roleData?.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Tài khoản không có quyền quản trị",
      });
    }

    // 4. Đăng nhập thành công
    return res.status(200).json({
      success: true,
      message: "Đăng nhập quản trị thành công",
      data: {
        user: {
          id: authData.user.id,
          email: authData.user.email,
          role: roleData.role,
        },
        session: authData.session,
      },
    });
  } catch (error) {
    console.error("ADMIN LOGIN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Đã xảy ra lỗi khi đăng nhập Admin",
    });
  }
};

// POST /api/admin/auth/refresh
exports.refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body || {};
    if (typeof refreshToken !== "string" || !refreshToken.trim()) {
      return res.status(400).json({
        success: false,
        message: "Thiếu refresh token",
      });
    }

    const { data: authData, error: authError } =
      await supabaseAuth.auth.refreshSession({
        refresh_token: refreshToken.trim(),
      });

    if (authError || !authData?.user || !authData?.session) {
      return res.status(401).json({
        success: false,
        message: "Phiên đăng nhập quản trị đã hết hạn",
      });
    }

    const { data: roleData, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", authData.user.id)
      .maybeSingle();

    if (roleError || roleData?.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Tài khoản không có quyền quản trị",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        user: {
          id: authData.user.id,
          email: authData.user.email,
          role: roleData.role,
        },
        session: authData.session,
      },
    });
  } catch (error) {
    console.error("ADMIN REFRESH ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Đã xảy ra lỗi khi làm mới phiên Admin",
    });
  }
};
