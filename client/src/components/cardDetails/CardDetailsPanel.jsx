import { useState } from "react";
import "./cardDetails.css";
import LabelChip from "./LabelChip";
import DueBadge from "./DueBadge";
import UserAvatar from "../common/UserAvatar";
import { setDueDate, createLabel, updateLabel, deleteLabel, addCardLabel, removeCardLabel, addCardMember, removeCardMember } from "../../api/cardDetails";

// turns the saved date into the format the date and time picker needs
function toInputValue(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Shows and changes the due date, labels and people of a card
export default function CardDetailsPanel({
    card,
    board,
    onCardUpdated,
    onLabelsUpdated,
}) {
    // the colors a new label can have
    const LABEL_COLORS = [
        "#e11d1d",
        "#f59e0b",
        "#16a34a",
        "#0c66e4",
        "#8b5cf6",
        "#ec4899",
        "#6b7280",
    ];
    // remembers what the user types in the new label form
    const [newLabelName, setNewLabelName] = useState("");
    const [newLabelColor, setNewLabelColor] = useState("#0c66e4");

    // the red error message of each section (label, due, people), empty means no error
    const [errors, setErrors] = useState({});
    const showError = (section, message) =>
        setErrors((prev) => ({ ...prev, [section]: message }));

    // the ids of the people already on the card (a person may be an object or an id)
    const cardMemberIds = (card.members || []).map((m) => m._id || m);

    // sends the due date to the server, then updates the page with the answer
    async function changeDueDate(dueDate, dueComplete) {
        try {
            showError("due", "");
            // the picker gives local date and time, the server gets a full ISO date
            const value = dueDate ? new Date(dueDate).toISOString() : dueDate;
            const updatedCard = await setDueDate(card._id, value, dueComplete);
            onCardUpdated(updatedCard);
        } catch (error) {
            showError("due", error.response?.data?.message || error.message);
        }
    }

    // puts a label on the card, or takes it off if it is already there
    async function toggleLabel(labelId) {
        try {
            showError("label", "");
            const isOnCard = (card.labels || []).includes(labelId);
            const updatedCard = isOnCard
                ? await removeCardLabel(card._id, labelId)
                : await addCardLabel(card._id, labelId);
            onCardUpdated(updatedCard);
        } catch (error) {
            showError("label", error.response?.data?.message || error.message);
        }
    }

    // creates a new label on the board
    async function handleCreateLabel() {
        if (!newLabelName.trim()) {
            showError("label", "Label name is required");
            return;
        }
        try {
            showError("label", "");
            const updatedBoard = await createLabel(
                board._id,
                newLabelName.trim(),
                newLabelColor
            );
            onLabelsUpdated(updatedBoard.labels);
            setNewLabelName("");
        } catch (error) {
            showError("label", error.response?.data?.message || error.message);
        }
    }

    // renames a label of the board
    async function handleRenameLabel(label) {
        const newName = window.prompt("New label name", label.name);
        // null means the user pressed Cancel
        if (newName === null) return;
        if (!newName.trim()) {
            showError("label", "Label name is required");
            return;
        }
        try {
            showError("label", "");
            const updatedBoard = await updateLabel(board._id, label._id, {
                name: newName.trim(),
            });
            onLabelsUpdated(updatedBoard.labels);
        } catch (error) {
            showError("label", error.response?.data?.message || error.message);
        }
    }

    // deletes a label from the board (the server also removes it from every card)
    async function handleDeleteLabel(labelId) {
        if (!window.confirm("Delete this label from the board?")) return;
        try {
            showError("label", "");
            const updatedBoard = await deleteLabel(board._id, labelId);
            onLabelsUpdated(updatedBoard.labels);
            // the open card must forget the label too
            onCardUpdated({
                ...card,
                labels: (card.labels || []).filter((id) => id !== labelId),
            });
        } catch (error) {
            showError("label", error.response?.data?.message || error.message);
        }
    }

    // puts a person on the card, or takes them off if they are already there
    async function toggleMember(userId) {
        try {
            showError("people", "");
            const isOnCard = cardMemberIds.includes(userId);
            const updatedCard = isOnCard
                ? await removeCardMember(card._id, userId)
                : await addCardMember(card._id, userId);
            onCardUpdated(updatedCard);
        } catch (error) {
            showError("people", error.response?.data?.message || error.message);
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
                    type="datetime-local"
                    value={toInputValue(card.dueDate)}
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
            {errors.due && <p className="field-error">{errors.due}</p>}

            <h3>Labels</h3>
            {(board.labels || []).length === 0 && <p>No labels on this board yet</p>}
            <div className="label-picker">
                {(board.labels || []).map((label) => {
                    const isOnCard = (card.labels || []).includes(label._id);
                    return (
                        <div key={label._id} className="label-row">
                            <button
                                type="button"
                                className={isOnCard ? "label-option label-on" : "label-option"}
                                onClick={() => toggleLabel(label._id)}
                            >
                                <LabelChip label={label} />
                                {isOnCard && " ✓"}
                            </button>
                            <button
                                type="button"
                                className="label-tool"
                                onClick={() => handleRenameLabel(label)}
                                aria-label="Rename label"
                            >
                                ✎
                            </button>
                            <button
                                type="button"
                                className="label-tool"
                                onClick={() => handleDeleteLabel(label._id)}
                                aria-label="Delete label"
                            >
                                ×
                            </button>
                        </div>
                    );
                })}
            </div>
            <div className="label-create">
                <div className="label-input-box">
                    <input
                        value={newLabelName}
                        onChange={(e) => setNewLabelName(e.target.value)}
                        placeholder="New label name"
                    />
                    <div className="color-swatches">
                        {LABEL_COLORS.map((color) => (
                            <button
                                key={color}
                                type="button"
                                className={
                                    color === newLabelColor
                                        ? "color-swatch swatch-on"
                                        : "color-swatch"
                                }
                                style={{ background: color }}
                                onClick={() => setNewLabelColor(color)}
                                aria-label={`Color ${color}`}
                            />
                        ))}
                    </div>
                </div>
                <button type="button" onClick={handleCreateLabel}>
                    Add label
                </button>
            </div>
            {errors.label && <p className="field-error">{errors.label}</p>}

            <h3>People</h3>
            {(board.members || []).length === 0 && <p>No people on this board</p>}
            <div className="people-picker">
                {(board.members || []).map((user) => {
                    const isOnCard = cardMemberIds.includes(user._id);
                    return (
                        <button
                            key={user._id}
                            type="button"
                            className={isOnCard ? "person-option person-on" : "person-option"}
                            onClick={() => toggleMember(user._id)}
                        >
                            <UserAvatar user={user} size={24} />
                            <span>{user.name}</span>
                            {isOnCard && " ✓"}
                        </button>
                    );
                })}
            </div>
            {errors.people && <p className="field-error">{errors.people}</p>}
        </div>
    );
}