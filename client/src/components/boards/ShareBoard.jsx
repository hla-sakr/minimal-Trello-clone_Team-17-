//Member(2) - Hla
//The "Share" button of the board page and its "Share board" dialog (like Trello's).
//Everyone on the board sees the member list. Only the owner can invite and remove.
import { useEffect, useState } from "react";
import useAuth from "../../hooks/useAuth";
import UserAvatar from "../common/UserAvatar";
import ConfirmDialog from "./ConfirmDialog";
import { addMember, removeMember } from "../../api/boards";
import getErrorMessage from "../../utils/getErrorMessage";

//board    -> the board from getBoard(), members populated { _id, name, email, avatar }
//onChange -> called with the updated board after an invite or a removal
export default function ShareBoard({ board, onChange }) {
    const { user } = useAuth();
    const isOwner = board.owner === (user?._id || user?.id); //only the owner manages members

    const [open, setOpen] = useState(false);
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [toRemove, setToRemove] = useState(null); //the member waiting for the "Remove?" confirmation

    //close the dialog with the Escape key (but not while the confirmation is open, it handles Escape itself)
    useEffect(() => {
        if (!open || toRemove) return;
        const onKey = (e) => e.key === "Escape" && close();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, toRemove]);

    function close() {
        setOpen(false);
        setEmail("");
        setError("");
        setToRemove(null);
    }

    async function handleShare(e) {
        e.preventDefault(); //stop the browser from reloading the page
        if (!email.trim()) return setError("Email is required");

        setSaving(true);
        setError("");
        try {
            const updated = await addMember(board._id, email.trim());
            onChange(updated); //show the new member at once (the server also notifies them)
            setEmail("");
        } catch (err) {
            setError(getErrorMessage(err)); //e.g. "User not found", "User is already a member"
        } finally {
            setSaving(false);
        }
    }

    //runs after the owner pressed "Remove" in the confirmation message
    async function confirmRemove() {
        const member = toRemove;
        setToRemove(null);
        try {
            const updated = await removeMember(board._id, member._id);
            onChange(updated);
            setError("");
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    return (
        <>
            {/* the Share button: a "person +" icon and the word Share, no number (like Trello) */}
            <button type="button" className="boards-share-btn" onClick={() => setOpen(true)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M19 8v6" />
                    <path d="M22 11h-6" />
                </svg>
                Share
            </button>

            {open && (
                <div className="boards-modal-backdrop" onClick={close}>
                    {/* stopPropagation: clicking inside the dialog must not close it */}
                    <div className="boards-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="boards-modal-head">
                            <h2>Share board</h2>
                            <button type="button" className="boards-modal-close" onClick={close} aria-label="Close">
                                ×
                            </button>
                        </div>

                        {isOwner ? (
                            <form className="boards-share-row" onSubmit={handleShare}>
                                <input
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Email address"
                                    autoFocus
                                />
                                <button className="boards-btn" disabled={saving || !email.trim()}>
                                    {saving ? "Sharing..." : "Share"}
                                </button>
                            </form>
                        ) : (
                            <p className="boards-share-note">Only the board owner can invite or remove members.</p>
                        )}
                        {error && <p className="boards-error">{error}</p>}

                        <h3 className="boards-share-title">
                            Board members <span className="boards-share-count">{board.members.length}</span>
                        </h3>

                        <ul className="boards-members-list">
                            {board.members.map((m) => (
                                <li key={m._id} className="boards-member">
                                    <UserAvatar user={m} size={32} />
                                    <span className="boards-member-info">
                                        {m.name}
                                        {m._id === (user?._id || user?.id) && <small> (you)</small>}
                                        <br />
                                        <small>{m.email}</small>
                                    </span>
                                    <span className="boards-role">{m._id === board.owner ? "Admin" : "Member"}</span>
                                    {/* the owner can remove everyone except themselves */}
                                    {isOwner && m._id !== board.owner && (
                                        <button
                                            type="button"
                                            className="boards-btn boards-btn-danger"
                                            onClick={() => setToRemove(m)}
                                        >
                                            Remove
                                        </button>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            {/* the confirmation message (replaces the browser's confirm popup) */}
            {toRemove && (
                <ConfirmDialog
                    title={`Remove ${toRemove.name}?`}
                    message={`${toRemove.name} will no longer be able to open this board or see its lists and cards.`}
                    confirmLabel="Remove"
                    danger
                    onConfirm={confirmRemove}
                    onCancel={() => setToRemove(null)}
                />
            )}
        </>
    );
}