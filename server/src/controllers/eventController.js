import Event from "../models/Event.js";
export const listEvents = async (_req, res) => res.json(await Event.find().populate("createdBy", "name").sort("date"));
export const createEvent = async (req, res) => res.status(201).json(await Event.create({ ...req.body, createdBy: req.user.id }));
export const rsvpEvent = async (req, res) => {
  const e = await Event.findById(req.params.id);
  if (!e) return res.status(404).json({ message: "Not found" });
  if (!e.attendees.includes(req.user.id)) e.attendees.push(req.user.id);
  await e.save();
  res.json(e);
};