import { useState } from "react";
import { createCard } from "../../api/cards";
import "./cards.css";

export default function AddCard({ listId, onCardAdded }) {

    const [title, setTitle] = useState("");
    const [error, setError] = useState("");

    async function handleAdd() {

        if (!title.trim()) {
            setError("Please enter a card title.");
            return;
        }

        try {
            const card = await createCard(listId, title);
            onCardAdded(card);
            setTitle("");
            setError("");

        } catch (error) {
            alert(error.response?.data?.message || error.message);
        }
    }

    return (
        <div className="card-form">

            <input
                value={title}
                onChange={(e) => {
                    setTitle(e.target.value);
                    setError("");
                }}
                placeholder="Enter card title"
            />

            {error && (
                <div className="card-title-error" role="alert">
                    {error}
                </div>
            )}

            <button type="button" onClick={handleAdd}>
                + Add card
            </button>

        </div>
    );
}