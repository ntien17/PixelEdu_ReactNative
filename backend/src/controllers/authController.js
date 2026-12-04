const supabaseAuth = require("../config/supabaseAuth");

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
        error?.message || "Không có session",
      );

      return res.status(401).json({
        success: false,
        message:
          "Email hoặc mật khẩu không chính xác, hoặc tài khoản chưa được xác thực",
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
