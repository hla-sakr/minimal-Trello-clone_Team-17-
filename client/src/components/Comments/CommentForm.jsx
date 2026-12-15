
export default function CommentForm({
    text,
    setText,
    onSubmit,
    sending
}) {
    return (
        <form className="comment-form" onSubmit={onSubmit}>
            <textarea
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Write a comment..."
                rows="2"
            />

            <button
                type="submit"
                disabled={sending || !text.trim()}
            >
                {sending ? "Sending..." : "Add comment"}
            </button>
        </form>
    );
}
