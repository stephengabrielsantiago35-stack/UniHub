import { Router } from "express";
import { listAssignments, createAssignment, updateAssignment, deleteAssignment } from "../controllers/assignmentController.js";
import { protect } from "../middleware/auth.js";
const r = Router();
r.get("/", protect, listAssignments);
r.post("/", protect, createAssignment);
r.put("/:id", protect, updateAssignment);
r.delete("/:id", protect, deleteAssignment);
export default r;