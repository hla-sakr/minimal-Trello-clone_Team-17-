
import api from "./axios";

export async function createList(boardId, title) {
    const response = await api.post(`/boards/${boardId}/lists`, { title });
    return response.data.data;
}

export async function getLists(boardId) {
    const response = await api.get(`/boards/${boardId}/lists`);
    return response.data.data;
}

export async function updateList(listId, title) {
    const response = await api.put(`/lists/${listId}`, { title });
    return response.data.data;
}

export async function deleteList(listId) {
    const response = await api.delete(`/lists/${listId}`);
    return response.data;
}

export async function moveList(listId, listIds) {
    const response = await api.put(`/lists/${listId}/move`, { listIds });
    return response.data.data;
}
