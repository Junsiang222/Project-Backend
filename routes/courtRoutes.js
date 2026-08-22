const express = require("express");
const router = express.Router();
const { isAdmin } = require("../middleware/auth");
const upload = require("../middleware/upload"); // 新增

const {
  getAllCourts,
  getCourtById,
  createCourt,
  updateCourt,
  deleteCourt,
} = require("../controllers/court");

router.get("/", async (req, res) => {
  try {
    const { location } = req.query;
    const courts = await getAllCourts(location);
    res.status(200).send(courts);
  } catch (error) {
    console.error(error);
    res.status(400).send({ error: "Unable to fetch courts" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const court = await getCourtById(id);
    if (!court) {
      return res.status(404).send({ message: "Court not found" });
    }
    res.status(200).send(court);
  } catch (error) {
    console.error(error);
    res.status(400).send({ error: "Unable to fetch court" });
  }
});

// ✅ Add new court — 加了 upload.single("image")
router.post("/", isAdmin, upload.single("image"), async (req, res) => {
  try {
    const { name, location, price, openTime, closeTime } = req.body;

    if (!name || !price || !openTime || !closeTime) {
      return res
        .status(400)
        .send({ message: "All required fields must be filled" });
    }

    // 如果有上传文件，组出图片的网址路径
    const image = req.file ? `/uploads/${req.file.filename}` : "";

    const court = await createCourt({
      name,
      location,
      price,
      openTime,
      closeTime,
      image,
    });

    res.status(201).send(court);
  } catch (error) {
    console.error(error);
    res.status(400).send({ error: "Unable to create court" });
  }
});

// ✅ Update court — 加了 upload.single("image")
router.put("/:id", isAdmin, upload.single("image"), async (req, res) => {
  try {
    const id = req.params.id;
    const { name, location, price, openTime, closeTime } = req.body;

    if (!name || !price || !openTime || !closeTime) {
      return res
        .status(400)
        .send({ message: "All required fields must be filled" });
    }

    const image = req.file ? `/uploads/${req.file.filename}` : undefined;

    const updatedCourt = await updateCourt(
      id,
      name,
      location,
      price,
      openTime,
      closeTime,
      image
    );

    res.status(200).send(updatedCourt);
  } catch (error) {
    console.error(error);
    res.status(400).send({ error: "Unable to update court" });
  }
});

router.delete("/:id", isAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    await deleteCourt(id);
    res.status(200).send({ message: `Court with ID ${id} has been deleted` });
  } catch (error) {
    console.error(error);
    res.status(400).send({ error: "Unable to delete court" });
  }
});

module.exports = router;