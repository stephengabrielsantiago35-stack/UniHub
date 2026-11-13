import User from "../models/User.js";
import jwt from "jsonwebtoken";

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

export const register = async (req, res) => {
  try {
    const { name, email, password, university, course } = req.body;
    if (await User.findOne({ email })) return res.status(400).json({ message: "Email already in use" });
    const user = await User.create({ name, email, password, university, course });
    res.status(201).json({ _id: user._id, name: user.name, email: user.email, token: sign(user._id) });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) return res.status(401).json({ message: "Invalid credentials" });
    res.json({ _id: user._id, name: user.name, email: user.email, token: sign(user._id) });
  } catch (e) { res.status(500).json({ message: e.message }); }
};

export const me = async (req, res) => {
  const u = await User.findById(req.user.id).select("-password");
  res.json(u);
};