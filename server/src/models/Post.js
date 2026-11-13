import mongoose from "mongoose";
const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  body: { type: String, required: true },
  tags: [String],
  replies: [{ author: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, body: String, createdAt: { type: Date, default: Date.now } }],
  createdAt: { type: Date, default: Date.now },
});
export default mongoose.model("Post", postSchema);