const supabaseAuth = require("../config/supabaseAuth");
const supabase = require("../config/supabase");

async function requireAdmin(req, res, next) {
  try {
    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Thiếu token xác thực",
      });
    }

    const token = authorization.slice(7).trim();

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token không hợp lệ",
      });
    }

    const { data, error } = await supabaseAuth.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({
        success: false,
        message: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn",
      });
    }

    const { data: roleData, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (roleError) {
      console.error("ADMIN ROLE ERROR:", roleError.message);

      return res.status(500).json({
        success: false,
        message: "Không thể kiểm tra quyền quản trị",
      });
    }

    if (roleData?.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Bạn không có quyền quản trị",
      });
    }

    req.admin = {
      id: data.user.id,
      email: data.user.email,
      role: "admin",
    };

    next();
  } catch (error) {
    console.error("ADMIN AUTH ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: "Lỗi xác thực quản trị",
    });
  }
}

module.exports = requireAdmin;
