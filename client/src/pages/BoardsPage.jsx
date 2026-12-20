//Member(2) - Hla
//The dashboard: lists the user's boards and lets them create one.
import { useEffect, useState } from "react";
import { getBoards, createBoard } from "../api/boards";
import BoardCard from "../components/boards/BoardCard";
import CreateBoardForm from "../components/boards/CreateBoardForm";
import getErrorMessage from "../utils/getErrorMessage";
import "../components/boards/boards.css";

export default function BoardsPage() {
    const [boards, setBoards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [creating, setCreating] = useState(false); //is the create popup open?

    //load the boards once, when the page opens
    useEffect(() => {
        getBoards()
            .then(setBoards)
            .catch((err) => setError(getErrorMessage(err)))
            .finally(() => setLoading(false));
    }, []);

    async function handleCreate(title, background) {
        const board = await createBoard(title, background);
        setBoards((prev) => [board, ...prev]); //show it at once, no reload
    }

    if (loading) return <p className="boards-page">Loading...</p>;

    return (
        <div className="boards-page">
            <h1>Your boards</h1>
            {error && <p className="boards-error">{error}</p>}

            <div className="boards-grid">
                {boards.map((b) => <BoardCard key={b._id} board={b} />)}

                {/* the "Create new board" tile, always the last one */}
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
            </div>
        </div>
    );
}