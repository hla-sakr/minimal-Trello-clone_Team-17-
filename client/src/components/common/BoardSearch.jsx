//Search bar in the navbar: finds the user's boards by title.
//Empty box -> shows the most recent boards. Typing -> matches, most recent first.
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getBoards } from "../../api/boards";
import { searchAll } from "../../api/search";
import { backgroundOf } from "../boards/boardBackgrounds";

const RECENT_LIMIT = 5;
const BOARD_LIMIT = 5;
const CARD_LIMIT = 8;
const DEBOUNCE_MS = 250;

export default function BoardSearch() {
    const [query, setQuery] = useState("");
    const [open, setOpen] = useState(false);
    const [recent, setRecent] = useState([]);   //shown when the box is empty
    const [results, setResults] = useState({ boards: [], cards: [] }); //shown when the user typed something
    const [loading, setLoading] = useState(false);
    const [active, setActive] = useState(0);    //highlighted row for the keyboard
    const wrapRef = useRef(null);
    const navigate = useNavigate();

    const typed = query.trim();
    const boardItems = typed ? results.boards.slice(0, BOARD_LIMIT) : recent;
    const cardItems = typed ? results.cards.slice(0, CARD_LIMIT) : [];
    //one list for the keyboard: boards first, then cards
    const list = [
        ...boardItems.map((b) => ({ kind: "board", item: b })),
        ...cardItems.map((c) => ({ kind: "card", item: c })),
    ];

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
            setResults({ boards: [], cards: [] });
            setLoading(false);
            return;
        }
        let cancelled = false;
        setLoading(true);
        const timer = setTimeout(() => {
            searchAll(typed)
                .then((data) => !cancelled && setResults(data))
                .catch(() => !cancelled && setResults({ boards: [], cards: [] }))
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

    //a board opens the board, a card opens its board with the card's details panel
    function goTo({ kind, item }) {
        setOpen(false);
        setQuery("");
        if (kind === "card") {
            navigate(`/boards/${item.board._id}`, { state: { openCardId: item._id } });
        } else {
            navigate(`/boards/${item._id}`);
        }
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
                placeholder="Search boards and cards"
                aria-label="Search boards and cards"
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
                            {typed ? "No boards or cards match your search" : "No recent boards"}
                        </div>
                    )}

                    {!loading &&
                        boardItems.map((b, i) => (
                            <button
                                key={b._id}
                                type="button"
                                role="option"
                                aria-selected={i === active}
                                className={`board-search-item ${i === active ? "active" : ""}`}
                                onMouseEnter={() => setActive(i)}
                                onClick={() => goTo(list[i])}
                            >
                                <span
                                    className="board-search-thumb"
                                    style={{ background: backgroundOf(b.background) }}
                                />
                                <span className="board-search-title">{b.title}</span>
                            </button>
                        ))}

                    {!loading && cardItems.length > 0 && (
                        <>
                            <div className="board-search-heading">CARDS</div>
                            {cardItems.map((c, j) => {
                                const i = boardItems.length + j;
                                return (
                                    <button
                                        key={c._id}
                                        type="button"
                                        role="option"
                                        aria-selected={i === active}
                                        className={`board-search-item ${i === active ? "active" : ""}`}
                                        onMouseEnter={() => setActive(i)}
                                        onClick={() => goTo(list[i])}
                                    >
                                        <span
                                            className="board-search-thumb board-search-thumb-card"
                                            style={{ background: backgroundOf(c.board?.background) }}
                                        />
                                        <span className="board-search-text">
                                            <span className="board-search-title">{c.title}</span>
                                            <small className="board-search-sub">in {c.board?.title}</small>
                                        </span>
                                    </button>
                                );
                            })}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}