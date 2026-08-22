const Court = require("../models/court");

const getAllCourts = async (location = "") => {
  const query = location ? { location } : {};
  const courts = await Court.find(query).sort({ createdAt: -1 });
  return courts;
};

const getCourtById = async (id) => {
  const court = await Court.findById(id);
  if (!court) throw new Error("Court not found");
  return court;
};

// ✅ 加了 image
const createCourt = async ({ name, location, price, openTime, closeTime, image }) => {
  const newCourt = new Court({
    name,
    location,
    price,
    openTime,
    closeTime,
    image,
  });

  await newCourt.save();
  return newCourt;
};

// ✅ 加了 image，而且只有真的有新图片时才更新这个欗位
const updateCourt = async (id, name, location, price, openTime, closeTime, image) => {
  const updateData = { name, location, price, openTime, closeTime };
  if (image) updateData.image = image; // 没上传新图片就不动原本的图片

  const updatedCourt = await Court.findByIdAndUpdate(id, updateData, { new: true });

  if (!updatedCourt) throw new Error("Court not found");
  return updatedCourt;
};

const deleteCourt = async (id) => {
  const deletedCourt = await Court.findByIdAndDelete(id);
  if (!deletedCourt) throw new Error("Court not found");
  return deletedCourt;
};

module.exports = {
  getAllCourts,
  getCourtById,
  createCourt,
  updateCourt,
  deleteCourt,
};