import { Router } from "express";
import auth from "../middleware/auth.js";
import Outfit from "../models/Outfit.js";
import Item from "../models/Item.js";
const router = Router();
router.use(auth);
router.get("/", async (req, res) => res.json(await Outfit.find({ user: req.userId }).populate("itemIds").sort({ createdAt: -1 })));
router.post("/", async (req, res) => {
  const ids = req.body.itemIds || [];
  const count = await Item.countDocuments({ _id: { $in: ids }, user: req.userId });
  if (!ids.length || count !== ids.length) return res.status(400).json({ message: "Choose clothing items from your wardrobe." });
  const outfit = await Outfit.create({ user: req.userId, name: req.body.name || "My outfit", occasion: req.body.occasion || "Everyday", itemIds: ids, plannedDate: req.body.plannedDate || "" });
  res.status(201).json(await outfit.populate("itemIds"));
});
router.patch("/:id", async (req, res) => {
  const current = await Outfit.findOne({ _id: req.params.id, user: req.userId });
  if (!current) return res.status(404).json({ message: "Outfit not found." });
  const updates = {};
  for (const key of ["name", "occasion", "plannedDate", "favourite"]) {
    if (Object.prototype.hasOwnProperty.call(req.body, key)) updates[key] = req.body[key];
  }
  if (Object.prototype.hasOwnProperty.call(req.body, "itemIds")) {
    const ids = Array.isArray(req.body.itemIds) ? req.body.itemIds : [];
    const count = await Item.countDocuments({ _id: { $in: ids }, user: req.userId });
    if (!ids.length || count !== ids.length) return res.status(400).json({ message: "Choose valid clothing items from your wardrobe." });
    updates.itemIds = ids;
  }
  const outfit = await Outfit.findOneAndUpdate({ _id: req.params.id, user: req.userId }, updates, { new: true, runValidators: true }).populate("itemIds");
  res.json(outfit);
});
router.delete("/:id", async (req, res) => {
  const outfit = await Outfit.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!outfit) return res.status(404).json({ message: "Outfit not found." });
  res.json({ message: "Outfit deleted." });
});
export default router;
