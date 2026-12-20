import api from "./axios";

// 1. Create a label on a board
export async function createLabel(boardId, name, color) {
    const response = await api.post(`/boards/${boardId}/labels`, { name, color });
    return response.data.data;
}

// 2. Edit a label of a board
export async function updateLabel(boardId, labelId, updates) {
    const response = await api.put(
        `/boards/${boardId}/labels/${labelId}`,
        updates
    );
    return response.data.data;
}

// 3. Delete a label from a board
export async function deleteLabel(boardId, labelId) {
    const response = await api.delete(`/boards/${boardId}/labels/${labelId}`);
    return response.data.data;
}

// 4. Add a person to a card
export async function addCardMember(cardId, userId) {
    const response = await api.post(`/cards/${cardId}/members/${userId}`);
    return response.data.data;
}

// 5. Remove a person from a card
export async function removeCardMember(cardId, userId) {
    const response = await api.delete(`/cards/${cardId}/members/${userId}`);
    return response.data.data;
}

// 6. Set the due date of a card and whether it is done
export async function setDueDate(cardId, dueDate, dueComplete) {
    const response = await api.put(`/cards/${cardId}/due`, {
        dueDate,
        dueComplete,
    });
    return response.data.data;
}

// 7. Put a label on a card
export async function addCardLabel(cardId, labelId) {
    const response = await api.post(`/cards/${cardId}/labels/${labelId}`);
    return response.data.data;
}

// 8. Take a label off a card
export async function removeCardLabel(cardId, labelId) {
    const response = await api.delete(`/cards/${cardId}/labels/${labelId}`);
    return response.data.data;
}