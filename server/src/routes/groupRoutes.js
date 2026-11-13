import { Router } from "express";
import { listGroups, createGroup, joinGroup, leaveGroup } from "../controllers/groupController.js";
import { protect } from "../middleware/auth.js";
const r = Router();
r.get("/", listGroups);
r.post("/", protect, createGroup);
r.post("/:id/join", protect, joinGroup);
r.post("/:id/leave", protect, leaveGroup);
export default r;