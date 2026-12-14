/*Define the structure of a User document in MongoDB*/

import mongoose from "mongoose";
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    //Google users have no password so added googleId and make the password required only when there is no googleId
    passwordHash: {
      type: String,
      required: function () { return !this.googleId; },
      select: false,
    },
    googleId: { type: String, default: "" },
    avatar: { type: String, default: "" },
  },
  { timestamps: true } //Mongo adds createdAt and updatedAt automatically
);

//creates a Mongoose model called "User" using the schema defined
export default mongoose.model("User", userSchema);