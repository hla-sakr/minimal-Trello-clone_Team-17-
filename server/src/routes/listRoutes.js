
import express from "express";

// Import the functions that handle List operations.
import {
  createList,
  getLists,
  updateList,
  deleteList,
  moveList
} from "../controllers/listController.js";

// Import authentication middleware to protect List routes.
// import { auth } from "../middleware/auth.js";
import { auth } from "../middleware/authToken.js";

// Create an Express Router to organize List endpoints.
const router = express.Router();

// Create a new List inside a specific Board.
// auth checks the user before createList is executed.
router.post("/boards/:boardId/lists", auth, createList);

// Get all Lists that belong to a specific Board.
router.get("/boards/:boardId/lists", auth, getLists);

// Update the title or data of a specific List.
router.put("/lists/:id", auth, updateList);

// Delete a specific List.
router.delete("/lists/:id", auth, deleteList);

// Change the position of a List inside its Board.
router.put("/lists/:id/move", auth, moveList);

// Export the router so it can be used in app.js.
export default router;
