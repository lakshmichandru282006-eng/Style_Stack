import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { v2 as cloudinary } from "cloudinary";
import auth from "../middleware/auth.js";
import Item from "../models/Item.js";

const router = Router();
const cloudinaryEnabled = Boolean(process.env.CLOUDINARY_URL || (
  process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
));
if (cloudinaryEnabled && !process.env.CLOUDINARY_URL) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
}

const uploadDir = path.resolve("uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const storage = cloudinaryEnabled ? multer.memoryStorage() : multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${path.extname(file.originalname).toLowerCase()}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 6 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) return cb(new Error("Please upload an image file."));
    cb(null, true);
  }
});

function uploadToCloudinary(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "style-stack/wardrobe", resource_type: "image" },
      (error, result) => error ? reject(error) : resolve(result)
    );
    stream.end(buffer);
  });
}

router.use(auth);
router.get("/", async (req, res) => {
  try { res.json(await Item.find({ user: req.userId }).sort({ createdAt: -1 })); }
  catch { res.status(500).json({ message: "Could not load wardrobe items." }); }
});

router.post("/", upload.single("photo"), async (req, res) => {
  let imageUrl = "";
  let imagePublicId = "";
  try {
    if (!req.file) return res.status(400).json({ message: "Choose a clothing photo." });

    if (cloudinaryEnabled) {
      const uploaded = await uploadToCloudinary(req.file.buffer);
      imageUrl = uploaded.secure_url;
      imagePublicId = uploaded.public_id;
    } else {
      // Local development fallback. On deployed hosts, configure Cloudinary for durable image storage.
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const item = await Item.create({
      user: req.userId,
      name: req.body.name || req.file.originalname,
      category: req.body.category || "Tops",
      color: req.body.color,
      occasion: req.body.occasion,
      folder: req.body.folder,
      imageUrl,
      imagePublicId
    });
    res.status(201).json(item);
  } catch (err) {
    if (imagePublicId) cloudinary.uploader.destroy(imagePublicId).catch(() => {});
    res.status(500).json({ message: err.message || "Could not save clothing item." });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const allowed = {};
    for (const key of ["name", "category", "color", "occasion", "folder"]) {
      if (Object.prototype.hasOwnProperty.call(req.body, key)) allowed[key] = req.body[key];
    }
    const item = await Item.findOneAndUpdate({ _id: req.params.id, user: req.userId }, allowed, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: "Item not found." });
    res.json(item);
  } catch { res.status(500).json({ message: "Could not update clothing item." }); }
});

router.delete("/:id", async (req, res) => {
  try {
    const item = await Item.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!item) return res.status(404).json({ message: "Item not found." });
    if (item.imagePublicId && cloudinaryEnabled) {
      await cloudinary.uploader.destroy(item.imagePublicId).catch(() => {});
    } else if (item.imageUrl?.startsWith("/uploads/")) {
      fs.unlink(path.resolve(uploadDir, path.basename(item.imageUrl)), () => {});
    }
    res.json({ message: "Clothing item removed." });
  } catch { res.status(500).json({ message: "Could not remove clothing item." }); }
});

export default router;
