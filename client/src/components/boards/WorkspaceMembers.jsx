import { useEffect, useRef, useState } from "react";
import {
    getWorkspaceMembers,
    addWorkspaceMember,
    removeWorkspaceMember
} from "../../api/workspaces";
import getErrorMessage from "../../utils/getErrorMessage";

export default function WorkspaceMembers({ workspaceId, ownerId, isOwner }) {

    const [members, setMembers] = useState([]);
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Remove member popup
    const popup = useRef(null);
    const [toRemove, setToRemove] = useState(null);
    const [removing, setRemoving] = useState(false);

    // Retrieve workspace members
    useEffect(() => {
        getWorkspaceMembers(workspaceId)
            .then(setMembers)
            .catch((err) => setError(getErrorMessage(err)));
    }, [workspaceId]);

    // Add a new member
    async function handleAdd() {

        setError("");
        setSuccess("");

        if (!email.trim()) {
            setError("Please enter an email");
            return;
        }

        try {
            await addWorkspaceMember(workspaceId, email.trim());

            // Refresh members after adding the new member
            setMembers(await getWorkspaceMembers(workspaceId));

            setEmail("");
            setSuccess("Member added successfully");

        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    function askRemove(member) {
        setToRemove(member);
        popup.current.showModal();
    }

    async function confirmRemove() {
        if (removing || !toRemove) return;

        setError("");
        setSuccess("");
        setRemoving(true);

        try {
            await removeWorkspaceMember(workspaceId, toRemove._id);
            setMembers((prev) => prev.filter((m) => m._id !== toRemove._id));
            setSuccess("Member removed");
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            popup.current?.close();
            setRemoving(false);
        }
    }

    return (
        <div className="workspace-members">

            <h2>Workspace members ({members.length})</h2>

            {isOwner && (
                <div className="workspace-members-form">
                    <input
                        type="email"
                        placeholder="Enter member email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <button type="button" onClick={handleAdd}>
                        Add member
                    </button>
                </div>
            )}

            {error && (
                <p className="boards-error">{error}</p>
            )}

            {success && (
                <p className="workspace-members-success">{success}</p>
            )}

            {members.map((member) => (
                <div className="workspace-member-row" key={member._id}>

                    <div>
                        <strong>{member.name}</strong>
                        <p>{member.email}</p>
                    </div>

                    <div className="workspace-member-actions">
                        {isOwner && member._id !== ownerId && (
                            <button
                                type="button"
                                className="workspace-member-remove"
                                onClick={() => askRemove(member)}
                                aria-label={`Remove ${member.name}`}
                                title="Remove member"
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
                                </svg>
                            </button>
                        )}

                        <span>
                            {member._id === ownerId ? "Owner" : "Member"}
                        </span>
                    </div>

                </div>
            ))}

            <dialog
                ref={popup}
                className="workspace-remove-popup"
                aria-label="Remove member?"
                onCancel={(e) => {
                    if (removing) e.preventDefault();
                }}
            >
                <h3>Remove member?</h3>

                <p>Remove {toRemove?.name} from this workspace?</p>

                <div className="workspace-remove-buttons">
                    <button
                        type="button"
                        className="workspace-cancel-btn"
                        onClick={() => popup.current.close()}
                        disabled={removing}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        className="workspace-confirm-btn"
                        onClick={confirmRemove}
                        disabled={removing}
                    >
                        {removing ? "Removing..." : "Remove"}
                    </button>
                </div>
            </dialog>

        </div>
    );
}