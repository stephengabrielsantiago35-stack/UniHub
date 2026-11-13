import Post from "../models/Post.js";
export const listPosts = async (_req, res) => res.json(await Post.find().populate("author", "name").sort("-createdAt"));
export const createPost = async (req, res) => res.status(201).json(await Post.create({ ...req.body, author: req.user.id }));
export const replyPost = async (req, res) => {
  const p = await Post.findById(req.params.id);
  if (!p) return res.status(404).json({ message: "Not found" });
  p.replies.push({ author: req.user.id, body: req.body.body });
  await p.save();
  res.json(p);
};