import { useEffect, useState, useRef } from "react";
import { updateCard } from "../../api/cards";
import Comments from "../Comments/comments_section";
import "./cards.css";

export default function EditCard({ card, token, onCardUpdated, children }) {

    const [title, setTitle] = useState(card.title);
    const [description, setDescription] = useState(card.description || "");
    const [loading, setLoading] = useState(false);

    // References for the success popup
    const popup = useRef(null);
    const savedCard = useRef(null);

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

            const updatedCard = await updateCard(card._id, {
                title: title.trim(),
                description
            });

            // Remember the updated card
            savedCard.current = updatedCard;

            // Open the success popup
            popup.current.showModal();

        } catch (error) {
            alert(error.response?.data?.message || error.message);
        } finally {
            setLoading(false);
        }
    }

    // Notify the parent after closing the success popup
    function handlePopupClose() {
        if (savedCard.current) {
            onCardUpdated(savedCard.current);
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

            {children}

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

            {/* Success popup */}

            <dialog
                ref={popup}
                className="card-message-popup"
                aria-label="Card updated successfully"
                onClose={handlePopupClose}
            >
                <div className="card-success-icon">✓</div>

                <h3>Card updated successfully!</h3>

                <div className="card-message-buttons">
                    <button
                        type="button"
                        className="popup-blue-btn"
                        onClick={() => popup.current.close()}
                    >
                        OK
                    </button>
                </div>
            </dialog>

        </div>
    );
}