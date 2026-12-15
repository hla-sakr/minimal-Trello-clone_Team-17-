//Member(2) - Hla
//Member list + invite form. The invite form and remove buttons are for the owner only.
import { useState } from "react";
import useAuth from "../../hooks/useAuth";
import UserAvatar from "../common/UserAvatar";
import { addMember, removeMember } from "../../api/boards";
import getErrorMessage from "../../utils/getErrorMessage";

//board    -> the board from getBoard(), with members populated { _id, name, email, avatar }
//onChange -> called with the updated board after an invite or a removal
export default function MembersPanel({ board, onChange }) {
    const { user } = useAuth();
    const isOwner = board.owner === (user?._id || user?.id);

    const [email, setEmail] = useState("");
    const [error, setError] = useState("");

    async function handleAdd(e) {
        e.preventDefault();
        if (!email.trim()) return setError("Email is required");
        try {
            const updated = await addMember(board._id, email.trim());
            onChange(updated);
            setEmail("");
            setError("");
        } catch (err) {
            setError(getErrorMessage(err)); //e.g. "User not found", "User is already a member"
        }
    }

    async function handleRemove(member) {
        if (!window.confirm(`Remove ${member.name} from this board?`)) return;
        try {
            const updated = await removeMember(board._id, member._id);
            onChange(updated);
            setError("");
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

    return (
        <div className="boards-members">
            <h3>Members ({board.members.length})</h3>

            <ul className="boards-members-list">
                {board.members.map((m) => (
                    <li key={m._id} className="boards-member">
                        <UserAvatar user={m} size={32} />
                        <span className="boards-member-info">
                            {m.name}
                            {m._id === board.owner && <small> (owner)</small>}
                            <br />
                            <small>{m.email}</small>
                        </span>
                        {/* the owner can remove everyone except themselves */}
                        {isOwner && m._id !== board.owner && (
                            <button
                                type="button"
                                className="boards-btn boards-btn-danger"
                                onClick={() => handleRemove(m)}
                            >
                                Remove
                            </button>
                        )}
                    </li>
                ))}
            </ul>

            {isOwner && (
                <form className="boards-form" onSubmit={handleAdd}>
                    <input
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Invite by email"
                    />
                    <button className="boards-btn">Invite</button>
                </form>
            )}
            {error && <p className="boards-error">{error}</p>}
        </div>
    );
}