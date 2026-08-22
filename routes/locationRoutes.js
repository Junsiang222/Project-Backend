const express = require("express");
const router = express.Router();

// Import controller functions
const {
  getLocations,
  getLocation,
  addNewLocation,
  updateLocation,
  deleteLocation,
} = require("../controllers/location");

/*
  GET /locations          Get all locations
  GET /locations/:id      Get single location
  POST /locations         Add new location
  PUT /locations/:id      Update location
  DELETE /locations/:id   Delete location
*/

// ✅ Get all locations
router.get("/", async (req, res) => {
  try {
    const locations = await getLocations();
    res.status(200).send(locations);
  } catch (error) {
    console.log(error);
    res.status(400).send({ message: "Unknown error" });
  }
});

// ✅ Get single location
router.get("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const location = await getLocation(id);
    res.status(200).send(location);
  } catch (error) {
    console.log(error);
    res.status(400).send({ message: "Unknown error" });
  }
});

// ✅ Add new location
router.post("/", async (req, res) => {
  try {
    const name = req.body.name;
    const newLocation = await addNewLocation(name);
    res.status(200).send(newLocation);
  } catch (error) {
    console.log(error);
    res.status(400).send({ message: "Unknown error" });
  }
});

// ✅ Update location
router.put("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const name = req.body.name;
    const updatedLocation = await updateLocation(id, name);
    res.status(200).send(updatedLocation);
  } catch (error) {
    console.log(error);
    res.status(400).send({ message: "Unknown error" });
  }
});

// ✅ Delete location
router.delete("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    await deleteLocation(id);
    res.status(200).send({
      message: `Location #${id} has been deleted`,
    });
  } catch (error) {
    console.log(error);
    res.status(400).send({ message: "Unknown error" });
  }
});

module.exports = router;
