const router = require("express").Router();
const jwt = require("jsonwebtoken");
const { z } = require("zod");
const { User } = require("../models");
const auth = require("../middleware/auth");
const ah = require("../utils/asyncHandler");

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });

router.post("/login", ah(async (req, res) => {
  const { email, password } = schema.parse(req.body);
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: "Wrong email or password" });
  }
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
  res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
}));

router.get("/me", auth, ah(async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  user ? res.json(user) : res.status(401).json({ message: "User not found" });
}));

// Admin changes their own name, email or password. The current password is always required.
const accountSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password"),
  name: z.string().trim().min(1).optional(),
  email: z.string().trim().email("Enter a valid email").optional(),
  newPassword: z.string().min(8, "New password must be at least 8 characters").optional(),
});
router.put("/account", auth, ah(async (req, res) => {
  const body = accountSchema.parse(req.body);
  const user = await User.findById(req.user.id);
  if (!user || !(await user.matchPassword(body.currentPassword))) return res.status(400).json({ message: "Current password is wrong" });
  if (body.email && body.email.toLowerCase() !== user.email) {
    if (await User.findOne({ email: body.email.toLowerCase() })) return res.status(400).json({ message: "That email is already used" });
    user.email = body.email;
  }
  if (body.name) user.name = body.name;
  if (body.newPassword) user.password = body.newPassword; // hashed by the model on save
  await user.save();
  res.json({ message: "Account updated", user: { id: user._id, name: user.name, email: user.email, role: user.role } });
}));

module.exports = router;
