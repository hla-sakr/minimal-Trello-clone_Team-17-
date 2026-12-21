// * DELETE CARD COMPONENT
// Displays a confirmation dialog before deleting a card.
// Calls the backend API and notifies the parent after deletion.

import { useRef, useState } from "react";
import { deleteCard } from "../../api/cards";
import "./cards.css";

// * Props:
// cardId: identifies the card to delete.
// onCardDeleted: callback that notifies the parent component.

export default function DeleteCard({ cardId, onCardDeleted }) {

    // * useRef: Reference to the HTML confirmation dialog.
    const popup = useRef(null);

    // useState: Tracks whether a deletion request is in progress.
    // Used to disable buttons and prevent repeated requests.
    const [deleting, setDeleting] = useState(false);

    // Executes only when the user confirms deletion.
    async function handleDelete() {

        try {

            // Disable the confirmation and cancel buttons.
            setDeleting(true);

            // * API COMMUNICATION
            // Calls the frontend API function in api/cards.js.
            // Axios sends a DELETE request to the backend.
            // The backend deletes the card and its associated comments.
            await deleteCard(cardId);

            // Close the confirmation popup after successful deletion.
            popup.current?.close();

            // Notify BoardPage to remove the deleted card from its state.
            onCardDeleted(cardId);

        } catch {

            alert("Failed to delete card");

        } finally {

            // Reset the deleting state whether deletion succeeds or fails.
            // Allows the buttons to become enabled again.
            setDeleting(false);
        }
    }


    // * USER INTERFACE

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

                    // Prevent Escape from closing the dialog
                    // while the deletion request is in progress.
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