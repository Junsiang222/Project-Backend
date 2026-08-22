// controllers/user.js
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

// 查找用户 by email
const getUserByEmail = async (email) => {
  return await User.findOne({ email });
};

// 登录
const login = async (email, password) => {
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error("Invalid email or password");
  }

  const passwordMatch = bcrypt.compareSync(password, user.password);
  if (!passwordMatch) {
    throw new Error("Invalid email or password");
  }

  // 生成 JWT
  const token = jwt.sign(
    {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET, // 你需要在 .env 文件里设置 JWT_SECRET
    { expiresIn: 60 * 60 * 8 } // 8 小时过期
  );

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token,
  };
};

// 注册
const signup = async (name, email, password) => {
  const existing = await User.findOne({ email });
  if (existing) {
    throw new Error("Email already exists, please login");
  }

  const hashed = bcrypt.hashSync(password, 10);
  const newUser = new User({ name, email, password: hashed });
  await newUser.save();

  const token = jwt.sign(
    {
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: 60 * 60 * 8 }
  );

  return {
    _id: newUser._id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    token,
  };
};

module.exports = { login, signup, getUserByEmail };
