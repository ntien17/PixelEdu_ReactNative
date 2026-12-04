const crypto = require("crypto");

const supabase = require("../config/supabaseAuth");

// POST /api/auth/register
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

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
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
    console.error("REGISTER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Lỗi server khi đăng ký",
    });
  }
};

// POST /api/auth/login
// Đặt ở đầu file nếu chưa import
const supabaseAuth = require("../config/supabaseAuth");

// POST /api/auth/login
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

    // 2. Đăng nhập Supabase Auth
    const { data, error } = await supabaseAuth.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    // 3. Kiểm tra kết quả
    if (error || !data?.user || !data?.session) {
      console.error("STUDENT LOGIN FAILED:", error?.message);

      return res.status(401).json({
        success: false,
        message: "Email hoặc mật khẩu không chính xác",
      });
    }

    // 4. Trả kết quả cho Frontend
    return res.status(200).json({
      success: true,
      message: "Đăng nhập thành công",
      data: {
        user: {
          id: data.user.id,
          email: data.user.email,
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

function renderLogin(res, status, message) {
  return res.status(status).render("auth/login", {
    title: "Đăng nhập quản trị",
    error: message,
  });
}

// GET /login
exports.showLogin = (req, res) => {
  if (req.session?.admin) {
    return res.redirect("/dashboard");
  }

  return renderLogin(res, 200, null);
};

// POST /login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return renderLogin(res, 400, "Vui lòng nhập email và mật khẩu");
    }

    // Gọi Backend API để xác thực Supabase Auth
    const response = await api.post("/admin/auth/login", {
      email: email.trim(),
      password,
    });

    const user = response.data?.data?.user;
    const authSession = response.data?.data?.session;

    if (!user?.id || user.role !== "admin" || !authSession?.access_token) {
      return renderLogin(
        res,
        502,
        "Backend trả về dữ liệu đăng nhập không hợp lệ",
      );
    }

    // Regenerate session để phòng session fixation
    req.session.regenerate((regenerateError) => {
      if (regenerateError) {
        console.error("SESSION REGENERATE ERROR:", regenerateError);

        return renderLogin(res, 500, "Không thể tạo phiên đăng nhập");
      }

      // Tạo CSRF token mới cho session mới
      req.session.csrfToken = crypto.randomBytes(32).toString("hex");

      // Lưu tài khoản Admin
      req.session.admin = {
        id: user.id,
        email: user.email,
        role: user.role,
      };

      // Chỉ lưu Supabase token phía Admin Server
      req.session.accessToken = authSession.access_token;

      req.session.refreshToken = authSession.refresh_token || null;

      req.session.expiresAt = authSession.expires_at || null;

      req.session.save((saveError) => {
        if (saveError) {
          console.error("SESSION SAVE ERROR:", saveError);

          return renderLogin(res, 500, "Không thể lưu phiên đăng nhập");
        }

        return res.redirect("/dashboard");
      });
    });
  } catch (error) {
    const status = error.response?.status;

    let message = "Không thể đăng nhập. Vui lòng thử lại sau.";

    if (status === 400) {
      message =
        error.response?.data?.message ||
        "Vui lòng kiểm tra thông tin đăng nhập.";
    } else if (status === 401) {
      message = "Email hoặc mật khẩu không chính xác.";
    } else if (status === 403) {
      message = "Tài khoản này không có quyền quản trị.";
    } else if (!error.response) {
      message = "Không thể kết nối đến Backend PixelEdu.";
    }

    console.error("ADMIN WEB LOGIN ERROR:", {
      status,
      message: error.response?.data?.message || error.message,
    });

    return renderLogin(
      res,
      status >= 400 && status < 500 ? status : 500,
      message,
    );
  }
};

// POST /logout
exports.logout = (req, res) => {
  if (!req.session) {
    return res.redirect("/login");
  }

  req.session.destroy((error) => {
    if (error) {
      console.error("LOGOUT ERROR:", error);

      return res.status(500).send("Không thể đăng xuất");
    }

    // Phải trùng tên cookie trong admin/app.js
    res.clearCookie("pixeledu.sid", {
      path: "/",
    });

    return res.redirect("/login");
  });
};
