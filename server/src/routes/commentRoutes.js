import { Router } from "express";
import {
  getComments,
  createComment,
  updateComment,
  deleteComment,
  summarizeComments,
  likeToggle,
} from "../controllers/commentController.js";
import { auth } from "../middleware/authToken.js";

const router = Router();

// comments on a card
router.get("/cards/:cardId/comments", auth, getComments);
router.post("/cards/:cardId/comments", auth, createComment);
router.post("/cards/:cardId/comments/summary", auth, summarizeComments);

// a single comment
router.put("/comments/:id", auth, updateComment);
router.delete("/comments/:id", auth, deleteComment);
router.post("/comments/:id/like", auth, likeToggle);

export default router;