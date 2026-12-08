//Member(2) - Hla
//Title of the board page. Members can rename it, only the owner can delete it.
import { useState } from "react";
import { updateBoard, deleteBoard, errorMessage } from "../../api/boards.js";

//board     -> the board object from getBoard()
//isOwner   -> true if the logged-in user is the owner (controls the delete button)
//token     -> JWT of the logged-in user
//onUpdated -> called with the updated board after a rename
//onDeleted -> called after the board is deleted (the parent navigates to /boards)
export default function BoardHeader({ board, isOwner, token, onUpdated, onDeleted }) {
    const [editing, setEditing] = useState(false);
    const [title, setTitle] = useState(board.title);
    const [error, setError] = useState("");

    async function handleSave() {
        if (!title.trim()) return setError("Title is required");
        try {
            const updated = await updateBoard(board._id, title.trim(), token);
            onUpdated(updated);
            setEditing(false);
            setError("");
        } catch (err) {
            setError(errorMessage(err));
        }
    }

    async function handleDelete() {
        //ask first, because deleting removes the lists, cards and comments too
        if (!window.confirm("Delete this board and everything in it?")) return;
        try {
            await deleteBoard(board._id, token);
            onDeleted();
        } catch (err) {
            setError(errorMessage(err));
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
                        <button type="button" className="boards-btn boards-btn-danger" onClick={handleDelete}>
                            Delete board
                        </button>
                    )}
                </>
            )}
            {error && <p className="boards-error">{error}</p>}
        </div>
    );
}