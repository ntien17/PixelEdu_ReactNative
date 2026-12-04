const express = require("express");
const router = express.Router();

const requireAdmin = require("../middleware/requireAdmin");
const controller = require("../controllers/adminUserController");

router.use(requireAdmin);

router.get("/", controller.getUsers);
router.get("/:id", controller.getUserById);

module.exports = router;
