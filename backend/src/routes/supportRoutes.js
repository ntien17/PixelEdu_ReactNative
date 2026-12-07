const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const supportController = require("../controllers/supportController");

router.use(authMiddleware);

router.get("/messages", supportController.getMyMessages);
router.post("/messages", supportController.sendStudentMessage);

module.exports = router;
