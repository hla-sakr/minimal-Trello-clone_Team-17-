import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL
        || "http://localhost:5000/api"
});

function authConfig(token) {
    return { headers: { Authorization: `Bearer ${token}` } };
}

export async function getComments(cardId, token) {
    const res = await api.get(`/cards/${cardId}/comments`, authConfig(token));
    return res.data.data;
}

export async function addComment(cardId, text, token) {
    const res = await api.post(`/cards/${cardId}/comments`, { text }, authConfig(token));
    return res.data.data;
}

export async function deleteComment(commentId, token) {
    const res = await api.delete(`/comments/${commentId}`, authConfig(token));
    return res.data.data;
}

export async function updateComment(commentId, text, token) {
    const res = await api.put(`/comments/${commentId}`,{ text },authConfig(token));
    return res.data.data;
}


export async function toggleLike(commentId, token) {
    const res = await api.post(`/comments/${commentId}/like`, {}, authConfig(token));
    return res.data.data;
}

export async function summarizeComments(cardId, token) {
    const res = await api.post(`/cards/${cardId}/comments/summary`, {}, authConfig(token));
    return res.data.data.summary;
}