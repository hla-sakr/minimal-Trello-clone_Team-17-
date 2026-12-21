//Member(2) - Hla
//An in-app confirmation message. It replaces the browser's window.confirm popup
//("localhost:5173 says ...") and matches the look of the app.
import { useEffect } from "react";

//title        -> short heading, e.g. "Remove User A?"
//message      -> what will happen
//confirmLabel -> text of the main button, e.g. "Remove"
//danger       -> true makes the main button red (for deleting things)
//onConfirm    -> the user pressed the main button
//onCancel     -> the user pressed Cancel, Escape, or clicked outside
export default function ConfirmDialog({
    title,
    message,
    confirmLabel = "Confirm",
    danger = false,
    onConfirm,
    onCancel,
}) {
    //Escape = cancel
    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && onCancel();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onCancel]);

    return (
        <div className="boards-confirm-backdrop" onClick={onCancel}>
            {/* stopPropagation: clicking inside the message must not close it */}
            <div
                className="boards-confirm"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="boards-confirm-title"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 id="boards-confirm-title">{title}</h2>
                <p>{message}</p>
                <div className="boards-confirm-actions">
                    {/* the focus starts on Cancel, so a stray Enter never deletes anything */}
                    <button type="button" className="boards-btn boards-btn-light" onClick={onCancel} autoFocus>
                        Cancel
                    </button>
                    <button
                        type="button"
                        className={`boards-btn${danger ? " boards-btn-danger" : ""}`}
                        onClick={onConfirm}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}