//Member(2) - Hla
/*A notification shown in the bell of the navbar ("X added you to the board / workspace Y")*/
import mongoose from "mongoose";
const { Schema } = mongoose;

const notificationSchema = new Schema(
  {
    recipient: { type: Schema.Types.ObjectId, ref: "User", required: true }, // who sees it
    actor: { type: Schema.Types.ObjectId, ref: "User", required: true },     // who did the action
    type: { type: String, enum: ["board:added", "workspace:added"], default: "board:added" },
    // only one of these two is set, depending on the type
    board: {
      type: Schema.Types.ObjectId,
      ref: "Board",
      required: function () { return this.type === "board:added"; },
    },
    workspace: {
      type: Schema.Types.ObjectId,
      ref: "Workspace",
      required: function () { return this.type === "workspace:added"; },
    },
    read: { type: Boolean, default: false },
  
  },
  { timestamps: true }
);

//the bell always asks: "my notifications, newest first"
notificationSchema.index({ recipient: 1, createdAt: -1 });

export default mongoose.model("Notification", notificationSchema);