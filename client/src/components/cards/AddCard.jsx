import { useState } from "react";
import { createCard } from "../../api/cards";
import "./cards.css";

export default function AddCard({ listId, token, onCardAdded }) {
    const [title, setTitle] = useState("");

    async function handleAdd() {
        if (!title.trim()) return;

        try {
            const card = await createCard(listId, title, token);
            onCardAdded(card);
            setTitle("");
        } catch (error) {
            alert(error.response?.data?.message || error.message);
        }
    }

    return (
        <div className="card-form">
            <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter card title"
            />

            <button type="button" onClick={handleAdd}>
                + Add card
            </button>
        </div>
    );
}