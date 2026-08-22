const { Schema, model } = require("mongoose");

const bookingSchema = new Schema({
  user: {
     type: Schema.Types.ObjectId, 
     ref: "User",
      required: true },
  court: { type: Schema.Types.ObjectId,
     ref: "Court", 
     required: true },
  date: {
    type: String, 
    required: true,
  },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  status: {
  type: String,
  enum: ["pending", "paid", "failed", "cancelled"], // ✅ 加了 cancelled
  default: "pending",
},
  stripeSessionId: { type: String },
});

const Booking = model("Booking", bookingSchema);

module.exports = Booking;