//Member(2) - Hla
/*A notification shown in the bell of the navbar (for now: "X added you to the board Y")*/
import mongoose from "mongoose";
const { Schema } = mongoose;

const notificationSchema = new Schema(
  {
    recipient: { type: Schema.Types.ObjectId, ref: "User", required: true }, // who sees it
    actor: { type: Schema.Types.ObjectId, ref: "User", required: true },     // who did the action
    board: { type: Schema.Types.ObjectId, ref: "Board", required: true },
    type: { type: String, enum: ["board:added"], default: "board:added" },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

//the bell always asks: "my notifications, newest first"
notificationSchema.index({ recipient: 1, createdAt: -1 });

export default mongoose.model("Notification", notificationSchema);