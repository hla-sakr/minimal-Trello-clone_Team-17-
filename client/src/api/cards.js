//A JavaScript library for making HTTP requests
//Sends the request to the backend
//Receives the backend response
import api from "./axios";


// 1. Create card
// - api.post(): Sends a POST request.
//- First argument: The endpoint URL.
//- Second argument: The request body containing the title.
//- await: Waits for the backend response.
//- response: Stores the received response.
export async function createCard(listId, title) {
    const response = await api.post(
        `/lists/${listId}/cards`,
        { title }
    );
    return response.data.data;
}

// 2. Get card
//it only needs the card ID
export async function getCard(cardId) {
    const response = await api.get(`/cards/${cardId}`);
    return response.data.data;
}

// 3. Update card
//cardId -> Which card should be updated
//updates-> Which information should change
export async function updateCard(cardId, updates) {
    const response = await api.put(`/cards/${cardId}`, updates);
    return response.data.data;
}

// 4. Delete card
//need card id to identify which card to delete
export async function deleteCard(cardId) {
    const response = await api.delete(`/cards/${cardId}`);
    return response.data.data;
}

// 5. Move card
//cardId -> Which card should be moved
//toListId -> The destination list ID
//position -> The new position in the destination list
export async function moveCard(cardId, toListId, position) {
    const response = await api.put(
        `/cards/${cardId}/move`,
        { toListId, position }
    );
    return response.data.data;
}