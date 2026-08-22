const Booking = require("../models/booking");

// ======================================================
// 获取所有预订（管理员）
// ======================================================

const getBookings = async () => {
  return await Booking.find()
    .populate("user", "name email")
    .populate("court", "name location price image")
    .sort({ date: -1 });
};

// ======================================================
// 获取单个预订（用户或管理员）
// ======================================================

const getBooking = async (id) => {
  const booking = await Booking.findById(id)
    .populate("user", "name email")
    .populate("court", "name location price image");

  if (!booking) {
    throw new Error("Booking not found");
  }

  return booking;
};

// ======================================================
// 新增预订（用户）
// ======================================================

const addBooking = async (
  user,
  court,
  startTime,
  endTime,
  date
) => {

  // 检查同一个 Court、同一天、时间是否冲突
  const conflict = await Booking.findOne({
    court,
    date,

    // cancelled / failed 不算占用
    status: {
      $nin: ["cancelled", "failed"],
    },

    $or: [
      {
        startTime: { $lt: endTime },
        endTime: { $gt: startTime },
      },
    ],
  });

  if (conflict) {
    throw new Error(
      "This time slot has already been booked for this court on this date"
    );
  }

  // 创建 Booking
  const newBooking = new Booking({
    user,
    court,
    startTime,
    endTime,
    date,
    status: "pending",
  });

  await newBooking.save();

  return newBooking;
};

// ======================================================
// 更新预订（管理员）
// ======================================================

const updateBooking = async (id, data) => {

  const updated = await Booking.findByIdAndUpdate(
    id,
    data,
    {
      new: true,
    }
  )
    .populate("user", "name email")
    .populate("court", "name location price image");

  if (!updated) {
    throw new Error("Booking not found");
  }

  return updated;
};

// ======================================================
// 删除预订（管理员）
// ======================================================
// 不真正删除 DB
// 只是改成 cancelled
// ======================================================

const deleteBooking = async (id) => {

  const cancelled = await Booking.findByIdAndUpdate(
    id,
    {
      status: "cancelled",
    },
    {
      new: true,
    }
  )
    .populate("user", "name email")
    .populate("court", "name location price image");

  if (!cancelled) {
    throw new Error("Booking not found");
  }

  return cancelled;
};

// ======================================================
// 根据 Court 获取 Booking
// ======================================================

const getBookingsByCourt = async (filter) => {

  return await Booking.find(filter)
    .populate("user", "name email")
    .populate("court", "name location price image");
};

// ======================================================
// 获取目前登入用户自己的 Booking
// ======================================================
// cancelled / failed 不显示
// Court 已经被删除的 Booking 也不显示
// ======================================================

const getMyBookings = async (userId) => {

  const bookings = await Booking.find({
    user: userId,

    // 不显示已经取消或付款失败的 Booking
    status: {
      $nin: ["cancelled", "failed"],
    },

  })
    .populate(
      "court",
      "name location price image"
    )
    .sort({
      createdAt: -1,
    });

  // 如果 Admin 已经把 Court 删除
  // booking.court 会变成 null
  // 这种 Booking 也不显示给 User

  const validBookings = bookings.filter(
    (booking) => booking.court !== null
  );

  return validBookings;
};

// ======================================================
// Export
// ======================================================

module.exports = {
  getBookings,
  getBooking,
  addBooking,
  updateBooking,
  deleteBooking,
  getBookingsByCourt,
  getMyBookings,
};