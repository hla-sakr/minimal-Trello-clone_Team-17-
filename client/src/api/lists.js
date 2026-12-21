\
// Import the configured Axios instance used to send requests to the Backend.
import api from "./axios";

// Send a POST request to create a new List inside a Board.
export async function createList(boardId, title) {
    const response = await api.post(`/boards/${boardId}/lists`, { title });

    // Return the created List from the server response.
    return response.data.data;
}

// Send a GET request to retrieve all Lists inside a Board.
export async function getLists(boardId) {
    const response = await api.get(`/boards/${boardId}/lists`);

    // Return the Lists received from the Backend.
    return response.data.data;
}

// Send a PUT request to update a List's title.
export async function updateList(listId, title) {
    const response = await api.put(`/lists/${listId}`, { title });

    // Return the updated List.
    return response.data.data;
}

// Send a DELETE request to remove a List.
export async function deleteList(listId) {
    const response = await api.delete(`/lists/${listId}`);

    // Return the server response.
    return response.data;
}

// Send a PUT request to change the order of Lists inside a Board.
export async function moveList(listId, listIds) {
    const response = await api.put(`/lists/${listId}/move`, { listIds });

    // Return the updated Lists after changing their positions.
    return response.data.data;
}
