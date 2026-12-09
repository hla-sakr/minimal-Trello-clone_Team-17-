import { useEffect, useState } from "react";
import {
    getComments, addComment, deleteComment, toggleLike, summarizeComments
} from "../../api/comments";

export default function CommentSection({ cardId, token, userId, socket }) {
    const [comments, setComments] = useState([]);
    const [text, setText] = useState("");
    const [summary, setSummary] = useState("");

    // load this card's comments
    useEffect(() => {
        getComments(cardId, token).then(setComments).catch(() => {});
    }, [cardId, token]);

    // live updates from other users, only for THIS card
    useEffect(() => {
        if (!socket) return;

        function onCreated(c) {
            if (c.card !== cardId) return;
            // skip if I already added it from my own API response
            setComments((prev) => prev.some((x) => x._id === c._id) ? prev : [...prev, c]);
        }
        function onUpdated(c) {
            if (c.card !== cardId) return;
            setComments((prev) => prev.map((x) => (x._id === c._id ? c : x)));
        }
        function onDeleted({ id, cardId: deletedCardId }) {
            if (deletedCardId !== cardId) return;
            setComments((prev) => prev.filter((x) => x._id !== id));
        }

        socket.on("comment:created", onCreated);
        socket.on("comment:updated", onUpdated);
        socket.on("comment:deleted", onDeleted);

        return () => {   // cleanup when the card closes
            socket.off("comment:created", onCreated);
            socket.off("comment:updated", onUpdated);
            socket.off("comment:deleted", onDeleted);
        };
    }, [socket, cardId]);

    async function handleAdd() {
        if (!text.trim()) return;
        try {
            const created = await addComment(cardId, text, token);
            setComments((prev) => prev.some((x) => x._id === created._id) ? prev : [...prev, created]);
            setText("");
        } catch (error) {
            alert(error.response?.data?.message || error.message);
        }
    }

    async function handleDelete(id) {
        try {
            await deleteComment(id, token);
            setComments((prev) => prev.filter((x) => x._id !== id));
        } catch (error) {
            alert(error.response?.data?.message || error.message);
        }
    }

    async function handleLike(id) {
        try {
            const updated = await toggleLike(id, token);
            setComments((prev) => prev.map((x) => (x._id === id ? updated : x)));
        } catch (error) {
            alert(error.response?.data?.message || error.message);
        }
    }

    async function handleSummary() {
        try {
            setSummary(await summarizeComments(cardId, token));
        } catch (error) {
            alert(error.response?.data?.message || error.message);
        }
    }

    return (
        <div className="comment-section">
            <h4>Comments</h4>

            <textarea
                placeholder="Write a comment..."
                value={text}
                onChange={(e) => setText(e.target.value)}
            />
            <button type="button" onClick={handleAdd}>Save</button>

            <button type="button" onClick={handleSummary}>Summarize</button>
            {summary && <p className="comment-summary">{summary}</p>}

            {comments.map((c) => (
                <div key={c._id} className="comment">
                    <strong>{c.author.name}</strong>
                    <small> {new Date(c.createdAt).toLocaleString()}</small>
                    <p>{c.text}</p>

                    <button type="button" onClick={() => handleLike(c._id)}>
                        {c.likes.includes(userId) ? "Unlike" : "Like"} ({c.likes.length})
                    </button>

                    {c.author._id === userId && (
                        <button type="button" onClick={() => handleDelete(c._id)}>Delete</button>
                    )}
                </div>
            ))}
        </div>
    );
}