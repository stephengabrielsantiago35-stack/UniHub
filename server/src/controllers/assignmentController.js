import Assignment from "../models/Assignment.js";
export const listAssignments = async (req, res) => res.json(await Assignment.find({ owner: req.user.id }).sort("dueDate"));
export const createAssignment = async (req, res) => res.status(201).json(await Assignment.create({ ...req.body, owner: req.user.id }));
export const updateAssignment = async (req, res) => {
  const a = await Assignment.findOneAndUpdate({ _id: req.params.id, owner: req.user.id }, req.body, { new: true });
  if (!a) return res.status(404).json({ message: "Not found" });
  res.json(a);
};
export const deleteAssignment = async (req, res) => {
  const a = await Assignment.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
  if (!a) return res.status(404).json({ message: "Not found" });
  res.json({ message: "Deleted" });
};