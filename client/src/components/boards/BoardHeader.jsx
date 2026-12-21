//Member(2) - Hla
//Title of the board page. Members can rename it, only the owner can delete it.
import { useState } from "react";
import useAuth from "../../hooks/useAuth";
import ConfirmDialog from "./ConfirmDialog";
import { updateBoard, deleteBoard } from "../../api/boards";
import getErrorMessage from "../../utils/getErrorMessage";

//board     -> the board object from getBoard()
//onUpdated -> called with the updated board after a rename
//onDeleted -> called after the board is deleted (the parent navigates to /boards)
export default function BoardHeader({ board, onUpdated, onDeleted }) {
    const { user } = useAuth();
    const isOwner = board.owner === (user?._id || user?.id); //only the owner sees Delete

    const [editing, setEditing] = useState(false);
    const [title, setTitle] = useState(board.title);
    const [error, setError] = useState("");
    const [confirmingDelete, setConfirmingDelete] = useState(false); //is the "Delete board?" message open?

    async function handleSave() {
        if (!title.trim()) return setError("Title is required");
        try {
            const updated = await updateBoard(board._id, title.trim());
            onUpdated(updated);
            setEditing(false);
            setError("");
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    //runs after the owner pressed "Delete board" in the confirmation message
    async function handleDelete() {
        setConfirmingDelete(false);
        try {
            await deleteBoard(board._id);
            onDeleted();
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    return (
        <div className="boards-header">
            {editing ? (
                <>
                    <input
                        className="boards-header-input"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSave()}
                        autoFocus
                    />
                    <button type="button" className="boards-btn" onClick={handleSave}>Save</button>
                    <button
                        type="button"
                        className="boards-btn boards-btn-light"
                        onClick={() => { setEditing(false); setTitle(board.title); }}
                    >
                        Cancel
                    </button>
                </>
            ) : (
                <>
                    <h1 className="boards-header-title" onClick={() => setEditing(true)}>
                        {board.title}
                    </h1>
                    {isOwner && (
                        <button
                            type="button"
                            className="boards-btn boards-btn-danger"
                            onClick={() => setConfirmingDelete(true)}
                        >
                            Delete board
                        </button>
                    )}
                </>
            )}
            {error && <p className="boards-error">{error}</p>}

            {/* the confirmation message (replaces the browser's confirm popup) */}
            {confirmingDelete && (
                <ConfirmDialog
                    title="Delete this board?"
                    message="This permanently deletes the board with all its lists, cards and comments. This can't be undone."
                    confirmLabel="Delete board"
                    danger
                    onConfirm={handleDelete}
                    onCancel={() => setConfirmingDelete(false)}
                />
            )}
        </div>
    );
}