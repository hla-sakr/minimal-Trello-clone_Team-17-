
import { useState } from "react";
import api from "../api/axios";
import useAuth from "../hooks/useAuth";
import UserAvatar from "../components/common/UserAvatar";
import getErrorMessage from "../utils/getErrorMessage";
import "../components/auth/auth.css";
import "./profile.css";

export default function ProfilePage() {
  const { user, setUser } = useAuth();

  // --- form 1: name + avatar ---
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState(user.avatar || "");
  const [infoMsg, setInfoMsg] = useState({ type: "", text: "" });

  // --- form 2: password ---
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState({ type: "", text: "" });

  async function saveInfo(e) {
    e.preventDefault();
    try {
      const res = await api.put("/users/me", { name, avatar });
      setUser(res.data.data); // updates the navbar instantly
      setInfoMsg({ type: "ok", text: "Profile saved" });
    } catch (err) {
      setInfoMsg({ type: "error", text: getErrorMessage(err) });
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    try {
      await api.put("/users/me", { password: newPassword, currentPassword });
      setCurrentPassword("");
      setNewPassword("");
      setPwMsg({ type: "ok", text: "Password changed" });
    } catch (err) {
      setPwMsg({ type: "error", text: getErrorMessage(err) });
    }
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <UserAvatar user={{ ...user, avatar }} size={72} />
        <div>
          <h1 className="profile-name">{user.name}</h1>
          <div className="profile-email">{user.email}</div>
        </div>
      </div>

      <section className="profile-section">
        <h2>About you</h2>
        <form onSubmit={saveInfo}>
          <label className="auth-label" htmlFor="pname">Full name</label>
          <input id="pname" className="auth-input" maxLength={50}
            value={name} onChange={(e) => setName(e.target.value)} required />

          <label className="auth-label" htmlFor="pavatar">Avatar image URL</label>
          <input id="pavatar" className="auth-input" placeholder="https://..."
            value={avatar} onChange={(e) => setAvatar(e.target.value)} />
          <div className="profile-hint">Leave empty to use your first letter.</div>

          <label className="auth-label">Email</label>
          <input className="auth-input" value={user.email} disabled />

          {infoMsg.text && <div className={`profile-msg ${infoMsg.type}`}>{infoMsg.text}</div>}
          <button className="btn-primary profile-btn">Save</button>
        </form>
      </section>

      <section className="profile-section">
        <h2>Change password</h2>
        <form onSubmit={savePassword}>
          <label className="auth-label" htmlFor="cur">Current password</label>
          <input id="cur" type="password" className="auth-input"
            value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />

          <label className="auth-label" htmlFor="new">New password</label>
          <input id="new" type="password" className="auth-input"
            value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />

          {pwMsg.text && <div className={`profile-msg ${pwMsg.type}`}>{pwMsg.text}</div>}
          <button className="btn-primary profile-btn">Change password</button>
        </form>
      </section>
    </div>
  );
}