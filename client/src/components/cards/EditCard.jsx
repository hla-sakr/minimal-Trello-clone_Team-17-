import { useEffect, useState } from "react";
import { updateCard } from "../../api/cards";
import Comments from "../Comments/comments_section";
import "./cards.css";

export default function EditCard({ card, token, onCardUpdated }) {
    const [title, setTitle] = useState(card.title);
    const [description, setDescription] = useState(card.description || "");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setTitle(card.title);
        setDescription(card.description || "");
    }, [card]);

    async function handleUpdate() {
        if (!title.trim()) {
            alert("Card title is required");
            return;
        }

        try {
            setLoading(true);

            const updatedCard = await updateCard(
                card._id,
                {
                    title: title.trim(),
                    description
                },
                token
            );

            onCardUpdated(updatedCard);
            alert("Card updated successfully");

        } catch (error) {
            alert(error.response?.data?.message || error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="card-form">

            <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Card title"
            />

            <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Card description"
            />

            <button
                type="button"
                onClick={handleUpdate}
                disabled={loading}
            >
                {loading ? "Saving..." : "Save"}
            </button>

            <Comments
                cardId={card._id}
                token={token}
            />

        </div>
    );
}
