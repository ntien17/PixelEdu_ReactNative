const express = require("express");
const router = express.Router();

const requireAdmin = require("../middleware/requireAdmin");
const controller = require("../controllers/adminUserController");

router.use(requireAdmin);

// Đọc dữ liệu
router.get("/", controller.getUsers);
router.get("/:id", controller.getUserById);

// Thêm và sửa
router.post("/", controller.createUser);
router.patch("/:id", controller.updateUser);
router.patch("/:id/password", controller.resetUserPassword);

// Khóa / Mở khóa
router.patch("/:id/lock", controller.lockUser);
router.patch("/:id/unlock", controller.unlockUser);

// Xóa vĩnh viễn
router.delete("/:id", controller.deleteUser);

module.exports = router;
