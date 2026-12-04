const express = require("express");
const router = express.Router();

const requireAdmin = require("../middleware/requireAdmin");
const lessonController = require("../controllers/lessonController");

router.use(requireAdmin);

// Danh sách bài học
router.get("/", lessonController.getAllLessons);

// Chi tiết bài học
router.get("/:id", lessonController.getLessonById);

// Thêm bài học
router.post("/", lessonController.createLesson);

// Cập nhật bài học
router.put("/:id", lessonController.updateLesson);

// Xóa bài học
router.delete("/:id", lessonController.deleteLesson);

module.exports = router;
