module.exports = (req, res, next) => {
  if (!req.session.admin || req.session.admin.role !== "admin") {
    return res.redirect("/login");
  }

  next();
};
