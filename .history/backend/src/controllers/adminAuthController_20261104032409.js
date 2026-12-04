const supabaseAuth = require("../config/supabaseAuth");
const supabase = require("../config/supabase");

// POST /api/admin/auth/login
exports.login = async (req, res) => {
  try {
    console.log("BACKEND ADMIN LOGIN:", {
      contentType: req.headers["content-type"],
      bodyKeys: Object.keys(req.body || {}),
      emailType: typeof req.body?.email,
      passwordType: typeof req.body?.password,
      hasEmail: Boolean(req.body?.email),
      hasPassword: Boolean(req.body?.password),
    });
    const { email, password } = req.body || {};

    // 1. Kiểm tra dữ liệu đầu vào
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

    // 2. Đăng nhập bằng Supabase Auth
    const { data: authData, error: authError } =
      await supabaseAuth.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

    if (authError || !authData?.user || !authData?.session) {
      return res.status(401).json({
        success: false,
        message: "Email hoặc mật khẩu không chính xác",
        error: authError?.message || String(authError),
      });
    }

    const userId = authData.user.id;

    // 3. Kiểm tra quyền trong bảng user_roles
    const { data: roleData, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle();

    if (roleError) {
      console.error("ADMIN ROLE CHECK ERROR:", roleError);

      return res.status(500).json({
        success: false,
        message: "Không thể kiểm tra quyền quản trị",
        error: roleError?.message || String(roleError),
      });
    }

    // 4. Từ chối nếu không có quyền Admin
    if (!roleData || roleData.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Tài khoản không có quyền truy cập Admin",
        error: roleData?.role
          ? "Tài khoản không phải là quản trị viên"
          : "Tài khoản không tồn tại",
      });
    }

    // 5. Đăng nhập thành công
    return res.status(200).json({
      success: true,
      message: "Đăng nhập quản trị thành công",

      data: {
        user: {
          id: authData.user.id,
          email: authData.user.email,
          role: roleData.role,
        },

        // Backend trả session cho Admin Server.
        // Admin Server sẽ giữ token phía máy chủ.
        session: authData.session,
      },
    });
  } catch (error) {
    console.error("ADMIN LOGIN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Đã xảy ra lỗi khi đăng nhập Admin",
      error: error?.message || String(error),
    });
  }
};
