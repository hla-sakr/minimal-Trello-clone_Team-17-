import { useState } from "react";
import { createCard } from "../../api/cards";
import "./cards.css";



//This creates a React component named AddCard.
//It receives two things from BoardPage.jsx:
//- listId: Which list should contain the card.
//- onCardAdded: A function to notify BoardPage when a card is successfully created.
//these are called props
export default function AddCard({ listId, onCardAdded }) {

    //rememeber the title of the card and any error message
    const [title, setTitle] = useState("");
    const [error, setError] = useState("");

    async function handleAdd() {
        //If the title is empty:
        //- Update the error state
        //- Stop executing the function using return
        //- Do not send any request to the backend
        if (!title.trim()) {
            setError("Please enter a card title.");
            return;
        }

        try {
            const card = await createCard(listId, title);
            onCardAdded(card);//tells BoardPage.jsx that a new card has been created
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
                    // e.target.value contains the text inside the input field     
                    setTitle(e.target.value);
                    //clear the previous error whenever the user starts typing
                    setError("");
                }}
                placeholder="Enter card title"
            />

            {error && (
                <div className="card-title-error" role="alert">
                    {error}
                </div>
            )}
            {/* // When the user clicks this button, React executes handleAdd() */}
            <button type="button" onClick={handleAdd}>
                + Add card
            </button>

        </div>
    );
}