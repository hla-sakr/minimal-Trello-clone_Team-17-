import "./cards.css";

export default function CardTile({ card, onOpen }) {
    return (
        <button
            type="button"
            className="card-tile"
            onClick={() => onOpen(card)}
        >
            {card.title}
        </button>
    );
}