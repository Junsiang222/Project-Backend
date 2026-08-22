const express = require("express");
const router = express.Router();
const User = require("../models/user");
const { login, signup } = require("../controllers/user");
const bcrypt = require("bcrypt");

// ✅ POST /users/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await login(email, password);
    res.status(200).send(user);
  } catch (error) {
    console.log("error:", error.message);
    res.status(400).send({ message: "Unknown error" });
  }
});

// ✅ POST /users/signup
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const user = await signup(name, email, password);
    res.status(200).send(user);
  } catch (error) {
    console.log("error:", error.message);
    res.status(400).send({ message: "Unknown error" });
  }
});

// ✅ GET /users （取得所有用户）
router.get("/", async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json(users);
  } catch (error) {
    console.error("Error fetching users:", error.message);
    res.status(500).json({ message: "Failed to get users" });
  }
});
router.delete("/:id", async (req, res) => {
  try {
    const userId = req.params.id;
    const deletedUser = await User.findByIdAndDelete(userId);
    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete user" });
  }
});

// PUT /users/:id
router.put("/:id", async (req, res) => {
  try {
    const { name, password } = req.body;
    const userId = req.params.id;

    const updateData = {};
    if (name) updateData.name = name;
    if (password) updateData.password = bcrypt.hashSync(password, 10); // 明文存储

    const updatedUser = await User.findByIdAndUpdate(userId, updateData);

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update user" });
  }
});
// ✅ 获取单个用户
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
