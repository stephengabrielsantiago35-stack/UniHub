import Resource from "../models/Resource.js";
export const listResources = async (_req, res) => res.json(await Resource.find().populate("uploadedBy", "name").sort("-createdAt"));
export const createResource = async (req, res) => res.status(201).json(await Resource.create({ ...req.body, uploadedBy: req.user.id }));