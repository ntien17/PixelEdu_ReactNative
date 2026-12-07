const api = require("../services/apiService");

// Hiển thị trang đăng nhập
exports.showLogin = (req, res) => {
  if (req.session.admin) {
    return res.redirect("/dashboard");
  }

  let notice = null;
  if (req.query.expired === "idle") {
    notice =
      "Bạn đã không thao tác trong 15 phút. Hệ thống đã tự động đăng xuất, vui lòng đăng nhập lại.";
  } else if (req.query.expired === "session") {
    notice = "Phiên đăng nhập quản trị đã hết hạn. Vui lòng đăng nhập lại.";
  }

  res.render("auth/login", {
    title: "Đăng nhập quản trị",
    error: null,
    notice,
  });
};

// Xử lý đăng nhập Admin
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).render("auth/login", {
        title: "Đăng nhập quản trị",
        error: "Vui lòng nhập email và mật khẩu",
      });
    }

    // Gọi Backend PixelEdu
    const response = await api.post("/admin/auth/login", {
      email,
      password,
    });

    const { user, session } = response.data.data;

    // Đổi session ID sau khi đăng nhập để tránh session fixation
    req.session.regenerate((error) => {
      if (error) {
        console.error("SESSION REGENERATE ERROR:", error);

        return res.status(500).render("auth/login", {
          title: "Đăng nhập quản trị",
          error: "Không thể tạo phiên đăng nhập",
        });
      }

      // Lưu thông tin và token phía máy chủ
      req.session.admin = {
        id: user.id,
        email: user.email,
        role: user.role,
      };

      req.session.accessToken = session.access_token;
      req.session.refreshToken = session.refresh_token;
      req.session.expiresAt = session.expires_at;
      req.session.lastActivityAt = Date.now();

      req.session.save((saveError) => {
        if (saveError) {
          console.error("SESSION SAVE ERROR:", saveError);

          return res.status(500).render("auth/login", {
            title: "Đăng nhập quản trị",
            error: "Không thể lưu phiên đăng nhập",
          });
        }

        return res.redirect("/dashboard");
      });
    });
  } catch (error) {
    const status = error.response?.status;

    let message = "Không thể kết nối đến máy chủ. Vui lòng thử lại.";

    if (status === 401) {
      message = "Email hoặc mật khẩu không chính xác.";
    } else if (status === 403) {
      message = "Tài khoản này không có quyền quản trị.";
    } else if (status === 400) {
      message =
        error.response?.data?.message ||
        "Vui lòng kiểm tra thông tin đăng nhập.";
    }

    console.error(
      "ADMIN WEB LOGIN ERROR:",
      error.response?.data || error.message,
    );

    return res
      .status(status && status < 500 ? status : 500)
      .render("auth/login", {
        title: "Đăng nhập quản trị",
        error: message,
      });
  }
};

// Đăng xuất Admin
exports.logout = (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      console.error("LOGOUT ERROR:", error);

      return res.status(500).send("Không thể đăng xuất");
    }

    res.clearCookie("pixeledu.sid");
    res.redirect("/login");
  });
};

// Tự động đăng xuất khi không thao tác 15 phút
exports.idleLogout = (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("pixeledu.sid");
    res.redirect("/login?expired=idle");
  });
};
