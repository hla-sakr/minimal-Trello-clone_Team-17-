import { Router } from "express";
import { auth } from "../middleware/authToken.js";
import * as ws from "../controllers/workspaceController.js";

const router = Router();

router.get("/", auth, ws.getWorkspaces);

router.get("/:id", auth, ws.getWorkspace);
router.patch("/:id", auth, ws.renameWorkspace);
router.post("/:id/boards", auth, ws.createWorkspaceBoard);
router.put("/:id/boards/:boardId", auth, ws.addExistingBoard);
router.delete("/:id/boards/:boardId", auth, ws.removeExistingBoard);
router.get("/:id/members", auth, ws.getWorkspaceMembers);
router.post("/:id/members", auth, ws.addWorkspaceMember);
router.delete("/:id/members/:userId", auth, ws.removeWorkspaceMember);

export default router;