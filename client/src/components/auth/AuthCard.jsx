//Common component for login and signup pages since
//Login and signup pages have the same card layout

import Logo from "../common/Logo";
import "../common/navbar.css"; // logo styles
import "./auth.css";

export default function AuthCard({ title, children }) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo"><Logo size={36} /></div>
        <h1 className="auth-title">{title}</h1>
        {children}
      </div>
    </div>
  );
}