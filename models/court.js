const { Schema, model } = require("mongoose");

const courtSchema = new Schema({
  name: { type: String, required: true },
  location: { type: String, required: true },
  price: { type: Number, required: true },
  openTime: { type: String, default: "08:00" },
  closeTime: { type: String, default: "22:00" },
  image: { type: String, default: "" }, // 存图片的路径
});

const Court = model("Court", courtSchema);
module.exports = Court;