const Notification = require("../models/notification");

// GET /notifications -> 根据登入的 user 拿回自己的通知（admin 拿 forAdmin 的）
const getMyNotifications = async (req, res) => {
  try {
    const isAdmin = req.user.role === "admin";

    const query = isAdmin
      ? { forAdmin: true }
      : { recipient: req.user._id };

    const notifications = await Notification.find(query)
      .populate({
        path: "booking",
        populate: { path: "court", select: "name" },
      })
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).send(notifications);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Failed to fetch notifications" });
  }
};

// PATCH /notifications/:id/read -> 标记单个已读
const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );
    if (!notification) {
      return res.status(404).send({ message: "Notification not found" });
    }
    res.status(200).send(notification);
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Failed to update notification" });
  }
};

// PATCH /notifications/read-all -> 全部标记已读
const markAllAsRead = async (req, res) => {
  try {
    const isAdmin = req.user.role === "admin";
    const query = isAdmin
      ? { forAdmin: true, isRead: false }
      : { recipient: req.user._id, isRead: false };

    await Notification.updateMany(query, { isRead: true });
    res.status(200).send({ message: "All marked as read" });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Failed to update notifications" });
  }
};

module.exports = { getMyNotifications, markAsRead, markAllAsRead };