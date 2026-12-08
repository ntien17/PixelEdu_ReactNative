const express = require("express");
const router = express.Router();

const requireAdmin = require("../middleware/requireAdmin");
const supportController = require("../controllers/supportController");

router.use(requireAdmin);

router.get("/conversations", supportController.getAdminConversations);
router.get("/conversations/:userId", supportController.getAdminConversationDetail);
router.post("/conversations/:userId/messages", supportController.sendAdminReply);
router.patch("/messages/:messageId", supportController.editAdminMessage);
router.post("/messages/:messageId/recall", supportController.recallAdminMessage);
router.delete("/messages/:messageId", supportController.deleteAdminMessage);

module.exports = router;
