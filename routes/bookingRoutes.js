const express = require("express");
const router = express.Router();
const {
  getBookings,
  getBooking,
  addBooking,
  updateBooking,
  deleteBooking,
  getBookingsByCourt,
  getMyBookings, // ✅ 新增
} = require("../controllers/booking");
const { isAdmin, isValidUser } = require("../middleware/auth");
const Notification = require("../models/notification");

// ✅ 新增：登录用户获取自己的所有预订（必须放在 /:id 前面，不然会被 /:id 抢走）
router.get("/mine", isValidUser, async (req, res) => {
  try {
    const bookings = await getMyBookings(req.user._id);
    res.status(200).json(bookings);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 管理员：获取所有预订
router.get("/", isAdmin, async (req, res) => {
  try {
    const bookings = await getBookings();
    res.status(200).json(bookings);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 登录用户：获取单个预订
router.get("/:id", isValidUser, async (req, res) => {
  try {
    const booking = await getBooking(req.params.id);
    res.status(200).json(booking);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 登录用户：新增预订
router.post("/", isValidUser, async (req, res) => {
  try {
    const { user, court, startTime, endTime, date } = req.body;
    const booking = await addBooking(user, court, startTime, endTime, date);
    res.status(201).json(booking);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 管理员：更新预订
router.put("/:id", isAdmin, async (req, res) => {
  try {
    const updated = await updateBooking(req.params.id, req.body);
    res.status(200).json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 管理员：删除（取消）预订
router.delete("/:id", isAdmin, async (req, res) => {
  try {
    const cancelled = await deleteBooking(req.params.id);

    // ✅ 防呆：如果 court 或 user 已经被删除，populate 会是 null
    if (cancelled.user && cancelled.court) {
      await Notification.create({
        recipient: cancelled.user._id,
        booking: cancelled._id,
        type: "booking_cancelled",
        message: `Your booking for ${cancelled.court.name} on ${cancelled.date} (${cancelled.startTime} - ${cancelled.endTime}) has been cancelled by admin.`,
      });
    }

    res.status(200).json(cancelled);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 根据球场ID + 日期获取所有 booking（避免不同用户同日冲突）
router.get("/court/:courtId", async (req, res) => {
  try {
    const { courtId } = req.params;
    const { date } = req.query;

    const filter = {
      court: courtId,
      status: { $nin: ["cancelled", "failed"] },
    };
    if (date) {
      filter.date = date;
    }

    const bookings = await getBookingsByCourt(filter);
    res.status(200).json(bookings);
  } catch (error) {
    console.error("Error fetching bookings for court:", error);
    res.status(500).json({ message: "Failed to fetch bookings for this court" });
  }
});

module.exports = router;