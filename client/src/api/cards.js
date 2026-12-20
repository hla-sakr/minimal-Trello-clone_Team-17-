import api from "./axios";

// 1. Create card
export async function createCard(listId, title) {
    const response = await api.post(
        `/lists/${listId}/cards`,
        { title }
    );
    return response.data.data;
}

// 2. Get card
export async function getCard(cardId) {
    const response = await api.get(`/cards/${cardId}`);
    return response.data.data;
}

// 3. Update card
export async function updateCard(cardId, updates) {
    const response = await api.put(`/cards/${cardId}`, updates);
    return response.data.data;
}

// 4. Delete card
export async function deleteCard(cardId) {
    const response = await api.delete(`/cards/${cardId}`);
    return response.data.data;
}

// 5. Move card
export async function moveCard(cardId, toListId, position) {
    const response = await api.put(
        `/cards/${cardId}/move`,
        { toListId, position }
    );
    return response.data.data;
}