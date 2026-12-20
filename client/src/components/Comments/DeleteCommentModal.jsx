
export default function DeleteCommentModal({
    isOpen,
    onCancel,
    onConfirm,
    deleting
}) {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div
                className="delete-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-modal-title"
            >
                <h3 id="delete-modal-title">
                    Delete Comment?
                </h3>

                <p>
                    Are you sure you want to delete this comment?
                </p>

                <div className="modal-buttons">
                    <button
                        type="button"
                        className="cancel-modal-btn"
                        onClick={onCancel}
                        disabled={deleting}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        className="confirm-delete-btn"
                        onClick={onConfirm}
                        disabled={deleting}
                    >
                        {deleting ? "Deleting..." : "Delete"}
                    </button>
                </div>
            </div>
        </div>
    );
}
