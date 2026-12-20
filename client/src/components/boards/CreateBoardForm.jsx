//Member(2) - Hla
//The "Create board" popup: live preview, background picker, title and a Create button.
import { useState } from "react";
import getErrorMessage from "../../utils/getErrorMessage";
import { BACKGROUNDS, DEFAULT_BACKGROUND } from "./boardBackgrounds";

//onCreate -> called with (title, background), the page does the API call
//onClose  -> closes the popup
export default function CreateBoardForm({ onCreate, onClose }) {
    const [title, setTitle] = useState("");
    const [background, setBackground] = useState(DEFAULT_BACKGROUND);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault(); //stop the browser from reloading the page
        if (!title.trim()) return setError("Board title is required");

        setSaving(true);
        setError("");
        try {
            await onCreate(title.trim(), background);
            onClose(); //success: close the popup
        } catch (err) {
            setError(getErrorMessage(err));
            setSaving(false);
        }
    }

    return (
        <div className="boards-popover">
            <div className="boards-popover-head">
                <span>Create board</span>
                <button type="button" className="boards-popover-close" onClick={onClose} aria-label="Close">
                    ×
                </button>
            </div>

            {/* live preview: it changes when a swatch is clicked */}
            <div className="boards-preview" style={{ background: BACKGROUNDS[background] }}>
                <span />
                <span />
                <span />
            </div>

            <form onSubmit={handleSubmit}>
                <label className="boards-label">Background</label>
                <div className="boards-swatches">
                    {Object.entries(BACKGROUNDS).map(([key, css]) => (
                        <button
                            type="button"
                            key={key}
                            className={`boards-swatch${key === background ? " selected" : ""}`}
                            style={{ background: css }}
                            onClick={() => setBackground(key)}
                            aria-label={key}
                        >
                            {key === background && "✓"}
                        </button>
                    ))}
                </div>

                <label className="boards-label" htmlFor="board-title">
                    Board title <span className="boards-required">*</span>
                </label>
                <input
                    id="board-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    autoFocus
                />

                {error && <p className="boards-error">{error}</p>}

                <button className="boards-btn" disabled={saving || !title.trim()}>
                    {saving ? "Creating..." : "Create"}
                </button>
            </form>
        </div>
    );
}