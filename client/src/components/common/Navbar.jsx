//Displays the main navigation bar and provides access to the user's account options

// it handles:
// - Trello logo and navigation
// - Board search bar
// - User avatar
// - Account dropdown menu
// - Profile navigation
// - Theme selection
// - Logout

import { useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import useTheme from "../../hooks/useTheme";
import Logo from "./Logo";
import UserAvatar from "./UserAvatar";
import BoardSearch from "./BoardSearch";
// ===== MEMBER 2 (Hla): NEW - notification bell =====
import NotificationBell from "../notifications/NotificationBell";
// ===== END MEMBER 2 =====
import "./navbar.css";
import "./BoardSearch.css";

const THEME_OPTIONS = [
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark" },
    { value: "system", label: "Match system" },
];

export default function Navbar() {
    //Getting authentication and theme information
    const { user, logout } = useAuth();
    const { mode, setMode } = useTheme();
    //Controls whether the account dropdown is visible
    const [open, setOpen] = useState(false);
    //Controls whether the theme submenu is visible
    const [themeOpen, setThemeOpen] = useState(false);

    //function closes both menus
    function closeMenu() {
        setOpen(false);
        setThemeOpen(false);
    }

    return (
        <header className="navbar">
            {/* Displays the Trello logo, when clicked the user navigates to /boards */}
            <Link to="/boards" className="navbar-logo">
                <Logo size={24} />
            </Link>

            {/* Search the user's boards (recent ones first) */}
            <BoardSearch />

            {/* Displays the user's avatar inside a button */}
            <div className="navbar-right">
                {/* ===== MEMBER 2 (Hla): NEW - notification bell (shows who added you to a board) ===== */}
                <NotificationBell />
                {/* ===== END MEMBER 2 ===== */}

                <button className="navbar-avatar-btn" onClick={() => setOpen(!open)}>
                    <UserAvatar user={user} size={32} />
                </button>

                {open && (
                    <>
                        <div className="menu-backdrop" onClick={closeMenu} />
                        <div className="menu">
                            {/* Displaying user information */}
                            <div className="menu-title">ACCOUNT</div>
                            <div className="menu-user">
                                <UserAvatar user={user} size={40} />
                                <div>
                                    <div className="menu-name">{user.name}</div>
                                    <div className="menu-email">{user.email}</div>
                                </div>
                            </div>
                            <hr />

                            {/* Navigates to the profile page */}
                            <div className="menu-title">TRELLO</div>
                            <Link to="/profile" className="menu-item" onClick={closeMenu}>
                                Profile and visibility
                            </Link>

                            {/* Theme submenu */}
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
                            <button className="menu-item" onClick={logout}>
                                Log out
                            </button>
                        </div>
                    </>
                )}
            </div>
        </header>
    );
}