//Member(2) - Hla
//Title of the board page. Members can rename it, only the owner can delete it.
import { useState } from "react";
import useAuth from "../../hooks/useAuth";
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

    async function handleDelete() {
        //ask first, because deleting removes the lists, cards and comments too
        if (!window.confirm("Delete this board and everything in it?")) return;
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