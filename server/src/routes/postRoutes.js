import { Router } from "express";
import { listPosts, createPost, replyPost } from "../controllers/postController.js";
import { protect } from "../middleware/auth.js";
const r = Router();
r.get("/", listPosts);
r.post("/", protect, createPost);
r.post("/:id/reply", protect, replyPost);
export default r;