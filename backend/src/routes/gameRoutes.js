const express = require("express");
const gameController = require("../controllers/gameController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.get("/questions", gameController.getGameQuestions);
router.get("/my-scores", gameController.getMyScores);
router.post("/scores", gameController.saveGameScore);

module.exports = router;
