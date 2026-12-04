const supabase = require("../config/supabaseAuth");
// ==========================================
// REGISTER
// ==========================================

exports.register = async (req, res) => {
  try {
    const { email, password, fullName } = req.body || {};

    // Validate
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Email và mật khẩu không được để trống",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: "Mật khẩu phải có ít nhất 6 ký tự",
      });
    }

    // Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName || "",
        },
      },
    });

    if (error) {
      return res.status(400).json({
        success: false,
        error: error?.message || String(error),
      });
    }

    return res.status(201).json({
      success: true,
      message: "Đăng ký thành công",
      data,
    });
  } catch (error) {
    console.error("Register error:", error);

    return res.status(500).json({
      success: false,
      error: "Lỗi server khi đăng ký",
      error: error?.message || String(error),
    });
  }
};

// ==========================================
// LOGIN
// ==========================================

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Vui lòng nhập email và mật khẩu",
      });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return res.status(401).json({
        success: false,
        error: error?.message || String(error),
      });
    }

    return res.status(200).json({
      success: true,
      message: "Đăng nhập thành công",
      data,
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      error: "Lỗi server khi đăng nhập",
      error: error?.message || String(error),
    });
  }
};
