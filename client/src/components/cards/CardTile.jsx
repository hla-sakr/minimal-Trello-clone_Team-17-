import "./cards.css";
import DueBadge from "../cardDetails/DueBadge";

export default function CardTile({ card, onOpen }) {
    return (
        <button
            type="button"
            className="card-tile"
            onClick={() => onOpen(card)}
        >
            {card.title}
            <span className="card-tile-badges">
                <DueBadge dueDate={card.dueDate} dueComplete={card.dueComplete} />
            </span>
        </button>
    );
}