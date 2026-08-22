const Location = require("../models/location");

// 获取所有地点
const getLocations = async () => {
  const locations = await Location.find().sort({ _id: -1 });
  return locations;
};

// 获取单个地点
const getLocation = async (id) => {
  const location = await Location.findById(id);
  return location;
};

// 新增地点
const addNewLocation = async (name) => {
  const newLocation = new Location({ name });
  await newLocation.save();
  return newLocation;
};

// 更新地点
const updateLocation = async (id, name) => {
  const updatedLocation = await Location.findByIdAndUpdate(
    id,
    { name },
    { new: true }
  );
  return updatedLocation;
};

// 删除地点
const deleteLocation = async (id) => {
  return await Location.findByIdAndDelete(id);
};

module.exports = {
  getLocations,
  getLocation,
  addNewLocation,
  updateLocation,
  deleteLocation,
};
