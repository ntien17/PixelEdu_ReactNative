const api = require("../services/apiService");

function getHeaders(req) {
  return {
    Authorization: `Bearer ${req.session.accessToken}`,
  };
}

function handleError(req, res, error) {
  if (error.response?.status === 401) {
    return req.session.destroy(() => {
      res.clearCookie("connect.sid");
      res.redirect("/login");
    });
  }

  console.error(
    "ADMIN USER ERROR:",
    error.response?.data?.message || error.message,
  );

  return res
    .status(error.response?.status || 500)
    .send("Không thể tải dữ liệu người dùng");
}

exports.index = async (req, res) => {
  try {
    const page = Math.max(1, Math.floor(Number(req.query.page) || 1));

    const response = await api.get("/admin/users", {
      params: { page },
      headers: getHeaders(req),
    });

    return res.render("users/index", {
      title: "Quản lý người dùng",
      activePage: "users",
      users: response.data.data,
      pagination: response.data.pagination,
    });
  } catch (error) {
    return handleError(req, res, error);
  }
};

exports.detail = async (req, res) => {
  try {
    const response = await api.get(
      `/admin/users/${encodeURIComponent(req.params.id)}`,
      { headers: getHeaders(req) },
    );

    return res.render("users/detail", {
      title: "Chi tiết người dùng",
      activePage: "users",
      ...response.data.data,
    });
  } catch (error) {
    return handleError(req, res, error);
  }
};
