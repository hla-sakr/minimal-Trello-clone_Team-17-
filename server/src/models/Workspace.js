import mongoose from "mongoose";
const { Schema } = mongoose;

const workspaceSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 50 },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true }, // one owned workspace per user
    members: [{ type: Schema.Types.ObjectId, ref: "User" }], // includes the owner; invites add here
    visibility: { type: String, enum: ["private", "public"], default: "private" },
  },
  { timestamps: true }
);
workspaceSchema.index({ members: 1 });

export default mongoose.model("Workspace", workspaceSchema);
