//Member(2) - Hla
//The bell of the navbar and its "Notifications" panel (like Trello's).
//It asks the server for new notifications every 15 seconds and when the window gets focus.
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import UserAvatar from "../common/UserAvatar";
import { backgroundOf } from "../boards/boardBackgrounds";
import {
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead,
} from "../../api/notifications";
import "./notifications.css";

const POLL_MS = 15000;

//"20 Dec 2026, 23:11" (the same format Trello uses)
function formatDate(iso) {
    return new Date(iso).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

export default function NotificationBell() {
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [items, setItems] = useState([]);
    const [onlyUnread, setOnlyUnread] = useState(false);

    const load = useCallback(async () => {
        try {
            setItems(await getNotifications());
        } catch {
            //a 401 is handled by the shared axios, any other error is retried on the next poll
        }
    }, []);

    //load once, then keep checking
    useEffect(() => {
        load();
        const timer = setInterval(load, POLL_MS);
        window.addEventListener("focus", load);
        return () => {
            clearInterval(timer);
            window.removeEventListener("focus", load);
        };
    }, [load]);

    //close the panel with the Escape key
    useEffect(() => {
        if (!open) return;
        const onKey = (e) => e.key === "Escape" && setOpen(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open]);

    const unread = items.filter((n) => !n.read).length;
    const shown = onlyUnread ? items.filter((n) => !n.read) : items;

    function toggle() {
        setOpen((o) => !o);
        load(); //refresh when the user opens the panel
    }

    //clicking a notification marks it as read and opens its board or workspace
    function handleOpenItem(n) {
        setOpen(false);
        if (!n.read) {
            setItems((prev) => prev.map((x) => (x._id === n._id ? { ...x, read: true } : x)));
            markNotificationRead(n._id).catch(() => load());
        }
        if (n.type === "workspace:added") {
            window.dispatchEvent(new Event("workspace:renamed")); //makes the sidebar reload its list
            navigate(`/workspaces/${n.workspace._id}`);
        } else {
            navigate(`/boards/${n.board._id}`);
        }
    }

    function handleMarkAll() {
        setItems((prev) => prev.map((x) => ({ ...x, read: true })));
        markAllNotificationsRead().catch(() => load());
    }

    return (
        <div className="notif-wrap">
            <button type="button" className="notif-bell" onClick={toggle} aria-label="Notifications">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                </svg>
                {unread > 0 && <span className="notif-badge">{unread > 9 ? "9+" : unread}</span>}
            </button>

            {open && (
                <>
                    <div className="notif-backdrop" onClick={() => setOpen(false)} />
                    <div className="notif-panel">
                        <div className="notif-head">
                            <h2>Notifications</h2>
                            <label className="notif-toggle">
                                Only show unread
                                <input
                                    type="checkbox"
                                    checked={onlyUnread}
                                    onChange={(e) => setOnlyUnread(e.target.checked)}
                                />
                                <span className="notif-switch" />
                            </label>
                        </div>

                        <div className="notif-actions">
                            <button type="button" className="notif-link" onClick={handleMarkAll} disabled={unread === 0}>
                                Mark all as read
                            </button>
                        </div>

                        <div className="notif-list">
                            {shown.length === 0 && (
                                <p className="notif-empty">
                                    {onlyUnread ? "No unread notifications" : "No notifications yet"}
                                </p>
                            )}

                            {shown.map((n) => {
                                const isWorkspace = n.type === "workspace:added";
                                const name = isWorkspace ? n.workspace.name : n.board.title;

                                return (
                                    <button
                                        type="button"
                                        key={n._id}
                                        className={`notif-item${n.read ? "" : " unread"}`}
                                        onClick={() => handleOpenItem(n)}
                                    >
                                        <span className="notif-item-board">
                                            <span
                                                className="notif-board-color"
                                                style={{ background: backgroundOf(isWorkspace ? "blue" : n.board.background) }}
                                            />
                                            {name}
                                        </span>
                                        <span className="notif-item-body">
                                            <UserAvatar user={n.actor} size={32} />
                                            <span className="notif-text">
                                                <span>
                                                    <strong>{n.actor.name}</strong> added you to the{" "}
                                                    {isWorkspace ? "workspace" : "board"}{" "}
                                                    <span className="notif-board-link">{name}</span>.
                                                </span>
                                                <small>{formatDate(n.createdAt)}</small>
                                            </span>
                                        </span>
                                        {!n.read && <span className="notif-dot" />}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}