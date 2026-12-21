import { useEffect, useState } from "react";
import {
    getWorkspaceMembers,
    addWorkspaceMember
} from "../../api/workspaces";
import getErrorMessage from "../../utils/getErrorMessage";

export default function WorkspaceMembers({ workspaceId, ownerId, isOwner }) {

    const [members, setMembers] = useState([]);
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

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

                    <span>
                        {member._id === ownerId ? "Owner" : "Member"}
                    </span>

                </div>
            ))}

        </div>
    );
}