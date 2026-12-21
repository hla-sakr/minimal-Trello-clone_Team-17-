//Member(2) - Hla
//Define the notification endpoints and connect them to their controller functions
import { Router } from "express";
import { auth } from "../middleware/authToken.js";
import { getNotifications, markRead, markAllRead } from "../controllers/notificationController.js";

const router = Router();

router.get("/", auth, getNotifications);
router.put("/read-all", auth, markAllRead);
router.put("/:id/read", auth, markRead);

export default router;