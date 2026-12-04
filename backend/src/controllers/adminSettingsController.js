const { createClient } = require("@supabase/supabase-js");
const supabase = require("../config/supabase");

function createAuthClient() {
  return createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
}

exports.getProfile = async (req, res) => {
  try {
    // requireAdmin phải xác thực token và quyền Admin.
    // Lấy ID từ token đã xác thực, không lấy từ req.body.
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");

    const authClient = createAuthClient();

    const { data, error } = await authClient.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({
        success: false,
        message: "Phiên đăng nhập không hợp lệ",
      });
    }

    const user = data.user;

    return res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        role: "admin",
        createdAt: user.created_at,
        lastSignInAt: user.last_sign_in_at,
        emailConfirmed: Boolean(user.email_confirmed_at),
      },
    });
  } catch (error) {
    console.error("ADMIN SETTINGS PROFILE:", error);

    return res.status(500).json({
      success: false,
      message: "Không thể tải thông tin tài khoản",
    });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      typeof confirmPassword !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Dữ liệu mật khẩu không hợp lệ",
      });
    }

    if (newPassword.length < 12 || newPassword.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu mới phải có từ 12 đến 128 ký tự",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Xác nhận mật khẩu không khớp",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu mới phải khác mật khẩu hiện tại",
      });
    }

    const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");

    const authClient = createAuthClient();

    const { data: verified, error: verifyError } =
      await authClient.auth.getUser(token);

    if (verifyError || !verified?.user?.email) {
      return res.status(401).json({
        success: false,
        message: "Phiên đăng nhập không hợp lệ",
      });
    }

    const { data: signedIn, error: signInError } =
      await authClient.auth.signInWithPassword({
        email: verified.user.email,
        password: currentPassword,
      });

    if (signInError || !signedIn?.user) {
      return res.status(400).json({
        success: false,
        message: "Mật khẩu hiện tại không chính xác",
      });
    }

    if (signedIn.user.id !== verified.user.id) {
      return res.status(403).json({
        success: false,
        message: "Tài khoản xác thực không khớp",
      });
    }

    const { error: updateError } = await authClient.auth.updateUser({
      password: newPassword,
    });

    if (updateError) {
      console.error("PASSWORD UPDATE:", updateError.message);

      return res.status(400).json({
        success: false,
        message: "Không thể cập nhật mật khẩu mới",
      });
    }

    return res.json({
      success: true,
      message: "Đổi mật khẩu thành công. Vui lòng đăng nhập lại.",
    });
  } catch (error) {
    console.error("ADMIN CHANGE PASSWORD:", error);

    return res.status(500).json({
      success: false,
      message: "Có lỗi xảy ra khi đổi mật khẩu",
    });
  }
};
