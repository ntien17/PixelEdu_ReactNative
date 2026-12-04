const supabase = require("../config/supabase");

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Không có Authorization
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        error: "Không tìm thấy Authorization token",
      });
    }

    // Sai định dạng
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        error: "Authorization phải có dạng Bearer <token>",
      });
    }

    const token = authHeader.substring(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        error: "Access token không hợp lệ",
      });
    }

    // Xác thực access token với Supabase
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token);

    if (error || !user) {
      console.error("Token verification error:", error);

      return res.status(401).json({
        success: false,
        error: "Token không hợp lệ hoặc đã hết hạn",
      });
    }

    // Kiểm tra trạng thái tài khoản
    const { data: authUser, error: authError } =
      await supabase.auth.admin.getUserById(user.id);

    if (authError || !authUser?.user) {
      return res.status(401).json({
        success: false,
        message: "Tài khoản không còn tồn tại",
      });
    }

    const bannedUntil = authUser.user.banned_until;

    if (bannedUntil && new Date(bannedUntil).getTime() > Date.now()) {
      return res.status(403).json({
        success: false,
        code: "ACCOUNT_LOCKED",
        message: "Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.",
      });
    }

    // Lưu user vào request
    req.user = user;

    console.log("Authenticated user:", user.email);

    next();
  } catch (error) {
    console.error("Auth middleware error:", error);

    return res.status(500).json({
      success: false,
      error: "Lỗi xác thực người dùng",
    });
  }
};

module.exports = authMiddleware;
