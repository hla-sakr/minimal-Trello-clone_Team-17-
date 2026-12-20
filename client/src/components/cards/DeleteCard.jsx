import { useRef, useState } from "react";
import { deleteCard } from "../../api/cards";
import "./cards.css";

export default function DeleteCard({ cardId, onCardDeleted }) {

    const popup = useRef(null);
    const [deleting, setDeleting] = useState(false);

    async function handleDelete() {

        try {
            setDeleting(true);

            await deleteCard(cardId);
            popup.current?.close();
            onCardDeleted(cardId);

        } catch {
            alert("Failed to delete card");
        } finally {
            setDeleting(false);
        }
    }

    return (
        <>
            <button
                type="button"
                className="delete-card"
                onClick={() => popup.current.showModal()}
            >
                Delete card
            </button>

            <dialog
                ref={popup}
                className="card-message-popup"
                aria-label="Delete Card?"
                onCancel={(e) => {
                    if (deleting) e.preventDefault();
                }}
            >
                <h3>Delete Card?</h3>

                <p>Are you sure you want to delete this card?</p>

                <div className="card-message-buttons">

                    <button
                        type="button"
                        className="popup-blue-btn"
                        onClick={() => popup.current.close()}
                        disabled={deleting}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        className="popup-red-btn"
                        onClick={handleDelete}
                        disabled={deleting}
                    >
                        {deleting ? "Deleting..." : "Delete"}
                    </button>

                </div>
            </dialog>
        </>
    );
}