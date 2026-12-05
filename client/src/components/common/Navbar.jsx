// Avatar dropdown menu

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import Logo from "./Logo";
import UserAvatar from "./UserAvatar";
import "./navbar.css";

export default function Navbar() {
    const { user, logout } = useAuth();
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();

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
                        <div className="menu-backdrop" onClick={() => setOpen(false)} />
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
                            <Link to="/profile" className="menu-item" onClick={() => setOpen(false)}>
                                Profile and visibility
                            </Link>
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