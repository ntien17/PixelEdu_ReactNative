const express = require("express");
const router = express.Router();

const requireAdmin = require("../middleware/requireAdmin");
const lessonController = require("../controllers/lessonController");

// Tất cả API trong nhóm này phải có JWT hợp lệ và role admin.
router.use(requireAdmin);

router.get("/", lessonController.getAllLessons);
router.get("/curriculum", lessonController.getCurriculum);
router.get("/:id", lessonController.getLessonById);
router.post("/", lessonController.createLesson);
router.post("/:id/duplicate", lessonController.duplicateLesson);
router.patch("/:id", lessonController.updateLesson);
router.delete("/:id", lessonController.deleteLesson);

module.exports = router;
