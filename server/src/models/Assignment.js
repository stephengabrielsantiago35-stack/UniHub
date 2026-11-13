import mongoose from "mongoose";
const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  module: { type: String, default: "" },
  dueDate: { type: Date, required: true },
  notes: { type: String, default: "" },
  status: { type: String, enum: ["todo", "in-progress", "done"], default: "todo" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
});
export default mongoose.model("Assignment", assignmentSchema);