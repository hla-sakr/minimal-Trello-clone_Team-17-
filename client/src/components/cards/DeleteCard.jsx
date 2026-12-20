import { useRef, useState } from "react";
import { deleteCard } from "../../api/cards";
import "./cards.css";

export default function DeleteCard({ cardId, onCardDeleted }) {

    const dialog = useRef(null);
    const [deleting, setDeleting] = useState(false);

    async function handleDelete() {

        if (deleting) return;

        try {
            setDeleting(true);

            await deleteCard(cardId);
            dialog.current?.close();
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
                onClick={() => dialog.current.showModal()}
            >
                Delete card
            </button>

            <dialog
                ref={dialog}
                className="delete-card-modal"
                aria-label="Delete Card?"
                onCancel={(e) => {
                    if (deleting) e.preventDefault();
                }}
            >
                <h3>Delete Card?</h3>

                <p>Are you sure you want to delete this card?</p>

                <div className="delete-card-buttons">

                    <button
                        type="button"
                        className="cancel-card-btn"
                        onClick={() => dialog.current.close()}
                        disabled={deleting}
                        autoFocus
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        className="confirm-card-btn"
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