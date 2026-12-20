//Member(2) - Hla
//One board tile on the dashboard. Clicking it opens the board page.
import { Link } from "react-router-dom";
import { backgroundOf } from "./boardBackgrounds";

export default function BoardCard({ board }) {
    return (
        <Link
            to={`/boards/${board._id}`}
            className="boards-card"
            style={{ background: backgroundOf(board.background) }}
        >
            <h3>{board.title}</h3>
            <small>{board.members.length} member(s)</small>
        </Link>
    );
}