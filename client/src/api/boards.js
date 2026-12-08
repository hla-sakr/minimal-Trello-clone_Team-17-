//Member(2) - Hla
//All the API calls for boards. Components never call axios directly, they use these functions.
import axios from "axios";

// Configure Axios
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api"
});

// Prepare the authentication header
function authConfig(token) {
    return { headers: { Authorization: `Bearer ${token}` } };
}

// 1. Get all boards of the logged-in user
export async function getBoards(token) {
    const response = await api.get("/boards", authConfig(token));
    return response.data.data;
}

// 2. Create a new board
export async function createBoard(title, token) {
    const response = await api.post("/boards", { title }, authConfig(token));
    return response.data.data;
}

// 3. Get one board with its members
export async function getBoard(boardId, token) {
    const response = await api.get(`/boards/${boardId}`, authConfig(token));
    return response.data.data;
}

// 4. Rename a board
export async function updateBoard(boardId, title, token) {
    const response = await api.put(`/boards/${boardId}`, { title }, authConfig(token));
    return response.data.data;
}

// 5. Delete a board (owner only)
export async function deleteBoard(boardId, token) {
    const response = await api.delete(`/boards/${boardId}`, authConfig(token));
    return response.data.data;
}

// 6. Invite a user by email (owner only)
export async function addMember(boardId, email, token) {
    const response = await api.post(`/boards/${boardId}/members`, { email }, authConfig(token));
    return response.data.data;
}

// 7. Remove a member (owner only)
export async function removeMember(boardId, userId, token) {
    const response = await api.delete(`/boards/${boardId}/members/${userId}`, authConfig(token));
    return response.data.data;
}

// Turns a failed request into a readable message for the UI
export function errorMessage(err) {
    return err.response?.data?.message || "Something went wrong";
}