const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();


// ======================================================
// Middleware
// ======================================================

app.use(cors());

app.use(express.json());


// ======================================================
// Routes
// ======================================================

const userRoutes = require("./routes/userRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const courtRoutes = require("./routes/courtRoutes");
const locationRoutes = require("./routes/locationRoutes");
const reviewRoutes = require("./routes/review");
const path = require("path");
const paymentRoutes = require("./routes/payment");


app.use("/api/users", userRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/courts", courtRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/payment", paymentRoutes);

// 让 /uploads 文件夹里的图片可以直接用网址访问
app.use("/uploads", express.static(path.join(__dirname, "uploads")));


// ======================================================
// MongoDB
// ======================================================

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");

    app.listen(
      process.env.PORT || 5123,
      () => {
        console.log(
          `Server running on port ${
            process.env.PORT || 5123
          }`
        );
      }
    );
  })
  .catch((error) => {
    console.error(
      "MongoDB connection error:",
      error
    );
  });