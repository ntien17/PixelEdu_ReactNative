const api = require("../services/apiService");

const ADMIN_IDLE_TIMEOUT_MS = 15 * 60 * 1000; // 15 phút không thao tác
const TOKEN_REFRESH_BUFFER_MS = 2 * 60 * 1000; // Làm mới token trước khi hết hạn 2 phút

function wantsJson(req) {
  return (
    req.xhr ||
    (typeof req.headers.accept === "string" &&
      req.headers.accept.includes("application/json"))
  );
}

function failSession(req, res, code, jsonError, redirectReason) {
  return req.session.destroy(() => {
    res.clearCookie("pixeledu.sid");
    if (wantsJson(req)) {
      return res.status(401).json({
        success: false,
        code,
        error: jsonError,
      });
    }
    return res.redirect(`/login?expired=${redirectReason}`);
  });
}

module.exports = async (req, res, next) => {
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
    return failSession(
      req,
      res,
      "IDLE_TIMEOUT",
      "Bạn đã không thao tác trong 15 phút. Hệ thống đã tự động đăng xuất.",
      "idle",
    );
  }

  // Tự động làm mới accessToken phía máy chủ nếu sắp hết hạn
  const expiresAtMs =
    typeof req.session.expiresAt === "number"
      ? req.session.expiresAt * 1000
      : null;

  if (
    expiresAtMs !== null &&
    now >= expiresAtMs - TOKEN_REFRESH_BUFFER_MS &&
    req.session.refreshToken
  ) {
    try {
      const response = await api.post("/admin/auth/refresh", {
        refreshToken: req.session.refreshToken,
      });
      const nextSession = response.data?.data?.session;
      if (!nextSession?.access_token) {
        return failSession(
          req,
          res,
          "SESSION_EXPIRED",
          "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
          "session",
        );
      }
      req.session.accessToken = nextSession.access_token;
      req.session.refreshToken =
        nextSession.refresh_token || req.session.refreshToken;
      req.session.expiresAt = nextSession.expires_at;
    } catch {
      return failSession(
        req,
        res,
        "SESSION_EXPIRED",
        "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
        "session",
      );
    }
  }

  // Không tính request poll nền vào thời gian thao tác của Admin
  if (!req.originalUrl.startsWith("/support/api/poll")) {
    req.session.lastActivityAt = now;
  }

  next();
};
