import { Router } from "express";
import { auth } from "../middleware/authToken.js";
import { requireBoardMember } from "../middleware/boardAccess.js";
import {
    createLabel, updateLabel, deleteLabel,
    addCardMember, removeCardMember, setDueDate, // add and remove were missing from the import statement
    addCardLabel, removeCardLabel
} from "../controllers/cardDetailsController.js";
const router = Router();


router.post("/boards/:boardId/labels", auth, requireBoardMember, createLabel);
router.put("/boards/:boardId/labels/:labelId", auth, requireBoardMember, updateLabel);
router.delete("/boards/:boardId/labels/:labelId", auth, requireBoardMember, deleteLabel);

//Card routes: no requireBoardMember, because the URL has a card id (not a board id).
//The controller checks the board itself
router.post("/cards/:id/members/:userId", auth, addCardMember);
router.delete("/cards/:id/members/:userId", auth, removeCardMember);
router.put("/cards/:id/due", auth, setDueDate);
router.post("/cards/:id/labels/:labelId", auth, addCardLabel);
router.delete("/cards/:id/labels/:labelId", auth, removeCardLabel);
export default router;