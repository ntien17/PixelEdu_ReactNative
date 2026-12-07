const express = require("express");
const leaderboardController = require("../controllers/leaderboardController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/lessons", leaderboardController.getLessonsLeaderboard);
router.get("/games", leaderboardController.getGamesLeaderboard);

module.exports = router;
