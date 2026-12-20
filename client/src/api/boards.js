//Member(2) - Hla
//All the API calls for boards. Components never call axios directly, they use these functions.
//The shared axios instance adds the token and handles 401 by itself.
import api from "./axios";

//The backend always replies { success, data }, so we return only the data part
const unwrap = (res) => res.data.data;

//GET /api/boards -> all boards of the logged-in user
export const getBoards = () => api.get("/boards").then(unwrap);

//POST /api/boards -> create a board with a title and a background key
export const createBoard = (title, background) =>
    api.post("/boards", { title, background }).then(unwrap);

//GET /api/boards/:id -> one board with its members populated
export const getBoard = (boardId) => api.get(`/boards/${boardId}`).then(unwrap);

//PUT /api/boards/:id -> rename a board
export const updateBoard = (boardId, title) =>
    api.put(`/boards/${boardId}`, { title }).then(unwrap);

//DELETE /api/boards/:id -> delete a board (owner only)
export const deleteBoard = (boardId) => api.delete(`/boards/${boardId}`).then(unwrap);

//POST /api/boards/:id/members -> invite a user by email (owner only)
export const addMember = (boardId, email) =>
    api.post(`/boards/${boardId}/members`, { email }).then(unwrap);

//DELETE /api/boards/:id/members/:userId -> remove a member (owner only)
export const removeMember = (boardId, userId) =>
    api.delete(`/boards/${boardId}/members/${userId}`).then(unwrap);