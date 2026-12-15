/*Define the structure of a User document in MongoDB*/

// name:	User's full name
// email:	User's email address
// passwordHash:	Hashed password
// googleId:	Google account identifier
// avatar:	Profile picture URL
// _id:	Automatically generated MongoDB identifier

import mongoose from "mongoose";
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true
    },

    // For a normal registration: googleId = "";
    // Therefore:
    // !this.googleId 
    // returns true
    passwordHash: {
      type: String,
      //This is conditional validation
      //It means that the password hash is required only when the user does not have a Google ID
      required: function () {
        return !this.googleId;
      },
      select: false,
    },
    googleId: {
      type: String,
      default: ""
    }, //<----- has nothing as default value

    avatar: {
      type: String,
      default: ""
    },
  },
  { timestamps: true } //Mongo adds createdAt and updatedAt automatically
);

//creates a Mongoose model called "User" using the schema defined
export default mongoose.model("User", userSchema);