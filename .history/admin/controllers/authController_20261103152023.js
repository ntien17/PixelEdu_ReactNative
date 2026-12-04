exports.showLogin = (req, res) => {
  if (req.session.admin) {
    return res.redirect("/dashboard");
  }

  res.render("auth/login", {
    title: "Đăng nhập quản trị",
    error: null,
  });
};
