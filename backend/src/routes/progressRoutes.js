const express = require('express');

const progressController = require('../controllers/progressController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', progressController.getMyProgress);
router.post('/', progressController.saveProgress);
router.get('/attempts', progressController.getMyAttempts);
router.get('/summary', progressController.getProgressSummary);
router.get('/achievements', progressController.getMyAchievements);

module.exports = router;
