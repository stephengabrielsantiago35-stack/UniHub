import { Router } from "express";
import { listEvents, createEvent, rsvpEvent } from "../controllers/eventController.js";
import { protect } from "../middleware/auth.js";
const r = Router();
r.get("/", listEvents);
r.post("/", protect, createEvent);
r.post("/:id/rsvp", protect, rsvpEvent);
export default r;