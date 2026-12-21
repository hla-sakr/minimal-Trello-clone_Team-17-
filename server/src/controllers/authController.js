/*Handle the actual authentication login / register / return user operations*/

import bcrypt from "bcryptjs";
import User from "../models/User.js"; //Imports the User model we defined in models/User.js
import generateToken from "../utils/token.js";//Imports the function responsible for generating JWT tokens
import { isEmail, passwordError } from "../utils/Email&Pass_validators.js"; //Imports the functions responsible for validating email and password
import cleanUser from "../utils/CleanUser.js";//Imports the function responsible for cleaning the user object before sending it to the frontend
import { OAuth2Client } from "google-auth-library"; //Imports the Google OAuth2 client library for verifying Google ID tokens

import Workspace from "../models/Workspace.js"; //Every new account gets a starter workspace

//creates a Google OAuth client
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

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

 //Every new user starts with one workspace, named "Trello workspace".
  //They can rename it any time from the sidebar; there is no separate "create" step.
  await Workspace.create({ name: "Trello workspace", owner: user._id, members: [user._id] }); //! for workspace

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
  if (!user || !user.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) {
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


export async function googleLogin(req, res) {

  //credential is the token sent by the frontend after the user logs in with Google
  const { credential } = req.body || {};
  if (!credential) {
    return res.status(400).json({
      success: false,
      message: "Google credential is required"
    });
  }

  // 1. Ask Google to verify the token
  let payload;
  try {
    //asks Google's authentication library to verify the token
    //If verification succeeds, Google returns a ticket object
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID, //token must be made for OUR app
    });
    //Extracts the information contained in the verified ID token
    payload = ticket.getPayload();
  } catch {
    return res.status(401).json({ success: false, message: "Invalid Google token" });
  }

  if (!payload.email_verified) {
    return res.status(400).json({ success: false, message: "Google email is not verified" });
  }

  // 2. Find the user, or create one
  const email = payload.email.toLowerCase();
  let user = await User.findOne({ email });

  // Step 4: If no account exists, create a new Google account
  if (!user) {
    user = await User.create({
      
      //Keeps only the first 50 characters Why? Because your User schema limits names to 50 characters
      name: (payload.name || email).slice(0, 50),
      email,
      avatar: payload.picture || "",
      googleId: payload.sub, // Google's unique id for this person
    });

    //Same starter workspace as a normal signup.
    await Workspace.create({ name: "Trello workspace", owner: user._id, members: [user._id] }); //!for initial startup workspace 
  }
    // Step 5: If the account is already linked to Google
    // make sure it is the SAME Google account.
  else if (user.googleId) {
      if (user.googleId !== payload.sub) {
        return res.status(401).json({
          success: false,
          message: "This account is linked to a different Google account",
        });
      }
    }
    // Step 6: If the account exists but has no googleId,
    // do NOT link it automatically.
    else {
      return res.status(409).json({
        success: false,
        message:
          "An account with this email already exists. Log in with your password.",
      });
    }


    // 3. Same response as normal login
    res.json({
      success: true,
      data: {
        user: cleanUser(user),
        token: generateToken(user._id)
      },
    });
  }