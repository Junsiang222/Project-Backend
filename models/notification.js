const { Schema, model } = require("mongoose");

const notificationSchema = new Schema(
  {
    // 收件人：如果是 admin 广播通知，recipient 留空，forAdmin = true
    recipient: { type: Schema.Types.ObjectId, ref: "User", default: null },
    forAdmin: { type: Boolean, default: false },
    booking: { type: Schema.Types.ObjectId, ref: "Booking" },
    type: {
      type: String,
      enum: ["booking_paid", "booking_cancelled"],
      required: true,
    },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Notification = model("Notification", notificationSchema);

module.exports = Notification;