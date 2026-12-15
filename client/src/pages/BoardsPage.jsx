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

    //load the boards once, when the page opens
    useEffect(() => {
        getBoards()
            .then(setBoards)
            .catch((err) => setError(getErrorMessage(err)))
            .finally(() => setLoading(false));
    }, []);

    async function handleCreate(title) {
        const board = await createBoard(title);
        setBoards((prev) => [board, ...prev]); //show it at once, no reload
    }

    if (loading) return <p className="boards-page">Loading...</p>;

    return (
        <div className="boards-page">
            <h1>Your boards</h1>
            <CreateBoardForm onCreate={handleCreate} />
            {error && <p className="boards-error">{error}</p>}

            <div className="boards-grid">
                {boards.map((b) => <BoardCard key={b._id} board={b} />)}
            </div>
            {boards.length === 0 && !error && <p>No boards yet. Create your first one.</p>}
        </div>
    );
}