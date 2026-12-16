import { createContext } from "react";

// Lets the card tile read the board's labels and people
// without passing them through every component in between
export const BoardLabelsContext = createContext({ labels: [], members: [] });