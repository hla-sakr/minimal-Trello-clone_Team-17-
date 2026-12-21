import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import * as api from "../api/workspaces";
import { getBoards } from "../api/boards";
import BoardCard from "../components/boards/BoardCard";
import CreateBoardForm from "../components/boards/CreateBoardForm";
import WorkspaceMembers from "../components/boards/WorkspaceMembers";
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

    // Remove board popup
    const popup = useRef(null);
    const [boardToRemove, setBoardToRemove] = useState("");
    const [removing, setRemoving] = useState(false);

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

    // Boards that the current user can remove
    const removable = boards.filter((b) => b.owner === me);

    async function handleRename(e) {

        e.preventDefault();

        const trimmed = name.trim();

        if (!trimmed || trimmed === workspace.name) return setEditing(false);

        try {
            await api.renameWorkspace(workspace._id, trimmed);

            window.dispatchEvent(new Event("workspace:renamed"));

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

    function handleRemove(e) {

        const boardId = e.target.value;

        if (!boardId) return;

        setBoardToRemove(boardId);

        popup.current.showModal();
    }

    async function confirmRemove() {

        if (removing || !boardToRemove) return;

        try {
            setRemoving(true);

            await api.removeExistingBoard(workspace._id, boardToRemove);

            popup.current?.close();

            await load();

            setMine(await getBoards());

        } catch (err) {
            popup.current?.close();
            showError(err);

        } finally {
            setRemoving(false);
        }
    }

    return (
        <div className="boards-page">

            {editing ? (
                <form
                    className="workspace-name-form"
                    onSubmit={handleRename}
                >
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

            {/* NEW: Workspace members section */}

            {tab === "members" ? (
                isMember ? (
                    <WorkspaceMembers
                        key={workspace._id}
                        workspaceId={workspace._id}
                        ownerId={workspace.owner}
                        isOwner={isOwner}
                    />
                ) : (
                    <p>Only workspace members can view members.</p>
                )
            ) : (
                <>
                    <div className="boards-grid">

                        {boards.map((b) => (
                            <BoardCard key={b._id} board={b} />
                        ))}

                        {isMember && (
                            <div className="boards-create-wrap">

                                <button
                                    type="button"
                                    className="boards-create-tile"
                                    onClick={() => setCreating(true)}
                                >
                                    Create new board
                                </button>

                                {creating && (
                                    <>
                                        <div
                                            className="boards-backdrop"
                                            onClick={() => setCreating(false)}
                                        />

                                        <CreateBoardForm
                                            onCreate={handleCreate}
                                            onClose={() => setCreating(false)}
                                        />
                                    </>
                                )}

                            </div>
                        )}

                    </div>

                    {/* Add a board to the workspace */}

                    {isMember && movable.length > 0 && (
                        <p>
                            <select value="" onChange={handleMove}>

                                <option value="" disabled>
                                    Add an existing board
                                </option>

                                {movable.map((b) => (
                                    <option key={b._id} value={b._id}>
                                        {b.title}
                                    </option>
                                ))}

                            </select>
                        </p>
                    )}

                    {/* Remove a board from the workspace */}

                    {isMember && removable.length > 0 && (
                        <p>
                            <select value="" onChange={handleRemove}>

                                <option value="" disabled>
                                    Remove a board from workspace
                                </option>

                                {removable.map((b) => (
                                    <option key={b._id} value={b._id}>
                                        {b.title}
                                    </option>
                                ))}

                            </select>
                        </p>
                    )}

                </>
            )}

            {/* Remove board confirmation popup */}

            <dialog
                ref={popup}
                className="workspace-remove-popup"
                aria-label="Remove Board?"
                onCancel={(e) => {
                    if (removing) e.preventDefault();
                }}
            >

                <h3>Remove Board?</h3>

                <p>
                    Are you sure you want to remove this board
                    from the workspace?
                </p>

                <p>
                    The board and its cards will not be deleted.
                </p>

                <div className="workspace-remove-buttons">

                    <button
                        type="button"
                        className="workspace-cancel-btn"
                        onClick={() => popup.current.close()}
                        disabled={removing}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        className="workspace-confirm-btn"
                        onClick={confirmRemove}
                        disabled={removing}
                    >
                        {removing ? "Removing..." : "Remove"}
                    </button>

                </div>

            </dialog>

        </div>
    );
}