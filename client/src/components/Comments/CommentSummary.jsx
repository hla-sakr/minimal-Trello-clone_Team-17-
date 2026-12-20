
export default function CommentSummary({
    summary,
    summarizing,
    commentsCount,
    onSummarize
}) {
    return (
        <>
            <button
                type="button"
                className="summarize-btn"
                onClick={onSummarize}
                disabled={summarizing || commentsCount < 3}
            >
                {summarizing
                    ? "Summarizing..."
                    : "✨ Summarize Comments"}
            </button>

            {summary && (
                <div className="comment-summary">
                    <h4>✨ AI Summary</h4>
                    <p>{summary}</p>
                </div>
            )}
        </>
    );
}
