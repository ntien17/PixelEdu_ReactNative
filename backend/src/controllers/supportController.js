const supabase = require("../config/supabase");

const MAX_MESSAGE_LENGTH = 2000;
const MAX_IMAGE_DATA_LENGTH = 4 * 1024 * 1024; // ~3MB base64 data URL
const RECALLED_TEXT = "🚫 Tin nhắn đã được thu hồi";

function validateSupportPayload(body = {}) {
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const rawImage = typeof body.imageData === "string" ? body.imageData.trim() : "";

  if (message.length > MAX_MESSAGE_LENGTH) {
    return { error: `Tin nhắn tối đa ${MAX_MESSAGE_LENGTH} ký tự.` };
  }

  let imageUrl = null;
  if (rawImage) {
    if (rawImage.length > MAX_IMAGE_DATA_LENGTH) {
      return { error: "Ảnh chụp màn hình quá lớn (tối đa ~3MB)." };
    }
    const isDataImage = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(
      rawImage,
    );
    const isHttpImage = /^https?:\/\/.+/i.test(rawImage);
    if (!isDataImage && !isHttpImage) {
      return { error: "Định dạng ảnh không hợp lệ (hỗ trợ PNG, JPG, WEBP, GIF)." };
    }
    imageUrl = rawImage;
  }

  if (!message && !imageUrl) {
    return { error: "Vui lòng nhập nội dung hoặc đính kèm ảnh chụp màn hình." };
  }

  return { message, imageUrl };
}

function formatSupportMessage(row) {
  return {
    id: row.id,
    userId: row.user_id,
    senderRole: row.sender_role,
    message: row.message || "",
    imageUrl: row.image_url || null,
    isReadByAdmin: Boolean(row.is_read_by_admin),
    isReadByStudent: Boolean(row.is_read_by_student),
    createdAt: row.created_at,
  };
}

async function listAllStudentsMap() {
  const map = new Map();
  let page = 1;
  const perPage = 1000;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error || !data?.users) break;

    for (const user of data.users) {
      const meta = user.user_metadata || {};
      const nickname = typeof meta.nickname === "string" ? meta.nickname.trim() : "";
      const fullName = typeof meta.full_name === "string" ? meta.full_name.trim() : "";
      map.set(user.id, {
        id: user.id,
        displayName:
          nickname || fullName || `Học sinh #${user.id.slice(0, 4).toUpperCase()}`,
        fullName: fullName || nickname || "Học sinh",
        email: user.email || "",
        avatar: typeof meta.avatar === "string" && meta.avatar ? meta.avatar : "🐷",
        grade: typeof meta.grade === "string" && meta.grade ? meta.grade : "Lớp 1",
      });
    }

    if (data.users.length < perPage) break;
    page += 1;
  }

  return map;
}

// ============================================================================
// STUDENT ENDPOINTS (/api/support)
// ============================================================================

/**
 * GET /api/support/messages
 * Lấy lịch sử chat của học sinh hiện tại; nếu ?markRead=1 thì đánh dấu tin nhắn Admin đã đọc.
 */
exports.getMyMessages = async (req, res) => {
  try {
    const userId = req.user.id;
    const markRead = req.query.markRead !== "0";

    const { data, error } = await supabase
      .from("support_messages")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true });

    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }

    const rows = data || [];
    const unreadCount = rows.filter(
      (r) => r.sender_role === "admin" && r.is_read_by_student === false,
    ).length;

    if (markRead && unreadCount > 0) {
      await supabase
        .from("support_messages")
        .update({ is_read_by_student: true })
        .eq("user_id", userId)
        .eq("sender_role", "admin")
        .eq("is_read_by_student", false);
    }

    return res.status(200).json({
      success: true,
      data: {
        messages: rows.map(formatSupportMessage),
        unreadCount: markRead ? 0 : unreadCount,
      },
    });
  } catch (error) {
    console.error("getMyMessages error:", error);
    return res.status(500).json({
      success: false,
      error: "Không thể tải tin nhắn hỗ trợ",
    });
  }
};

/**
 * POST /api/support/messages
 * Học sinh gửi tin nhắn hoặc ảnh chụp màn hình cho Admin.
 */
exports.sendStudentMessage = async (req, res) => {
  try {
    const userId = req.user.id;
    const parsed = validateSupportPayload(req.body);
    if (parsed.error) {
      return res.status(400).json({ success: false, error: parsed.error });
    }

    const { data, error } = await supabase
      .from("support_messages")
      .insert({
        user_id: userId,
        sender_role: "student",
        message: parsed.message,
        image_url: parsed.imageUrl,
        is_read_by_admin: false,
        is_read_by_student: true,
      })
      .select("*")
      .single();

    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }

    return res.status(201).json({
      success: true,
      data: formatSupportMessage(data),
    });
  } catch (error) {
    console.error("sendStudentMessage error:", error);
    return res.status(500).json({
      success: false,
      error: "Không thể gửi tin nhắn hỗ trợ",
    });
  }
};

