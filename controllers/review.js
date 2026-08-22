const Review = require("../models/review");

// 创建评论
const createReview = async (data) => {
  const review = new Review(data);
  await review.save();
  // ✅ 立即 populate user name
  await review.populate("user", "name");  //populate =帮我把这个评论对象的 user 字段展开成完整的 user 对象，但只要 name 这个字段就好。
  return review;
};


// 获取特定球馆的评论
const getReviewsByCourt = async (courtId) => {
  return await Review.find({ court: courtId }).populate("user", "name");
};

// 删除评论
const deleteReview = async (id) => {
  await Review.findByIdAndDelete(id);
};  

module.exports = { createReview, getReviewsByCourt, deleteReview };
