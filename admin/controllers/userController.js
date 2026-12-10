const api = require("../services/apiService");

const BASE = "/admin/users";

function authHeaders(req) {
  return { Authorization: `Bearer ${req.session.accessToken}` };
}

function setNotice(req, type, message) {
  req.session.userNotice = { type, message };
}

function takeNotice(req) {
  const notice = req.session.userNotice || null;
  delete req.session.userNotice;
  return notice;
}

function errorMessage(error) {
  return (
    error.response?.data?.message ||
    "Không thể thực hiện thao tác. Vui lòng thử lại."
  );
}

function redirectOnError(req, res, error, fallback = "/users") {
  const status = error.response?.status;
  if (status === 401) {
    return req.session.destroy(() => {
      res.clearCookie("pixeledu.sid");
      res.redirect("/login?expired=session");
    });
  }
  console.error(
    "ADMIN STUDENT ERROR:",
    status || "NETWORK",
    errorMessage(error),
  );
  setNotice(req, "error", errorMessage(error));
  return res.redirect(fallback);
}

function validId(value) {
  return (
    typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(value)
  );
}

function userUrl(id) {
  return `/users/${encodeURIComponent(id)}`;
}

exports.index = async (req, res) => {
  if (!req.session.accessToken) return res.redirect("/login");
  try {
    const page = Math.min(
      100000,
      Math.max(1, Math.floor(Number(req.query.page) || 1)),
    );
    const response = await api.get(BASE, {
      params: { page },
      headers: authHeaders(req),
    });
    return res.render("users/index", {
      title: "Quản lý tài khoản học sinh",
      activePage: "users",
      users: Array.isArray(response.data?.data) ? response.data.data : [],
      pagination: response.data?.pagination || { page, hasNext: false },
      notice: takeNotice(req),
    });
  } catch (error) {
    return redirectOnError(req, res, error);
  }
};

exports.detail = async (req, res) => {
  if (!req.session.accessToken) return res.redirect("/login");
  if (!validId(req.params.id))
    return res.status(404).send("Tài khoản không hợp lệ");
  try {
    const response = await api.get(
      `${BASE}/${encodeURIComponent(req.params.id)}`,
      {
        headers: authHeaders(req),
      },
    );
    return res.render("users/detail", {
      title: "Chi tiết tài khoản",
      activePage: "users",
      ...response.data.data,
      notice: takeNotice(req),
    });
  } catch (error) {
    return redirectOnError(req, res, error);
  }
};

exports.create = async (req, res) => {
  const email = String(req.body?.email || "")
    .trim()
    .toLowerCase();
  const password = req.body?.password;
  if (
    !email ||
    typeof password !== "string" ||
    password.length < 6 ||
    password.length > 20
  ) {
    setNotice(
      req,
      "error",
      "Hãy nhập email hợp lệ và mật khẩu từ 6 đến 20 ký tự.",
    );
    return res.redirect("/users");
  }
  try {
    await api.post(BASE, { email, password }, { headers: authHeaders(req) });
    setNotice(
      req,
      "success",
      "Đã tạo tài khoản học sinh. Kiểm tra quy trình xác thực email trước khi sử dụng.",
    );
    return res.redirect("/users");
  } catch (error) {
    return redirectOnError(req, res, error);
  }
};

exports.update = async (req, res) => {
  const id = req.params.id;
  const email = String(req.body?.email || "")
    .trim()
    .toLowerCase();
  if (!validId(id) || !email) {
    setNotice(req, "error", "Thông tin tài khoản hoặc email không hợp lệ.");
    return res.redirect("/users");
  }
  try {
    await api.patch(
      `${BASE}/${encodeURIComponent(id)}`,
      { email },
      { headers: authHeaders(req) },
    );
    setNotice(req, "success", "Đã cập nhật email tài khoản học sinh.");
    return res.redirect("/users");
  } catch (error) {
    return redirectOnError(req, res, error);
  }
};

exports.resetPassword = async (req, res) => {
  const id = req.params.id;
  const mode = req.body?.mode === "random" ? "random" : "custom";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const returnTo = req.body?.returnTo === "detail" ? userUrl(id) : "/users";

  if (!validId(id)) {
    setNotice(req, "error", "ID tài khoản không hợp lệ.");
    return res.redirect("/users");
  }

  if (mode === "custom" && (password.length < 6 || password.length > 128)) {
    setNotice(req, "error", "Mật khẩu mới phải có từ 6 đến 128 ký tự.");
    return res.redirect(returnTo);
  }

  try {
    const response = await api.patch(
      `${BASE}/${encodeURIComponent(id)}/password`,
      mode === "random" ? { mode: "random" } : { mode: "custom", password },
      { headers: authHeaders(req) },
    );
    const tempPass = response.data?.data?.temporaryPassword;
    const msg = tempPass
      ? `Đã reset mật khẩu ngẫu nhiên cho ${response.data?.data?.email || "học sinh"}. Mật khẩu tạm thời: ${tempPass}`
      : `Đã đổi mật khẩu thành công cho ${response.data?.data?.email || "học sinh"}.`;
    setNotice(req, "success", msg);
    return res.redirect(returnTo);
  } catch (error) {
    return redirectOnError(req, res, error, returnTo);
  }
};

exports.lock = async (req, res) => {
  const id = req.params.id;
  if (!validId(id)) return res.status(400).send("ID không hợp lệ");
  try {
    await api.patch(
      `${BASE}/${encodeURIComponent(id)}/lock`,
      {},
      { headers: authHeaders(req) },
    );
    setNotice(req, "success", "Đã khóa tài khoản học sinh.");
    return res.redirect("/users");
  } catch (error) {
    return redirectOnError(req, res, error);
  }
};

exports.unlock = async (req, res) => {
  const id = req.params.id;
  if (!validId(id)) return res.status(400).send("ID không hợp lệ");
  try {
    await api.patch(
      `${BASE}/${encodeURIComponent(id)}/unlock`,
      {},
      { headers: authHeaders(req) },
    );
    setNotice(req, "success", "Đã mở khóa tài khoản học sinh.");
    return res.redirect("/users");
  } catch (error) {
    return redirectOnError(req, res, error);
  }
};

exports.remove = async (req, res) => {
  const id = req.params.id;
  const adminPassword = req.body?.adminPassword;
  const confirmation = req.body?.confirmation;
  if (
    !validId(id) ||
    confirmation !== "XOA VINH VIEN" ||
    typeof adminPassword !== "string" ||
    !adminPassword
  ) {
    setNotice(
      req,
      "error",
      "Để xóa, nhập đúng XOA VINH VIEN và mật khẩu Admin.",
    );
    return res.redirect("/users");
  }
  try {
    await api.delete(`${BASE}/${encodeURIComponent(id)}`, {
      headers: authHeaders(req),
      data: { adminPassword, confirmation },
    });
    setNotice(req, "success", "Đã xóa vĩnh viễn tài khoản học sinh.");
    return res.redirect("/users");
  } catch (error) {
    return redirectOnError(req, res, error);
  }
};
