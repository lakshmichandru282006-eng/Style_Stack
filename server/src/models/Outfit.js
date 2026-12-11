import mongoose from "mongoose";
const outfitSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true },
  occasion: { type: String, default: "Everyday" },
  itemIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Item" }],
  favourite: { type: Boolean, default: false },
  plannedDate: { type: String, default: "" }
}, { timestamps: true });
export default mongoose.model("Outfit", outfitSchema);
