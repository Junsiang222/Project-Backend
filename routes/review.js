const express = require("express");
const router = express.Router();
const { createReview, getReviewsByCourt, deleteReview } = require("../controllers/review");

// 获取某个球馆的所有评论
router.get("/court/:courtId", async (req, res) => {
  try {
    const reviews = await getReviewsByCourt(req.params.courtId);
    res.status(200).json(reviews);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 创建评论
router.post("/", async (req, res) => {
  try {
    console.log("📩 Received review data:", req.body);
    const review = await createReview(req.body);
    res.status(201).json(review);
  } catch (err) {
    console.error("❌ Error creating review:", err); 
    res.status(400).json({ message: err.message });
  }
});

// 删除评论
router.delete("/:id", async (req, res) => {
  try {
    await deleteReview(req.params.id);
    res.status(200).json({ message: "Review deleted" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
