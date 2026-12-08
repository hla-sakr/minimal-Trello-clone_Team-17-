//Member(2) - Hla
//The dashboard: lists the user's boards and lets them create one.
import { useEffect, useState } from "react";
import { getBoards, createBoard, errorMessage } from "../api/boards.js";
import BoardCard from "../components/boards/BoardCard.jsx";
import CreateBoardForm from "../components/boards/CreateBoardForm.jsx";
import "../components/boards/boards.css";

export default function BoardsPage() {
    //TODO: use the same place Member 1 stores the token after login (check his login code)
    const token = localStorage.getItem("token");

    const [boards, setBoards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    //load the boards once, when the page opens
    useEffect(() => {
        getBoards(token)
            .then(setBoards)
            .catch((err) => setError(errorMessage(err)))
            .finally(() => setLoading(false));
    }, [token]);

    async function handleCreate(title) {
        const board = await createBoard(title, token);
        setBoards((prev) => [board, ...prev]); //show it at once, no reload
    }

    if (loading) return <p>Loading...</p>;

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