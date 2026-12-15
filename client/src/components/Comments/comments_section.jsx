import { useEffect, useState } from "react";

import { getComments, addComment, deleteComment } from "../../api/comments";
import { getSocket } from "../../api/socket";
import useAuth from "../../hooks/useAuth";
import getErrorMessage from "../../utils/getErrorMessage";
import UserAvatar from "../common/UserAvatar";
import "./comments.css";

const relativeTime = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const TIME_UNITS = [
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
];

function timeAgo(date) {
    const seconds = Math.round((new Date(date) - Date.now()) / 1000);

    if (Math.abs(seconds) >= 7 * 86400) {
        return new Date(date).toLocaleDateString();
    }

    for (const [unit, size] of TIME_UNITS) {
        if (Math.abs(seconds) >= size) {
            return relativeTime.format(Math.round(seconds / size), unit);
        }
    }
    return "just now";
}

// The same comment can arrive twice (API response + socket event)
function addUnique(comments, comment) {
    return comments.some((c) => c._id === comment._id)
        ? comments
        : [comment, ...comments];
}

export default function CommentSection({ cardId }) {
    const { user } = useAuth();

    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [text, setText] = useState("");
    const [isWriting, setIsWriting] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // Load the comments of this card
    useEffect(() => {
        let cancelled = false;

        getComments(cardId)
            .then((data) => {
                if (!cancelled) setComments(data);
            })
            .catch((err) => {
                if (!cancelled) setError(getErrorMessage(err));
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [cardId]);

    // Live updates from other members (BoardPage already joined the board room)
    useEffect(() => {
        const socket = getSocket();

        const onCreated = (comment) => {
            if (comment.card === cardId) {
                setComments((prev) => addUnique(prev, comment));
            }
        };

        const onDeleted = (deleted) => {
            if (deleted.card === cardId) {
                setComments((prev) => prev.filter((c) => c._id !== deleted._id));
            }
        };

        socket.on("comment:created", onCreated);
        socket.on("comment:deleted", onDeleted);

        return () => {
            socket.off("comment:created", onCreated);
            socket.off("comment:deleted", onDeleted);
        };
    }, [cardId]);

    function closeComposer() {
        setText("");
        setIsWriting(false);
    }

    async function handleSubmit(e) {
        e.preventDefault();

        const trimmed = text.trim();
        if (!trimmed) return;

        try {
            setSaving(true);
            const comment = await addComment(cardId, trimmed);
            setComments((prev) => addUnique(prev, comment));
            closeComposer();
            setError("");
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(commentId) {
        if (!window.confirm("Delete this comment?")) return;

        try {
            await deleteComment(commentId);
            setComments((prev) => prev.filter((c) => c._id !== commentId));
            setError("");
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    return (
        <section className="comments">
            <h3 className="comments-title">Activity</h3>

            <div className="comment-composer">
                <UserAvatar user={user} size={32} />

                {isWriting ? (
                    <form className="comment-form" onSubmit={handleSubmit}>
                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Write a comment..."
                            autoFocus
                        />

                        <div className="comment-form-actions">
                            <button
                                type="submit"
                                className="comment-save"
                                disabled={saving || !text.trim()}
                            >
                                {saving ? "Saving..." : "Save"}
                            </button>

                            <button
                                type="button"
                                className="comment-cancel"
                                onClick={closeComposer}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                ) : (
                    <button
                        type="button"
                        className="comment-placeholder"
                        onClick={() => setIsWriting(true)}
                    >
                        Write a comment...
                    </button>
                )}
            </div>

            {error && <p className="comment-error">{error}</p>}
            {loading && <p className="comment-empty">Loading comments...</p>}

            <ul className="comment-list">
                {comments.map((comment) => {
                    const isMine = comment.author?._id === user?._id;

                    return (
                        <li key={comment._id} className="comment-item">
                            <UserAvatar user={comment.author} size={32} />

                            <div className="comment-body">
                                <div className="comment-meta">
                                    <strong>{comment.author?.name || "Deleted user"}</strong>
                                    <span>{timeAgo(comment.createdAt)}</span>
                                </div>

                                <p className="comment-text">{comment.text}</p>

                                {isMine && (
                                    <button
                                        type="button"
                                        className="comment-delete"
                                        onClick={() => handleDelete(comment._id)}
                                    >
                                        Delete
                                    </button>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ul>

            {!loading && comments.length === 0 && (
                <p className="comment-empty">No comments yet.</p>
            )}
        </section>
    );
}