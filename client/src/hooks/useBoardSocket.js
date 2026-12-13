import { useEffect, useRef } from "react";
import { getSocket } from "../api/socket";

export default function useBoardSocket(boardId, handlers) {
    // Keep the latest handlers in a ref so we don't re-subscribe every render
    const handlersRef = useRef(handlers);
    useEffect(() => {
        handlersRef.current = handlers;
    });

    useEffect(() => {
        if (!boardId) return;
        const socket = getSocket();

        const join = () => socket.emit("join-board", boardId);

        // One listener per event name; each calls the newest handler
        const listeners = {};
        Object.keys(handlersRef.current || {}).forEach((event) => {
            listeners[event] = (payload) => handlersRef.current[event]?.(payload);
            socket.on(event, listeners[event]);
        });

        socket.on("connect", join); // rooms are lost on reconnect, so rejoin
        if (socket.connected) join();
        else socket.connect();

        return () => {
            socket.emit("leave-board", boardId);
            socket.off("connect", join);
            Object.entries(listeners).forEach(([e, fn]) => socket.off(e, fn));
        };
    }, [boardId]);
}