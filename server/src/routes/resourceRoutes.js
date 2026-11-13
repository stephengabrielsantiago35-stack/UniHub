import { Router } from "express";
import { listResources, createResource } from "../controllers/resourceController.js";
import { protect } from "../middleware/auth.js";
const r = Router();
r.get("/", listResources);
r.post("/", protect, createResource);
export default r;