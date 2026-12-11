import mongoose from "mongoose";
const itemSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  color: { type: String, default: "Not specified" },
  occasion: { type: String, default: "Everyday" },
  folder: { type: String, default: "" },
  imageUrl: { type: String, required: true },
  imagePublicId: { type: String, default: "" }
}, { timestamps: true });
export default mongoose.model("Item", itemSchema);
