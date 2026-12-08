//Member(2) - Hla
//One board tile on the dashboard. Clicking it opens the board page.
import { Link } from "react-router-dom";

//Trello-style tile colors. The title decides which one, so a board keeps its color.
const COLORS = ["#0c66e4", "#6e5dc6", "#1f845a", "#c9372c", "#cf9f02"];

export default function BoardCard({ board }) {
    const color = COLORS[board.title.length % COLORS.length];

    return (
        <Link to={`/boards/${board._id}`} className="boards-card" style={{ background: color }}>
            <h3>{board.title}</h3>
            <small>{board.members.length} member(s)</small>
        </Link>
    );
}