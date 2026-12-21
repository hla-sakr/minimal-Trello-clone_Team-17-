// * EDIT CARD COMPONENT
// Allows users to edit an existing card's title and description.
// Sends updates to the backend and notifies the parent component.

import { useEffect, useState, useRef } from "react";
import { updateCard } from "../../api/cards";
import Comments from "../Comments/comments_section";
import "./cards.css";

// Props received from the parent component (BoardPage.jsx)
export default function EditCard({ card, token, onCardUpdated, children }) {

    // STATE: Stores information that affects the user interface.
    // Initialize the fields with the existing card information.

    const [title, setTitle] = useState(card.title);
    const [description, setDescription] = useState(card.description || "");

    // Prevent repeated save requests while an update is in progress.
    const [loading, setLoading] = useState(false);

    // Reference to the actual HTML success dialog.
    const popup = useRef(null);

    // Temporarily stores the updated card until the popup closes.
    const savedCard = useRef(null);

    // Runs when the component mounts or the card dependency changes.
    useEffect(() => {
        setTitle(card.title);
        setDescription(card.description || "");
    }, [card]);


    // * UPDATE CARD HANDLER
    // Executes when the user clicks Save.
    async function handleUpdate() {

        // Frontend validation: prevent empty or whitespace-only titles.
        if (!title.trim()) {
            alert("Card title is required");
            return;
        }

        try {

            // Disable the Save button while waiting for the backend.
            setLoading(true);

            // * API COMMUNICATION
            // Call the frontend API function in api/cards.js.
            // Axios sends a PUT request with the updated information.
            // await waits for the backend response.

            const updatedCard = await updateCard(card._id, {
                title: title.trim(),
                description
            });

            // Remember the returned card until the success popup closes.
            savedCard.current = updatedCard;

            // Access the HTML dialog through its reference and open it.
            popup.current.showModal();

        } catch (error) {

            alert(error.response?.data?.message || error.message);

        } finally {

            // ! Always reset loading, whether the request succeeds or fails.
            // This enables the Save button again.

            setLoading(false);
        }
    }


    // This callback runs when the success popup closes.
    // Passes the updated card to BoardPage to update its local state.
    function handlePopupClose() {
        if (savedCard.current) {
            onCardUpdated(savedCard.current);
        }
    }


    // * USER INTERFACE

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
            
            {/*render additional elements received from the parent*/}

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