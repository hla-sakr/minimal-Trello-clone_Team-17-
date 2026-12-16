import { useState } from "react";
import "./cardDetails.css";
import LabelChip from "./LabelChip";
import DueBadge from "./DueBadge";
import UserAvatar from "../common/UserAvatar";
import {
    setDueDate,
    createLabel,
    addCardLabel,
    removeCardLabel,
} from "../../api/cardDetails";

// Shows and changes the due date, labels and people of a card
export default function CardDetailsPanel({
    card,
    board,
    onCardUpdated,
    onLabelsUpdated,
}) {
    // remembers what the user types in the new label form
    const [newLabelName, setNewLabelName] = useState("");
    const [newLabelColor, setNewLabelColor] = useState("#0c66e4");

    // the card keeps only people ids, so we look each one up in the board's members
    const cardMembers = (card.members || [])
        .map((m) => {
            const id = m._id || m;
            return (board.members || []).find((user) => user._id === id);
        })
        .filter(Boolean);

    // sends the due date to the server, then updates the page with the answer
    async function changeDueDate(dueDate, dueComplete) {
        try {
            const updatedCard = await setDueDate(card._id, dueDate, dueComplete);
            onCardUpdated(updatedCard);
        } catch (error) {
            alert(error.response?.data?.message || error.message);
        }
    }

    // puts a label on the card, or takes it off if it is already there
    async function toggleLabel(labelId) {
        try {
            const isOnCard = (card.labels || []).includes(labelId);
            const updatedCard = isOnCard
                ? await removeCardLabel(card._id, labelId)
                : await addCardLabel(card._id, labelId);
            onCardUpdated(updatedCard);
        } catch (error) {
            alert(error.response?.data?.message || error.message);
        }
    }

    // creates a new label on the board
    async function handleCreateLabel() {
        if (!newLabelName.trim()) {
            alert("Label name is required");
            return;
        }
        try {
            const updatedBoard = await createLabel(
                board._id,
                newLabelName.trim(),
                newLabelColor
            );
            onLabelsUpdated(updatedBoard.labels);
            setNewLabelName("");
        } catch (error) {
            alert(error.response?.data?.message || error.message);
        }
    }

    return (
        <div className="card-details-panel">
            <h3>Due date</h3>
            {card.dueDate && (
                <DueBadge dueDate={card.dueDate} dueComplete={card.dueComplete} />
            )}
            <div className="due-controls">
                <input
                    type="date"
                    value={card.dueDate ? card.dueDate.slice(0, 10) : ""}
                    onChange={(e) =>
                        changeDueDate(e.target.value || null, !!card.dueComplete)
                    }
                />
                <label>
                    <input
                        type="checkbox"
                        checked={!!card.dueComplete}
                        disabled={!card.dueDate}
                        onChange={(e) =>
                            changeDueDate(card.dueDate, e.target.checked)
                        }
                    />
                    Done
                </label>
            </div>

            <h3>Labels</h3>
            {(board.labels || []).length === 0 && <p>No labels on this board yet</p>}
            <div className="label-picker">
                {(board.labels || []).map((label) => {
                    const isOnCard = (card.labels || []).includes(label._id);
                    return (
                        <button
                            key={label._id}
                            type="button"
                            className={isOnCard ? "label-option label-on" : "label-option"}
                            onClick={() => toggleLabel(label._id)}
                        >
                            <LabelChip label={label} />
                            {isOnCard && " ✓"}
                        </button>
                    );
                })}
            </div>
            <div className="label-create">
                <input
                    value={newLabelName}
                    onChange={(e) => setNewLabelName(e.target.value)}
                    placeholder="New label name"
                />
                <input
                    type="color"
                    value={newLabelColor}
                    onChange={(e) => setNewLabelColor(e.target.value)}
                />
                <button type="button" onClick={handleCreateLabel}>
                    Add label
                </button>
            </div>

            <h3>People</h3>
            {cardMembers.length === 0 && <p>No people assigned</p>}
            {cardMembers.map((user) => (
                <UserAvatar key={user._id} user={user} size={28} />
            ))}
        </div>
    );
}