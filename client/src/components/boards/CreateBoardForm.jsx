//Member(2) - Hla
//A small form: type a title, press Create. The page does the API call.
import { useState } from "react";
import getErrorMessage from "../../utils/getErrorMessage";

export default function CreateBoardForm({ onCreate }) {
    const [title, setTitle] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault(); //stop the browser from reloading the page
        if (!title.trim()) return setError("Title is required");

        setSaving(true);
        setError("");
        try {
            await onCreate(title.trim());
            setTitle(""); //clear the input after success
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    }

    return (
        <form className="boards-form" onSubmit={handleSubmit}>
            <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Board title"
            />
            <button className="boards-btn" disabled={saving}>
                {saving ? "Creating..." : "Create board"}
            </button>
            {error && <p className="boards-error">{error}</p>}
        </form>
    );
}