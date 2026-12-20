import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import useTheme from "../../hooks/useTheme";
import Logo from "./Logo";
import UserAvatar from "./UserAvatar";
import "./navbar.css";

const THEME_OPTIONS = [
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark" },
    { value: "system", label: "Match system" },
];

export default function Navbar() {
    const { user, logout } = useAuth();
    const { mode, setMode } = useTheme();
    const [open, setOpen] = useState(false);
    const [themeOpen, setThemeOpen] = useState(false);
    const navigate = useNavigate();

    function closeMenu() {
        setOpen(false);
        setThemeOpen(false);
    }

    function handleLogout() {
        logout();
        navigate("/login");
    }

    return (
        <header className="navbar">
            <Link to="/boards" className="navbar-logo">
                <Logo size={24} />
            </Link>

            <div className="navbar-right">
                <button className="navbar-avatar-btn" onClick={() => setOpen(!open)}>
                    <UserAvatar user={user} size={32} />
                </button>

                {open && (
                    <>
                        <div className="menu-backdrop" onClick={closeMenu} />
                        <div className="menu">
                            <div className="menu-title">ACCOUNT</div>
                            <div className="menu-user">
                                <UserAvatar user={user} size={40} />
                                <div>
                                    <div className="menu-name">{user.name}</div>
                                    <div className="menu-email">{user.email}</div>
                                </div>
                            </div>
                            <hr />

                            <div className="menu-title">TRELLO</div>
                            <Link to="/profile" className="menu-item" onClick={closeMenu}>
                                Profile and visibility
                            </Link>

                            {/* Theme row + flyout */}
                            <div className="menu-sub-wrap">
                                <button
                                    className={`menu-item menu-item-row ${themeOpen ? "active" : ""}`}
                                    onClick={() => setThemeOpen(!themeOpen)}
                                >
                                    <span className="menu-item-left">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                                            stroke="currentColor" strokeWidth="2">
                                            <circle cx="12" cy="12" r="9" />
                                            <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
                                        </svg>
                                        Theme
                                    </span>
                                    <span aria-hidden="true">›</span>
                                </button>

                                {themeOpen && (
                                    <div className="theme-submenu">
                                        {THEME_OPTIONS.map((o) => (
                                            <label
                                                key={o.value}
                                                className={`theme-option ${mode === o.value ? "selected" : ""}`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="theme"
                                                    checked={mode === o.value}
                                                    onChange={() => setMode(o.value)}
                                                />
                                                <span className={`theme-preview preview-${o.value}`} />
                                                <span>{o.label}</span>
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <hr />
                            <button className="menu-item" onClick={handleLogout}>
                                Log out
                            </button>
                        </div>
                    </>
                )}
            </div>
        </header>
    );
}