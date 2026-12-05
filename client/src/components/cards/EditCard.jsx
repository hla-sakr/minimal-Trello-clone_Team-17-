import { useState } from "react";
import { updateCard } from "../../api/cards";
import "./cards.css";

export default function EditCard({ card, token, onCardUpdated }) {
    const [title, setTitle] = useState(card.title);
    const [description, setDescription] = useState(card.description || "");
async function handleUpdate() {
    if (!title.trim()) return;

    try {
        const updatedCard = await updateCard(card._id, { title, description }, token);
        onCardUpdated(updatedCard);
    } catch (error) {
        alert(error.response?.data?.message || error.message);
    }
}

    return (
        <div className="card-form">
            <input value={title} onChange={(e) => setTitle(e.target.value)} />

            <textarea value={description} onChange={(e) => setDescription(e.target.value)} />

            <button type="button" onClick={handleUpdate}>Save</button>
        </div>
    );
}