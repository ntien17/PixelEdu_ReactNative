const api = require("../services/apiService");

function authHeaders(req) {
  return {
    Authorization: `Bearer ${req.session.accessToken}`,
  };
}

function handleError(req, res, error, fallbackMessage = "Lỗi hệ thống hỗ trợ") {
  if (error.response?.status === 401) {
    return req.session.destroy(() => {
      res.clearCookie("connect.sid");
      res.redirect("/login");
    });
  }

  console.error("ADMIN SUPPORT:", error.response?.data || error.message);
  return res.status(500).send(error.response?.data?.error || fallbackMessage);
}

exports.index = async (req, res) => {
  try {
    const headers = authHeaders(req);
    const convRes = await api.get("/admin/support/conversations", { headers });
    const conversations = convRes.data?.data || [];

    const requestedUserId =
      typeof req.query.userId === "string" && req.query.userId.trim()
        ? req.query.userId.trim()
        : conversations[0]?.userId || "";

    let selectedConversation = null;
    if (requestedUserId) {
      const detailRes = await api.get(
        `/admin/support/conversations/${encodeURIComponent(requestedUserId)}`,
        { headers },
      );
      selectedConversation = detailRes.data?.data || null;
    }

    return res.render("support/index", {
      title: "Hỗ trợ & Chat trực tiếp",
      activePage: "support",
      conversations,
      selectedUserId: requestedUserId,
      selectedConversation,
      errorMsg: typeof req.query.err === "string" ? req.query.err : "",
    });
  } catch (error) {
    return handleError(req, res, error, "Không thể tải hộp thư hỗ trợ");
  }
};

exports.poll = async (req, res) => {
  try {
    const headers = authHeaders(req);
    const convRes = await api.get("/admin/support/conversations", { headers });
    const conversations = convRes.data?.data || [];

    const requestedUserId =
      typeof req.query.userId === "string" && req.query.userId.trim()
        ? req.query.userId.trim()
        : "";

    let selectedConversation = null;
    if (requestedUserId) {
      const detailRes = await api.get(
        `/admin/support/conversations/${encodeURIComponent(requestedUserId)}`,
        { headers },
      );
      selectedConversation = detailRes.data?.data || null;
    }

    return res.json({
      success: true,
      data: {
        conversations,
        selectedConversation,
      },
    });
  } catch (error) {
    if (error.response?.status === 401) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }
    return res.status(500).json({
      success: false,
      error: error.response?.data?.error || "Poll failed",
    });
  }
};

exports.reply = async (req, res) => {
  const { userId } = req.params;
  try {
    const headers = authHeaders(req);
    const message = typeof req.body.message === "string" ? req.body.message : "";
    const imageData = typeof req.body.imageData === "string" ? req.body.imageData : "";

    await api.post(
      `/admin/support/conversations/${encodeURIComponent(userId)}/messages`,
      { message, imageData },
      { headers },
    );

    return res.redirect(`/support?userId=${encodeURIComponent(userId)}`);
  } catch (error) {
    if (error.response?.status === 400) {
      const errText = encodeURIComponent(
        error.response?.data?.error || "Dữ liệu phản hồi không hợp lệ",
      );
      return res.redirect(
        `/support?userId=${encodeURIComponent(userId)}&err=${errText}`,
      );
    }
    return handleError(req, res, error, "Không thể gửi phản hồi");
  }
};

exports.editMessage = async (req, res) => {
  try {
    const headers = authHeaders(req);
    const { messageId } = req.params;
    const message = typeof req.body?.message === "string" ? req.body.message : "";
    const resp = await api.patch(
      `/admin/support/messages/${encodeURIComponent(messageId)}`,
      { message },
      { headers },
    );
    return res.json(resp.data);
  } catch (error) {
    if (error.response?.status === 401) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }
    return res.status(error.response?.status || 500).json({
      success: false,
      error: error.response?.data?.error || "Không thể sửa tin nhắn",
    });
  }
};

exports.recallMessage = async (req, res) => {
  try {
    const headers = authHeaders(req);
    const { messageId } = req.params;
    const resp = await api.post(
      `/admin/support/messages/${encodeURIComponent(messageId)}/recall`,
      {},
      { headers },
    );
    return res.json(resp.data);
  } catch (error) {
    if (error.response?.status === 401) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }
    return res.status(error.response?.status || 500).json({
      success: false,
      error: error.response?.data?.error || "Không thể thu hồi tin nhắn",
    });
  }
};

exports.deleteMessage = async (req, res) => {
  try {
    const headers = authHeaders(req);
    const { messageId } = req.params;
    const resp = await api.delete(
      `/admin/support/messages/${encodeURIComponent(messageId)}`,
      { headers },
    );
    return res.json(resp.data);
  } catch (error) {
    if (error.response?.status === 401) {
      return res.status(401).json({ success: false, error: "Unauthorized" });
    }
    return res.status(error.response?.status || 500).json({
      success: false,
      error: error.response?.data?.error || "Không thể xóa tin nhắn",
    });
  }
};