// ============================================================================
// ADMIN ENDPOINTS (/api/admin/support)
// ============================================================================

/**
 * GET /api/admin/support/conversations
 * Danh sách cuộc hội thoại với học sinh, sắp xếp theo tin nhắn mới nhất.
 */
exports.getAdminConversations = async (req, res) => {
  try {
    const [{ data, error }, studentMap] = await Promise.all([
      supabase
        .from("support_messages")
        .select("*")
        .order("created_at", { ascending: false }),
      listAllStudentsMap(),
    ]);

    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }

    const byUser = new Map();
    for (const row of data || []) {
      const existing = byUser.get(row.user_id);
      const isUnread =
        row.sender_role === "student" && row.is_read_by_admin === false;

      if (!existing) {
        const student = studentMap.get(row.user_id) || {
          id: row.user_id,
          displayName: `Học sinh #${String(row.user_id).slice(0, 4).toUpperCase()}`,
          fullName: "Học sinh",
          email: "",
          avatar: "🐷",
          grade: "Lớp 1",
        };
        byUser.set(row.user_id, {
          userId: row.user_id,
          student,
          lastMessage: row.message || (row.image_url ? "[Ảnh chụp màn hình]" : ""),
          hasImage: Boolean(row.image_url),
          lastSenderRole: row.sender_role,
          lastMessageAt: row.created_at,
          unreadCount: isUnread ? 1 : 0,
          totalMessages: 1,
        });
      } else {
        existing.totalMessages += 1;
        if (isUnread) existing.unreadCount += 1;
      }
    }

    return res.status(200).json({
      success: true,
      data: Array.from(byUser.values()),
    });
  } catch (error) {
    console.error("getAdminConversations error:", error);
    return res.status(500).json({
      success: false,
      error: "Không thể tải danh sách hỗ trợ",
    });
  }
};

/**
 * GET /api/admin/support/conversations/:userId
 * Chi tiết tin nhắn của một học sinh + đánh dấu Admin đã đọc.
 */
exports.getAdminConversationDetail = async (req, res) => {
  try {
    const { userId } = req.params;
    const [{ data, error }, studentMap] = await Promise.all([
      supabase
        .from("support_messages")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: true }),
      listAllStudentsMap(),
    ]);

    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }

    await supabase
      .from("support_messages")
      .update({ is_read_by_admin: true })
      .eq("user_id", userId)
      .eq("sender_role", "student")
      .eq("is_read_by_admin", false);

    const student = studentMap.get(userId) || {
      id: userId,
      displayName: `Học sinh #${String(userId).slice(0, 4).toUpperCase()}`,
      fullName: "Học sinh",
      email: "",
      avatar: "🐷",
      grade: "Lớp 1",
    };

    return res.status(200).json({
      success: true,
      data: {
        student,
        messages: (data || []).map(formatSupportMessage),
      },
    });
  } catch (error) {
    console.error("getAdminConversationDetail error:", error);
    return res.status(500).json({
      success: false,
      error: "Không thể tải chi tiết cuộc hội thoại",
    });
  }
};

/**
 * POST /api/admin/support/conversations/:userId/messages
 * Admin trả lời học sinh (hỗ trợ kèm ảnh minh họa nếu cần).
 */
exports.sendAdminReply = async (req, res) => {
  try {
    const { userId } = req.params;
    const parsed = validateSupportPayload(req.body);
    if (parsed.error) {
      return res.status(400).json({ success: false, error: parsed.error });
    }

    const { data, error } = await supabase
      .from("support_messages")
      .insert({
        user_id: userId,
        sender_role: "admin",
        message: parsed.message,
        image_url: parsed.imageUrl,
        is_read_by_admin: true,
        is_read_by_student: false,
      })
      .select("*")
      .single();

    if (error) {
      return res.status(500).json({ success: false, error: error.message });
    }

    return res.status(201).json({
      success: true,
      data: formatSupportMessage(data),
    });
  } catch (error) {
    console.error("sendAdminReply error:", error);
    return res.status(500).json({
      success: false,
      error: "Không thể gửi phản hồi",
    });
  }
};

// ============================================================================
// SỬA / THU HỒI / XÓA TIN NHẮN (STUDENT & ADMIN)
// ============================================================================

