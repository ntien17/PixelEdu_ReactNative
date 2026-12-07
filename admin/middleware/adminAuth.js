const ADMIN_IDLE_TIMEOUT_MS = 15 * 60 * 1000; // 15 phút không thao tác

function wantsJson(req) {
  return (
    req.xhr ||
    (typeof req.headers.accept === "string" &&
      req.headers.accept.includes("application/json"))
  );
}

module.exports = (req, res, next) => {
  if (!req.session.admin || req.session.admin.role !== "admin") {
    if (wantsJson(req)) {
      return res.status(401).json({
        success: false,
        code: "SESSION_EXPIRED",
        error: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
      });
    }
    return res.redirect("/login?expired=session");
  }

  const now = Date.now();
  const lastActivity = Number(req.session.lastActivityAt) || now;

  if (now - lastActivity > ADMIN_IDLE_TIMEOUT_MS) {
    return req.session.destroy(() => {
      res.clearCookie("pixeledu.sid");
      if (wantsJson(req)) {
        return res.status(401).json({
          success: false,
          code: "IDLE_TIMEOUT",
          error:
            "Bạn đã không thao tác trong 15 phút. Hệ thống đã tự động đăng xuất.",
        });
      }
      return res.redirect("/login?expired=idle");
    });
  }

  // Không tính request poll nền vào thời gian thao tác của Admin
  if (!req.originalUrl.startsWith("/support/api/poll")) {
    req.session.lastActivityAt = now;
  }

  next();
};
