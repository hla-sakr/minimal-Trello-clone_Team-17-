//Member(2) - Hla
/*Logic of the notification endpoints. Every user only ever sees their own notifications.*/
import mongoose from "mongoose";
import Notification from "../models/Notification.js";

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });

// GET /api/notifications  (the 50 newest notifications of the logged-in user)
export async function getNotifications(req, res) {
  const notifications = await Notification.find({ recipient: req.user._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate("actor", "name email avatar")
    .populate("board", "title background")
    .populate("workspace", "name");

  //populate gives null for a deleted board/workspace, so we skip those
  const visible = notifications.filter(
    (n) => n.actor && (n.type === "workspace:added" ? n.workspace : n.board)
  );
  res.json({ success: true, data: visible });
}

// PUT /api/notifications/:id/read  (mark one notification as read)
export async function markRead(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return fail(res, 400, "Invalid notification id");

  //the recipient check means nobody can touch another user's notification
  const notification = await Notification.findOneAndUpdate(
    { _id: id, recipient: req.user._id },
    { read: true },
    { returnDocument: "after" }
  );
  if (!notification) return fail(res, 404, "Notification not found");

  res.json({ success: true, data: { id: notification._id } });
}

// PUT /api/notifications/read-all  (mark all my notifications as read)
export async function markAllRead(req, res) {
  await Notification.updateMany({ recipient: req.user._id, read: false }, { read: true });
  res.json({ success: true, data: { ok: true } });
}