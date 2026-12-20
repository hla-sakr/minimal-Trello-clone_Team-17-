import { useContext } from "react";
import "./cards.css";
import DueBadge from "../cardDetails/DueBadge";
import LabelChip from "../cardDetails/LabelChip";
import UserAvatar from "../common/UserAvatar";
import { BoardLabelsContext } from "../cardDetails/BoardLabelsContext";

export default function CardTile({ card, onOpen }) {
    // the board's labels and people, to find the name and color of each id
    const { labels, members } = useContext(BoardLabelsContext);

    // the card stores only ids, so we look each one up in the board
    const cardLabels = (card.labels || [])
        .map((id) => labels.find((label) => label._id === id))
        .filter(Boolean);

    const cardMembers = (card.members || [])
        .map((m) => {
            const id = m._id || m;
            return members.find((user) => user._id === id);
        })
        .filter(Boolean);

    return (
        <button
            type="button"
            className="card-tile"
            onClick={() => onOpen(card)}
        >
            {/* labels on top, like Trello */}
            {cardLabels.length > 0 && (
                <span className="card-tile-labels">
                    {cardLabels.map((label) => (
                        <LabelChip key={label._id} label={label} />
                    ))}
                </span>
            )}

            <span className="card-tile-title">{card.title}</span>

            {/* due date on the left, people on the right */}
            {(card.dueDate || cardMembers.length > 0) && (
                <span className="card-tile-badges">
                    <DueBadge dueDate={card.dueDate} dueComplete={card.dueComplete} />
                    <span className="card-tile-members">
                        {cardMembers.map((user) => (
                            <UserAvatar key={user._id} user={user} size={24} />
                        ))}
                    </span>
                </span>
            )}
        </button>
    );
}