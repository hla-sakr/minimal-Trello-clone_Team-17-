
import { useEffect, useState } from "react";

import {
    addComment,
    getComments,
    updateComment,
    deleteComment,
    toggleLike,
    summarizeComments
} from "../../api/comments";

import useAuth from "../../hooks/useAuth";

import CommentItem from "./CommentItem";
import CommentForm from "./CommentForm";
import CommentSummary from "./CommentSummary";
import DeleteCommentModal from "./DeleteCommentModal";

import "./comments_section.css";

export default function Comments({ cardId, token }) {
    const { user } = useAuth();

    // States
    const [comments, setComments] = useState([]);
    const [text, setText] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [editText, setEditText] = useState("");

    const [summary, setSummary] = useState("");

    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [summarizing, setSummarizing] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [error, setError] = useState("");

    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [commentToDelete, setCommentToDelete] = useState(null);

    // Load comments
    useEffect(() => {
        async function loadComments() {
            try {
                setLoading(true);
                setError("");

                const data = await getComments(cardId, token);
                setComments(data || []);
            } catch (err) {
                setError(
                    err.response?.data?.message || err.message
                );
            } finally {
                setLoading(false);
            }
        }

        if (cardId && token) {
            loadComments();
        }
    }, [cardId, token]);

    // Add comment
    async function handleSubmit(e) {
        e.preventDefault();

        if (!text.trim()) return;

        try {
            setSending(true);
            setError("");

            const newComment = await addComment(
                cardId,
                text.trim(),
                token
            );

            setComments(prev => [...prev, newComment]);
            setText("");
        } catch (err) {
            setError(
                err.response?.data?.message || err.message
            );
        } finally {
            setSending(false);
        }
    }

    // Start editing
    function startEditing(comment) {
        setEditingId(comment._id);
        setEditText(comment.text);
    }

    // Save edited comment
    async function handleEdit(commentId) {
        if (!editText.trim()) return;

        try {
            setError("");

            const updatedComment = await updateComment(
                commentId,
                editText.trim(),
                token
            );

            setComments(prev =>
                prev.map(comment =>
                    comment._id === commentId
                        ? updatedComment
                        : comment
                )
            );

            setEditingId(null);
            setEditText("");
        } catch (err) {
            setError(
                err.response?.data?.message || err.message
            );
        }
    }

    // Open delete modal
    function handleDelete(comment) {
        setCommentToDelete(comment);
        setShowDeleteModal(true);
    }

    // Confirm deletion
    async function confirmDelete() {
        if (!commentToDelete || deleting) return;

        try {
            setDeleting(true);
            setError("");

            await deleteComment(commentToDelete._id, token);

            setComments(prev =>
                prev.filter(
                    comment => comment._id !== commentToDelete._id
                )
            );

            setShowDeleteModal(false);
            setCommentToDelete(null);
        } catch (err) {
            setError(
                err.response?.data?.message || err.message
            );
        } finally {
            setDeleting(false);
        }
    }

    // Cancel deletion
    function cancelDelete() {
        if (deleting) return;

        setShowDeleteModal(false);
        setCommentToDelete(null);
    }

    // Like or unlike
    async function handleLike(commentId) {
        try {
            setError("");

            const updatedComment = await toggleLike(
                commentId,
                token
            );

            setComments(prev =>
                prev.map(comment =>
                    comment._id === commentId
                        ? updatedComment
                        : comment
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message || err.message
            );
        }
    }

    // Check comment ownership
    function isMyComment(comment) {
        const authorId = comment.author?._id || comment.author;

        return (
            user?._id &&
            String(authorId) === String(user._id)
        );
    }

    // Check if current user liked comment
    function hasLiked(comment) {
        return comment.likes?.some(like => {
            const likeId = like?._id || like;

            return String(likeId) === String(user?._id);
        }) || false;
    }

    // Generate AI summary
    async function handleSummarize() {
        try {
            setSummarizing(true);
            setError("");
            setSummary("");

            const result = await summarizeComments(cardId, token);
            setSummary(result);
        } catch (err) {
            setError(
                err.response?.data?.message || err.message
            );
        } finally {
            setSummarizing(false);
        }
    }

    return (
        <div className="comments-section">

            {/* Heading */}
            <div className="comments-heading">
                <h3>Comments</h3>
                <span>{comments.length}</span>
            </div>

            {/* AI summary component */}
            <CommentSummary
                summary={summary}
                summarizing={summarizing}
                commentsCount={comments.length}
                onSummarize={handleSummarize}
            />

            {/* Add comment component */}
            <CommentForm
                text={text}
                setText={setText}
                onSubmit={handleSubmit}
                sending={sending}
            />

            {/* Error message */}
            {error && (
                <p className="comments-error">{error}</p>
            )}

            {/* Comments list */}
            {loading ? (
                <p>Loading comments...</p>
            ) : comments.length === 0 ? (
                <p className="no-comments">No comments yet.</p>
            ) : (
                <div className="comments-list">

                    {comments.map(comment => (
                        <CommentItem
                            key={comment._id}
                            comment={comment}
                            isMine={isMyComment(comment)}
                            liked={hasLiked(comment)}
                            isEditing={editingId === comment._id}
                            editText={editText}
                            setEditText={setEditText}
                            onStartEdit={() => startEditing(comment)}
                            onSaveEdit={() => handleEdit(comment._id)}
                            onCancelEdit={() => {
                                setEditingId(null);
                                setEditText("");
                            }}
                            onLike={() => handleLike(comment._id)}
                            onDelete={() => handleDelete(comment)}
                        />
                    ))}

                </div>
            )}

            {/* Delete confirmation modal */}
            <DeleteCommentModal
                isOpen={showDeleteModal}
                onCancel={cancelDelete}
                onConfirm={confirmDelete}
                deleting={deleting}
            />

        </div>
    );
}
