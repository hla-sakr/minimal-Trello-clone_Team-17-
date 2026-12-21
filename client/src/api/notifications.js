//Member(2) - Hla
//API calls for the notification bell. They use the shared axios, which adds the token.
import api from "./axios";

const unwrap = (res) => res.data.data;

//GET /api/notifications -> my notifications, newest first
export const getNotifications = () => api.get("/notifications").then(unwrap);

//PUT /api/notifications/:id/read -> mark one as read
export const markNotificationRead = (id) => api.put(`/notifications/${id}/read`).then(unwrap);

//PUT /api/notifications/read-all -> mark all as read
export const markAllNotificationsRead = () => api.put("/notifications/read-all").then(unwrap);