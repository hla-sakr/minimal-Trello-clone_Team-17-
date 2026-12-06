import axios from "axios";

// Configure Axios
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL
        || "http://localhost:5000/api"
});

// Prepare the authentication header
function authConfig(token) {
    return {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };
}

// 1. Create a new card inside a list
export async function createCard(listId, title, token) {
    const response = await api.post(
        `/lists/${listId}/cards`,
        { title },
        authConfig(token)
    );

    return response.data.data;
}

// 2. Retrieve an existing card
export async function getCard(cardId, token) {
    const response = await api.get(
        `/cards/${cardId}`,
        authConfig(token)
    );

    return response.data.data;
}

// 3. Update the title and description of a card
export async function updateCard(cardId, updates, token) {
    const response = await api.put(
        `/cards/${cardId}`,
        updates,
        authConfig(token)
    );

    return response.data.data;
}

// 4. Delete an existing card
export async function deleteCard(cardId, token) {
    const response = await api.delete(
        `/cards/${cardId}`,
        authConfig(token)
    );

    return response.data.data;
}

// 5. Move or reorder a card
export async function moveCard(cardId, toListId, position, token) {
    const response = await api.put(
        `/cards/${cardId}/move`,
        { toListId, position },
        authConfig(token)
    );

    return response.data.data;
}