async function updateMessageText({ messageId, userId, isAdmin, newText }) {
  const trimmed = typeof newText === "string" ? newText.trim() : "";
  if (!trimmed) {
    return { status: 400, error: "Nội dung tin nhắn không được để trống." };
  }
  if (trimmed.length > MAX_MESSAGE_LENGTH) {
    return { status: 400, error: `Tin nhắn tối đa ${MAX_MESSAGE_LENGTH} ký tự.` };
  }

  const { data: existing, error: findErr } = await supabase
    .from("support_messages")
    .select("*")
    .eq("id", messageId)
    .single();

  if (findErr || !existing) {
    return { status: 404, error: "Không tìm thấy tin nhắn." };
  }

  if (!isAdmin && (existing.user_id !== userId || existing.sender_role !== "student")) {
    return { status: 403, error: "Bạn chỉ có thể sửa tin nhắn của chính mình." };
  }

  if (existing.message === RECALLED_TEXT) {
    return { status: 400, error: "Không thể sửa tin nhắn đã thu hồi." };
  }

  const { data: updated, error: updErr } = await supabase
    .from("support_messages")
    .update({ message: trimmed })
    .eq("id", messageId)
    .select("*")
    .single();

  if (updErr) {
    return { status: 500, error: updErr.message };
  }

  return { status: 200, data: formatSupportMessage(updated) };
}

async function recallMessageById({ messageId, userId, isAdmin }) {
  const { data: existing, error: findErr } = await supabase
    .from("support_messages")
    .select("*")
    .eq("id", messageId)
    .single();

  if (findErr || !existing) {
    return { status: 404, error: "Không tìm thấy tin nhắn." };
  }

  if (!isAdmin && (existing.user_id !== userId || existing.sender_role !== "student")) {
    return { status: 403, error: "Bạn chỉ có thể thu hồi tin nhắn của chính mình." };
  }

  const { data: updated, error: updErr } = await supabase
    .from("support_messages")
    .update({ message: RECALLED_TEXT, image_url: null })
    .eq("id", messageId)
    .select("*")
    .single();

  if (updErr) {
    return { status: 500, error: updErr.message };
  }

  return { status: 200, data: formatSupportMessage(updated) };
}

async function deleteMessageById({ messageId, userId, isAdmin }) {
  const { data: existing, error: findErr } = await supabase
    .from("support_messages")
    .select("id, user_id, sender_role")
    .eq("id", messageId)
    .single();

  if (findErr || !existing) {
    return { status: 404, error: "Không tìm thấy tin nhắn." };
  }

  if (!isAdmin && (existing.user_id !== userId || existing.sender_role !== "student")) {
    return { status: 403, error: "Bạn chỉ có thể xóa tin nhắn của chính mình." };
  }

  const { error: delErr } = await supabase
    .from("support_messages")
    .delete()
    .eq("id", messageId);

  if (delErr) {
    return { status: 500, error: delErr.message };
  }

  return { status: 200, data: { id: messageId } };
}

exports.editStudentMessage = async (req, res) => {
  const result = await updateMessageText({
    messageId: req.params.messageId,
    userId: req.user.id,
    isAdmin: false,
    newText: req.body?.message,
  });
  if (result.error) return res.status(result.status).json({ success: false, error: result.error });
  return res.status(200).json({ success: true, data: result.data });
};

exports.recallStudentMessage = async (req, res) => {
  const result = await recallMessageById({
    messageId: req.params.messageId,
    userId: req.user.id,
    isAdmin: false,
  });
  if (result.error) return res.status(result.status).json({ success: false, error: result.error });
  return res.status(200).json({ success: true, data: result.data });
};

exports.deleteStudentMessage = async (req, res) => {
  const result = await deleteMessageById({
    messageId: req.params.messageId,
    userId: req.user.id,
    isAdmin: false,
  });
  if (result.error) return res.status(result.status).json({ success: false, error: result.error });
  return res.status(200).json({ success: true, data: result.data });
};

exports.editAdminMessage = async (req, res) => {
  const result = await updateMessageText({
    messageId: req.params.messageId,
    userId: req.admin?.id || req.user?.id,
    isAdmin: true,
    newText: req.body?.message,
  });
  if (result.error) return res.status(result.status).json({ success: false, error: result.error });
  return res.status(200).json({ success: true, data: result.data });
};

exports.recallAdminMessage = async (req, res) => {
  const result = await recallMessageById({
    messageId: req.params.messageId,
    userId: req.admin?.id || req.user?.id,
    isAdmin: true,
  });
  if (result.error) return res.status(result.status).json({ success: false, error: result.error });
  return res.status(200).json({ success: true, data: result.data });
};

exports.deleteAdminMessage = async (req, res) => {
  const result = await deleteMessageById({
    messageId: req.params.messageId,
    userId: req.admin?.id || req.user?.id,
    isAdmin: true,
  });
  if (result.error) return res.status(result.status).json({ success: false, error: result.error });
  return res.status(200).json({ success: true, data: result.data });
};
