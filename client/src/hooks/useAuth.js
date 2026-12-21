/**
 * create a reusable function called useAuth()
 * Now components only need to import this file only to use auth values in 
 * AuthProvider.jsx
 */

import { useContext } from "react"; //useContext allows a component to read values from a Context Provider
import { AuthContext } from "../context/authContext";

export default function useAuth() {
  //Retrieves the value provided by: <AuthContext.Provider />
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}

//AuthContext is the shared box. To read it, a component needs useContext and the box itself:
//Problem If the Navbar, ProfilePage, LoginPage,
//         and route guards all do this, you repeat those imports everywhere.
// import { useContext } from "react";
// import { AuthContext } from "../context/authContext";
// const { user, logout } = useContext(AuthContext);

// Solution: create a custom hook that does the imports for you.With the shortcut
// import useAuth from "../hooks/useAuth";
// const { user, logout } = useAuth();

// One import, one line. Same result.