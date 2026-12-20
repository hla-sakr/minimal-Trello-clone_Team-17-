
export default function CommentItem({
    comment,
    isMine,
    liked,
    isEditing,
    editText,
    setEditText,
    onStartEdit,
    onSaveEdit,
    onCancelEdit,
    onLike,
    onDelete
}) {
    return (
        <div className="comment-item">

            {/* User avatar */}
            <div className="comment-avatar">
                {(comment.author?.name || "U")
                    .charAt(0)
                    .toUpperCase()}
            </div>

            <div className="comment-body">

                {/* Comment information */}
                <div className="comment-meta">
                    <strong>
                        {comment.author?.name || "Unknown user"}
                    </strong>

                    <span>
                        {new Date(comment.createdAt).toLocaleString()}
                    </span>

                    {comment.edited && <span>(edited)</span>}
                </div>

                {/* Edit or display comment */}
                {isEditing ? (
                    <form
                        className="edit-comment-form"
                        onSubmit={e => {
                            e.preventDefault();
                            onSaveEdit();
                        }}
                    >
                        <textarea
                            value={editText}
                            onChange={e => setEditText(e.target.value)}
                        />

                        <div className="comment-actions">
                            <button type="submit">
                                Save
                            </button>

                            <button
                                type="button"
                                className="cancel-btn"
                                onClick={onCancelEdit}
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                ) : (
                    <p className="comment-text">
                        {comment.text}
                    </p>
                )}

                {/* Comment actions */}
                <div className="comment-actions">

                    {/* Like button */}
                    <button
                        type="button"
                        className={`like-btn ${liked ? "liked-btn" : ""}`}
                        onClick={onLike}
                    >
                        <span className="heart-icon">
                            {liked ? "♥" : "♡"}
                        </span>

                        {liked ? "Unlike" : "Like"}
                        ({comment.likes?.length || 0})
                    </button>

                    {/* Edit and delete buttons */}
                    {isMine && !isEditing && (
                        <>
                            <button
                                type="button"
                                onClick={onStartEdit}
                            >
                                Edit
                            </button>

                            <button
                                type="button"
                                className="delete-btn"
                                onClick={onDelete}
                            >
                                Delete
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
