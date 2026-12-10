const express = require('express');

const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();


// Đăng ký
router.post(
  '/register',
  authController.register
);


// Đăng nhập
router.post(
  '/login',
  authController.login
);

// Làm mới phiên đăng nhập
router.post(
  '/refresh',
  authController.refresh
);

// Hồ sơ học sinh
router.get(
  '/profile',
  authMiddleware,
  authController.getProfile
);

router.patch(
  '/profile',
  authMiddleware,
  authController.updateProfile
);


module.exports = router;