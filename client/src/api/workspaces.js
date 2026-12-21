import api from "./axios";
const unwrap = (res) => res.data.data;

export const getWorkspaces = () => api.get("/workspaces").then(unwrap);

export const getWorkspace = (id) => api.get(`/workspaces/${id}`).then(unwrap);
export const renameWorkspace = (id, name) =>
    api.patch(`/workspaces/${id}`, { name }).then(unwrap);
export const createWorkspaceBoard = (id, title, background) =>
    api.post(`/workspaces/${id}/boards`, { title, background }).then(unwrap);
export const addExistingBoard = (id, boardId) =>
    api.put(`/workspaces/${id}/boards/${boardId}`).then(unwrap);
export const removeExistingBoard = (id, boardId) =>
    api.delete(`/workspaces/${id}/boards/${boardId}`).then(unwrap);

export const getWorkspaceMembers = (id) =>
    api.get(`/workspaces/${id}/members`).then(unwrap);

export const addWorkspaceMember = (id, email) =>
    api.post(`/workspaces/${id}/members`, { email }).then(unwrap);

export const removeWorkspaceMember = (id, userId) =>
    api.delete(`/workspaces/${id}/members/${userId}`).then(unwrap);