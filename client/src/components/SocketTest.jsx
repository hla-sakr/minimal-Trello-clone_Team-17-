import useBoardSocket from "../hooks/useBoardSocket";

export default function SocketTest({ boardId }) {

    useBoardSocket(boardId, {

        "card:created": (card) => {
            console.log("GOT:", card);
        },

        "socket-error": (error) => {
            console.error("SOCKET ERROR:", error);
        }

    });

    return <h1>Socket Test Page</h1>;
}