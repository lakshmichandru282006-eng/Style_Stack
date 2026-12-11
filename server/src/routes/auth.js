import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import auth from "../middleware/auth.js";
const router = Router();
const makeToken = id => jwt.sign({ id }, process.env.JWT_SECRET || "dev_secret_change_me", { expiresIn: "7d" });

router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6) return res.status(400).json({ message: "Enter your name, email and a password of at least 6 characters." });
    if (await User.findOne({ email })) return res.status(409).json({ message: "An account with this email already exists." });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
    res.status(201).json({ token: makeToken(user.id), user: { id: user.id, name: user.name, email: user.email } });
  } catch { res.status(500).json({ message: "Could not create account." }); }
});
router.post("/login", async (req, res) => {
  try {
    const user = await User.findOne({ email: (req.body.email || "").toLowerCase() });
    if (!user || !(await bcrypt.compare(req.body.password || "", user.password))) return res.status(401).json({ message: "Email or password is incorrect." });
    res.json({ token: makeToken(user.id), user: { id: user.id, name: user.name, email: user.email } });
  } catch { res.status(500).json({ message: "Could not log in." }); }
});
router.get("/me", auth, async (req, res) => {
  const user = await User.findById(req.userId).select("name email");
  if (!user) return res.status(404).json({ message: "User not found." });
  res.json({ user: { id: user.id, name: user.name, email: user.email } });
});

router.patch("/profile", auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found." });

    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const currentPassword = String(req.body.currentPassword || "");
    const newPassword = String(req.body.newPassword || "");

    if (!name || !email) return res.status(400).json({ message: "Name and email are required." });
    if (newPassword) {
      if (newPassword.length < 6) return res.status(400).json({ message: "New password must contain at least 6 characters." });
      if (!currentPassword || !(await bcrypt.compare(currentPassword, user.password))) {
        return res.status(400).json({ message: "Your current password is incorrect." });
      }
      user.password = await bcrypt.hash(newPassword, 10);
    } else if (currentPassword) {
      return res.status(400).json({ message: "Enter a new password as well, or clear the current password field." });
    }

    const emailOwner = await User.findOne({ email, _id: { $ne: user._id } });
    if (emailOwner) return res.status(409).json({ message: "That email address is already in use." });

    user.name = name;
    user.email = email;
    await user.save();
    res.json({ user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    if (err?.code === 11000) return res.status(409).json({ message: "That email address is already in use." });
    res.status(500).json({ message: "Could not update your profile." });
  }
});

export default router;
