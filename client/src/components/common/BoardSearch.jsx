//Search bar in the navbar: finds the user's boards by title.
//Empty box -> shows the most recent boards. Typing -> matches, most recent first.
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getBoards } from "../../api/boards";
import { searchBoards } from "../../api/search";
import { backgroundOf } from "../boards/boardBackgrounds";

const RECENT_LIMIT = 5;
const DEBOUNCE_MS = 250;

export default function BoardSearch() {
    const [query, setQuery] = useState("");
    const [open, setOpen] = useState(false);
    const [recent, setRecent] = useState([]);   //shown when the box is empty
    const [results, setResults] = useState([]); //shown when the user typed something
    const [loading, setLoading] = useState(false);
    const [active, setActive] = useState(0);    //highlighted row for the keyboard
    const wrapRef = useRef(null);
    const navigate = useNavigate();

    const typed = query.trim();
    const list = typed ? results : recent;

    //load the recent boards every time the box is opened (so it is never stale)
    useEffect(() => {
        if (!open) return;
        getBoards()
            .then((boards) => setRecent(boards.slice(0, RECENT_LIMIT))) //API is already newest-first
            .catch(() => setRecent([]));
    }, [open]);

    //search while typing (debounced); "cancelled" ignores answers of old keystrokes
    useEffect(() => {
        if (!typed) {
            setResults([]);
            setLoading(false);
            return;
        }
        let cancelled = false;
        setLoading(true);
        const timer = setTimeout(() => {
            searchBoards(typed)
                .then((boards) => !cancelled && setResults(boards))
                .catch(() => !cancelled && setResults([]))
                .finally(() => !cancelled && setLoading(false));
        }, DEBOUNCE_MS);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [typed]);

    useEffect(() => setActive(0), [typed]);

    //close when clicking outside the search area
    useEffect(() => {
        function onDown(e) {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
        }
        document.addEventListener("mousedown", onDown);
        return () => document.removeEventListener("mousedown", onDown);
    }, []);

    function goTo(board) {
        setOpen(false);
        setQuery("");
        navigate(`/boards/${board._id}`);
    }

    function onKeyDown(e) {
        if (e.key === "Escape") return setOpen(false);
        if (!list.length) return;
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((i) => (i + 1) % list.length);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => (i - 1 + list.length) % list.length);
        } else if (e.key === "Enter") {
            goTo(list[active]);
        }
    }

    return (
        <div className="board-search" ref={wrapRef}>
            <input
                type="search"
                className="board-search-input"
                placeholder="Search boards"
                aria-label="Search boards"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setOpen(true)}
                onKeyDown={onKeyDown}
            />

            {open && (
                <div className="board-search-dropdown" role="listbox">
                    <div className="board-search-heading">{typed ? "BOARDS" : "RECENT"}</div>

                    {loading && <div className="board-search-empty">Searching...</div>}

                    {!loading && list.length === 0 && (
                        <div className="board-search-empty">
                            {typed ? "No boards match your search" : "No recent boards"}
                        </div>
                    )}

                    {!loading &&
                        list.map((b, i) => (
                            <button
                                key={b._id}
                                type="button"
                                role="option"
                                aria-selected={i === active}
                                className={`board-search-item ${i === active ? "active" : ""}`}
                                onMouseEnter={() => setActive(i)}
                                onClick={() => goTo(b)}
                            >
                                <span
                                    className="board-search-thumb"
                                    style={{ background: backgroundOf(b.background) }}
                                />
                                <span className="board-search-title">{b.title}</span>
                            </button>
                        ))}
                </div>
            )}
        </div>
    );
}
