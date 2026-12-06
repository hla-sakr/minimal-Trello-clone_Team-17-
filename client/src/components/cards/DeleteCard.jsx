import { deleteCard } from "../../api/cards";
import "./cards.css";

export default function DeleteCard({ cardId, token, onCardDeleted }) {

    async function handleDelete() {
        if (!confirm("Delete this card?")) return;

        try {
            await deleteCard(cardId, token);
            onCardDeleted(cardId);
        } catch {
            alert("Failed to delete card");
        }
    }

    return (
        <button
            type="button"
            className="delete-card"
            onClick={handleDelete}
        >
            Delete card
        </button>
    );
}