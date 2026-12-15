/*Handle the actual authentication login / register / return user operations*/

import bcrypt from "bcryptjs";
import User from "../models/User.js"; //Imports the User model we defined in models/User.js
import generateToken from "../utils/token.js";//Imports the function responsible for generating JWT tokens
import { isEmail, passwordError } from "../utils/Email&Pass_validators.js"; //Imports the functions responsible for validating email and password
import cleanUser from "../utils/CleanUser.js";//Imports the function responsible for cleaning the user object before sending it to the frontend

/**
 * req contains information sent by the frontend.
 * res is used by the backend to send a response.
 */

//POST /api/auth/register
export async function register(req, res) {
  const { name, email, password } = req.body || {};

  //checks if any required field is missing or empty
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: "Name, email and password cannot be empty" });
  }
  
  //checks if the "name" is a string, not empty, and does not exceed 50 characters
  if (typeof name !== "string" || !name.trim() || name.length > 50)
    return res.status(400).json({ success: false, message: "Name is required (max 50 characters)" });

  //use the isEmail function in Email&Pass_validators.js to validate the email format
  if (!isEmail(email))
    return res.status(400).json({ success: false, message: "Please enter a valid email" });

  //use the passwordError function in Email&Pass_validators.js to validate the password format
  const pwError = passwordError(password);
  if (pwError)
    return res.status(400).json({ success: false, message: pwError });

  //checks if the email is already in use
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    return res.status(400).json({ success: false, message: "Email already exists" });
  }

  //Hashing the password
  const passwordHash = await bcrypt.hash(password, 10);
  //Creating a new user in the database
  const user = await User.create({
    name: name,
    email: email,
    passwordHash: passwordHash
  });

  //Indicates the operation succeeded and returning the user & token to the frontend
  res.status(201).json({
    success: true,
    data: {
      user: cleanUser(user),
      token: generateToken(user._id)
    },
  });
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and password cannot be empty" });
  }

  //"+passwordHash" to include the hidden field this one time
  const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");

  //!user -> Did we find a user with this email?
  //!(await bcrypt.compare(password, user.passwordHash)) -> If the user exists, compare the entered password against the stored hash.
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(400).json({ success: false, message: "Invalid email or password" });
  }

  res.json({
    success: true,
    data: {
      user: cleanUser(user),
      token: generateToken(user._id)
    },
  });
}

// POST /api/auth/check-email
export async function checkEmail(req, res) {
  const { email } = req.body || {};
  if (!isEmail(email)) {
    return res.status(400).json({ success: false, message: "Please enter a valid email" });
  }
  const exists = await User.exists({ email: email.trim().toLowerCase() });
  res.json({ success: true, data: { exists: !!exists } });
}

// GET /api/auth/me
export async function getMe(req, res) {
  res.json({
    success: true,
    data: cleanUser(req.user)
  });
}