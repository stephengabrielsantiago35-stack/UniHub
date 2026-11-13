import StudyGroup from "../models/StudyGroup.js";

export const listGroups = async (req, res) => {
  const groups = await StudyGroup.find().populate("owner", "name").populate("members", "name");
  res.json(groups);
};
export const createGroup = async (req, res) => {
  const g = await StudyGroup.create({ ...req.body, owner: req.user.id, members: [req.user.id] });
  res.status(201).json(g);
};
export const joinGroup = async (req, res) => {
  const g = await StudyGroup.findById(req.params.id);
  if (!g) return res.status(404).json({ message: "Not found" });
  if (!g.members.includes(req.user.id)) g.members.push(req.user.id);
  await g.save();
  res.json(g);
};
export const leaveGroup = async (req, res) => {
  const g = await StudyGroup.findById(req.params.id);
  if (!g) return res.status(404).json({ message: "Not found" });
  g.members = g.members.filter((m) => m.toString() !== req.user.id);
  await g.save();
  res.json(g);
};