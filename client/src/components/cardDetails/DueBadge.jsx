import "./cardDetails.css";

// Shows the due date of a card: green if done, red if late, grey otherwise
export default function DueBadge({ dueDate, dueComplete }) {
    // no due date, nothing to show
    if (!dueDate) return null;

    // late means: not done and the date is already in the past
    const isLate = !dueComplete && new Date(dueDate) < new Date();

    let className = "due-badge";
    if (dueComplete) className += " due-done";
    else if (isLate) className += " due-late";

    return (
        <span className={className}>
          {new Date(dueDate).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}
        </span>
    );
}