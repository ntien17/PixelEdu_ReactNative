const api = require("../services/apiService");

const headers = (req) => ({
  Authorization: `Bearer ${req.session.accessToken}`,
});
const safeId = (id) => encodeURIComponent(id);
const notice = (req, type, message) => {
  req.session.userNotice = { type, message };
};
const redirectList = (res) => res.redirect("/users");

function fail(req, res, error) {
  const status = error.response?.status;
  if (status === 401) {
    return req.session.destroy(() => {
      res.clearCookie("pixeledu.sid");
      res.redirect("/login");
    });
  }
  console.error(
    "ADMIN USER ERROR:",
    status,
    error.response?.data?.message || error.message,
  );
  notice(
    req,
    "danger",
    error.response?.data?.message || "Thao tác thất bại. Vui lòng thử lại.",
  );
  return redirectList(res);
}

exports.index = async (req, res) => {
  try {
    const page = Math.max(1, Math.floor(Number(req.query.page) || 1));
    const response = await api.get("/admin/users", {
      params: { page },
      headers: headers(req),
    });
    const message = req.session.userNotice || null;
    delete req.session.userNotice;
    return res.render("users/index", {
      title: "Quản lý người dùng",
      activePage: "users",
      users: response.data.data || [],
      pagination: response.data.pagination || { page, hasNext: false },
      message,
      currentAdminId: req.session.admin?.id || null,
    });
  } catch (error) {
    return fail(req, res, error);
  }
};

exports.detail = async (req, res) => {
  try {
    const response = await api.get(`/admin/users/${safeId(req.params.id)}`, {
      headers: headers(req),
    });
    return res.render("users/detail", {
      title: "Chi tiết người dùng",
      activePage: "users",
      ...response.data.data,
    });
  } catch (error) {
    return fail(req, res, error);
  }
};

exports.create = async (req, res) => {
  try {
    await api.post(
      "/admin/users",
      {
        email: String(req.body.email || "").trim(),
        password: req.body.password,
      },
      { headers: headers(req) },
    );
    notice(req, "success", "Đã tạo tài khoản sinh viên.");
    return redirectList(res);
  } catch (error) {
    return fail(req, res, error);
  }
};

exports.update = async (req, res) => {
  try {
    await api.patch(
      `/admin/users/${safeId(req.params.id)}`,
      {
        email: String(req.body.email || "").trim(),
      },
      { headers: headers(req) },
    );
    notice(req, "success", "Đã cập nhật email sinh viên.");
    return redirectList(res);
  } catch (error) {
    return fail(req, res, error);
  }
};

exports.lock = async (req, res) => {
  try {
    await api.patch(
      `/admin/users/${safeId(req.params.id)}/lock`,
      {},
      { headers: headers(req) },
    );
    notice(req, "success", "Đã khóa tài khoản.");
    return redirectList(res);
  } catch (error) {
    return fail(req, res, error);
  }
};

exports.unlock = async (req, res) => {
  try {
    await api.patch(
      `/admin/users/${safeId(req.params.id)}/unlock`,
      {},
      { headers: headers(req) },
    );
    notice(req, "success", "Đã mở khóa tài khoản.");
    return redirectList(res);
  } catch (error) {
    return fail(req, res, error);
  }
};

exports.remove = async (req, res) => {
  try {
    await api.delete(`/admin/users/${safeId(req.params.id)}`, {
      headers: headers(req),
      data: {
        adminPassword: req.body.adminPassword,
        confirmation: req.body.confirmation,
      },
    });
    notice(req, "success", "Đã xóa vĩnh viễn tài khoản.");
    return redirectList(res);
  } catch (error) {
    return fail(req, res, error);
  }
};
