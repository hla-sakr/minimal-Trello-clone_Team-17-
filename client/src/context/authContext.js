/*
Concept: React state normally lives in one component. But the navbar,
the profile page and the guards all need "the current user". 
Context is a shared box any component can read without passing props down through every level.
*/

//global box accessible to all components inside its provider.

import { createContext } from "react";

export const AuthContext = createContext(null);