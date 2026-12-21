//Member(2) - Hla
//The dashboard: lists every workspace the user is in with its boards, and lets them create one.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getWorkspaces, getWorkspace, createWorkspaceBoard } from "../api/workspaces";
import BoardCard from "../components/boards/BoardCard";
import CreateBoardForm from "../components/boards/CreateBoardForm";
import getErrorMessage from "../utils/getErrorMessage";
import "../components/boards/boards.css";

export default function BoardsPage() {
    const [workspaces, setWorkspaces] = useState([]); //[{ workspace, boards }]
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [creating, setCreating] = useState(null); //id of the workspace whose create popup is open

    //load the workspaces and their boards once, when the page opens
    useEffect(() => {
        getWorkspaces()
            .then((list) => Promise.all(list.map((w) => getWorkspace(w._id))))
            .then(setWorkspaces)
            .catch((err) => setError(getErrorMessage(err)))
            .finally(() => setLoading(false));
    }, []);

    async function handleCreate(workspaceId, title, background) {
        const board = await createWorkspaceBoard(workspaceId, title, background);
        //show it at once, no reload
        setWorkspaces((prev) => prev.map((w) =>
            w.workspace._id === workspaceId ? { ...w, boards: [board, ...w.boards] } : w
        ));
    }

    if (loading) return <p className="boards-page">Loading...</p>;

    //for workspaces with no boards, we still show the workspace name and the "Create new board" tile
    return (
        <div className="boards-page">
            <h1>Your workspaces</h1>
            {error && <p className="boards-error">{error}</p>}

            {workspaces.map(({ workspace, boards }) => (
                <section key={workspace._id}>
                    <h2>
                        <Link to={`/workspaces/${workspace._id}`} style={{ color: "inherit", textDecoration: "none" }}>
                            {workspace.name}
                        </Link>
                    </h2>

                    <div className="boards-grid">
                        {boards.map((b) => <BoardCard key={b._id} board={b} />)}

                        {/* the "Create new board" tile, always the last one */}
                        <div className="boards-create-wrap">
                            <button type="button" className="boards-create-tile" onClick={() => setCreating(workspace._id)}>
                                Create new board
                            </button>
                            {creating === workspace._id && (
                                <>
                                    <div className="boards-backdrop" onClick={() => setCreating(null)} />
                                    <CreateBoardForm
                                        onCreate={(title, background) => handleCreate(workspace._id, title, background)}
                                        onClose={() => setCreating(null)}
                                    />
                                </>
                            )}
                        </div>
                    </div>
                </section>
            ))}
        </div>
    );
}