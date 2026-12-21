import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { getWorkspaces, createWorkspace } from "../../api/workspaces";
import useAuth from "../../hooks/useAuth";
import getErrorMessage from "../../utils/getErrorMessage";
import "./sidebar.css";

export default function Sidebar() {
    const { user } = useAuth();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [list, setList] = useState([]);
    const [name, setName] = useState("");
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

    const ownsOne = list.some((w) => w.owner === (user._id || user.id));

    async function handleCreate(e) {
        e.preventDefault();
        if (!name.trim()) return;
        try {
            const ws = await createWorkspace(name);
            setName("");
            setError("");
            navigate(`/workspaces/${ws._id}`);
        } catch (err) {
            setError(getErrorMessage(err));
        }
    }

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
            {!ownsOne && (
                <form onSubmit={handleCreate}>
                    <input value={name} onChange={(e) => setName(e.target.value)}
                        placeholder="Workspace name" aria-label="Workspace name" maxLength={50} />
                    <button className="sidebar-btn">Create workspace</button>
                </form>
            )}
            {error && <p className="sidebar-error">{error}</p>}
        </aside>
    );
}
