const express = require('express');
const lessonController = require('../controllers/lessonController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', lessonController.getAllLessons);
router.get('/curriculum', lessonController.getCurriculum);
router.get('/:id', lessonController.getLessonById);
router.post('/', lessonController.createLesson);
router.patch('/:id', lessonController.updateLesson);
router.delete('/:id', lessonController.deleteLesson);

module.exports = router;