const express = require("express");
const router = express.Router();

const adminAuth = require("../middleware/adminAuth");
const lessonController = require("../controllers/lessonController");

router.use(adminAuth);

router.get("/", lessonController.index);

router.get("/create", lessonController.showCreate);
router.post("/create", lessonController.create);

router.get("/:id/edit", lessonController.showEdit);
router.post("/:id/edit", lessonController.update);

router.post("/:id/delete", lessonController.remove);

module.exports = router;
