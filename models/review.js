const { Schema, model } = require("mongoose");

const reviewSchema = new Schema(
  {
    court: {
      type: Schema.Types.ObjectId,
      ref: "Court",
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: true,
    },
  },
  { timestamps: true } // ✅ 新增，方便之后显示评论时间、依时间排序
);

const Review = model("Review", reviewSchema);
module.exports = Review;