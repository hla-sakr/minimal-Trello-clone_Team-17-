import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { getWorkspaces } from "../../api/workspaces";
import getErrorMessage from "../../utils/getErrorMessage";
import "./sidebar.css";

export default function Sidebar() {
    const { pathname } = useLocation();
    const [list, setList] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {

        function refreshWorkspaces() {
            getWorkspaces()
                .then(setList)
                .catch((e) => setError(getErrorMessage(e)));
        }

        refreshWorkspaces();

        window.addEventListener("workspace:renamed", refreshWorkspaces);

        return () => {
            window.removeEventListener("workspace:renamed", refreshWorkspaces);
        };
    }, [pathname]);

    return (
        <aside className="sidebar">
            <NavLink to="/boards" end className="sidebar-link">Boards</NavLink>
            <h2>Workspaces</h2>
            {list.map((w) => (
                <details key={w._id} open>
                    <summary>{w.name}</summary>
                    <NavLink to={`/workspaces/${w._id}`} end className="sidebar-link">Boards</NavLink>
                    <NavLink to={`/workspaces/${w._id}/members`} className="sidebar-link">Members</NavLink>
                </details>
            ))}
            {error && <p className="sidebar-error">{error}</p>}
        </aside>
    );
}