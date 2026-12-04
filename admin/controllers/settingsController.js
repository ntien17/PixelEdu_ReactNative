const api = require("../services/apiService");

function headers(req) {
  return {
    Authorization: `Bearer ${req.session.accessToken}`,
  };
}

function errorMessage(error) {
  return (
    error.response?.data?.message ||
    "Không thể xử lý yêu cầu. Vui lòng thử lại."
  );
}

function handleUnauthorized(req, res, error) {
  if (error.response?.status !== 401) {
    return false;
  }

  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.redirect("/login");
  });

  return true;
}

exports.index = async (req, res) => {
  try {
    const response = await api.get("/admin/settings/profile", {
      headers: headers(req),
    });

    return res.render("settings/index", {
      title: "Cài đặt Admin",
      activePage: "settings",
      profile: response.data.data,
      sessionInfo: {
        expiresAt: req.session.expiresAt || null,
        cookieExpires: req.session.cookie?.expires || null,
      },
      error: null,
    });
  } catch (error) {
    if (handleUnauthorized(req, res, error)) return;

    console.error("ADMIN SETTINGS:", error.message);

    return res.status(503).send("Không thể tải trang cài đặt.");
  }
};

exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (
    typeof currentPassword !== "string" ||
    typeof newPassword !== "string" ||
    typeof confirmPassword !== "string"
  ) {
    return res.status(400).send("Dữ liệu không hợp lệ");
  }

  try {
    await api.post(
      "/admin/settings/change-password",
      {
        currentPassword,
        newPassword,
        confirmPassword,
      },
      { headers: headers(req) },
    );

    // Đổi mật khẩu thành công:
    // hủy phiên Admin Web hiện tại.
    return req.session.destroy((error) => {
      if (error) {
        console.error("SESSION DESTROY:", error);
        return res
          .status(500)
          .send(
            "Mật khẩu đã cập nhật nhưng không thể kết thúc phiên. Hãy đóng trình duyệt và liên hệ quản trị hệ thống.",
          );
      }

      res.clearCookie("connect.sid");

      return res.redirect("/login?passwordChanged=1");
    });
  } catch (error) {
    if (handleUnauthorized(req, res, error)) return;

    const message = errorMessage(error);

    try {
      const response = await api.get("/admin/settings/profile", {
        headers: headers(req),
      });

      return res.status(400).render("settings/index", {
        title: "Cài đặt Admin",
        activePage: "settings",
        profile: response.data.data,
        sessionInfo: {
          expiresAt: req.session.expiresAt || null,
          cookieExpires: req.session.cookie?.expires || null,
        },
        error: message,
      });
    } catch (profileError) {
      return res.status(503).send("Không thể tải lại trang cài đặt.");
    }
  }
};
