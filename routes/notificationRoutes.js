const express = require("express");
const router = express.Router();
const { getMyNotifications, markAsRead, markAllAsRead } = require("../controllers/notification");
const { isValidUser } = require("../middleware/auth"); // 用你现有的 auth middleware，名字如果不同帮我改

router.get("/", auth, getMyNotifications);
router.patch("/:id/read", auth, markAsRead);
router.patch("/read-all", auth, markAllAsRead);

module.exports = router;