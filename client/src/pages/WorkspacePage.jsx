import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import * as api from "../api/workspaces";
import { getBoards } from "../api/boards";
import BoardCard from "../components/boards/BoardCard";
import CreateBoardForm from "../components/boards/CreateBoardForm";
import useAuth from "../hooks/useAuth";
import getErrorMessage from "../utils/getErrorMessage";
import "../components/boards/boards.css";
import "./workspace.css";

export default function WorkspacePage({ tab = "boards" }) {
    const { workspaceId } = useParams();
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [mine, setMine] = useState([]);
    const [error, setError] = useState("");
    const [creating, setCreating] = useState(false);
    const [editing, setEditing] = useState(false);
    const [name, setName] = useState("");

    const showError = (e) => setError(getErrorMessage(e));
    const load = () => api.getWorkspace(workspaceId).then((d) => {
        setData(d);
        setName(d.workspace.name);
    }).catch(showError);

    useEffect(() => {
        setData(null);
        setError("");
        setEditing(false);
        load();
        getBoards().then(setMine).catch(showError);
    }, [workspaceId]);

    if (!data) return <p className="boards-page">{error || "Loading..."}</p>;

    const { workspace, boards } = data;
    const me = user._id || user.id;
    const isOwner = workspace.owner === me;
    const isMember = workspace.members.includes(me);
    const movable = mine.filter((b) => !b.workspace && b.owner === me);

    async function handleRename(e) {
        e.preventDefault();
        const trimmed = name.trim();
        if (!trimmed || trimmed === workspace.name) return setEditing(false);
        try {
            await api.renameWorkspace(workspace._id, trimmed);
            await load();
            setEditing(false);
        } catch (err) {
            showError(err);
        }
    }

    async function handleCreate(title, background) {
        await api.createWorkspaceBoard(workspace._id, title, background);
        await load();
    }

    async function handleMove(e) {
        try {
            await api.addExistingBoard(workspace._id, e.target.value);
            await load();
            setMine(await getBoards());
        } catch (err) {
            showError(err);
        }
    }

    return (
        <div className="boards-page">
            {editing ? (
                <form className="workspace-name-form" onSubmit={handleRename}>
                    <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={50}
                        autoFocus
                        onBlur={handleRename}
                    />
                </form>
            ) : (
                <h1 className="workspace-name">
                    {workspace.name}
                    {isOwner && (
                        <button
                            type="button"
                            className="workspace-edit-btn"
                            aria-label="Edit workspace name"
                            onClick={() => setEditing(true)}
                        >
                            ✎
                        </button>
                    )}
                </h1>
            )}
            {error && <p className="boards-error">{error}</p>}

            {tab === "members" ? (
                <p>Members: coming soon.</p> /* teammate's part goes here */
            ) : (
                <>
                    <div className="boards-grid">
                        {boards.map((b) => <BoardCard key={b._id} board={b} />)}
                        {isMember && (
                            <div className="boards-create-wrap">
                                <button type="button" className="boards-create-tile" onClick={() => setCreating(true)}>
                                    Create new board
                                </button>
                                {creating && (
                                    <>
                                        <div className="boards-backdrop" onClick={() => setCreating(false)} />
                                        <CreateBoardForm onCreate={handleCreate} onClose={() => setCreating(false)} />
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                    {isMember && movable.length > 0 && (
                        <p>
                            <select value="" onChange={handleMove}>
                                <option value="" disabled>Add an existing board</option>
                                {movable.map((b) => <option key={b._id} value={b._id}>{b.title}</option>)}
                            </select>
                        </p>
                    )}
                </>
            )}
        </div>
    );
}