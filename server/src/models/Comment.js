import mongoose from "mongoose";
const { Schema } = mongoose;

const commentSchema = new Schema(
  {
    card: { type: Schema.Types.ObjectId, ref: "Card", required: true, index: true },
    board: { type: Schema.Types.ObjectId, ref: "Board", required: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true },
    edited: { type: Boolean, default: false },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// creates a Mongoose model called "Comment" using the schema above
export default mongoose.model("Comment", commentSchema);