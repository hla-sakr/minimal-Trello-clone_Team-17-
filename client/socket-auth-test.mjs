
import { io } from "socket.io-client";

const URL = "http://localhost:5000";

// Replace these with your actual values.
const VALID_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZiMTQ1NjQ4YWExZWViYTVhNGZlYzI5YiIsImlhdCI6MTc5NzE5OTEwOSwiZXhwIjoxNzk3ODAzOTA5fQ.MIicf2HYL3M4UounGprdC42pr4ur_8QoOKZHzZjTIuU";

const MEMBER_BOARD_ID = "6b1f0dc366d88cd81e28a73c";
const NON_MEMBER_BOARD_ID = "6b1f154ca9877fb0d0cd38b9";

// Helper function for testing a connection.
function testSocket(label, token, boardIds = []) {
    console.log(`\n========== ${label} ==========`);

    const socket = io(URL, {
        autoConnect: false,
        auth: token === undefined ? {} : { token }
    });

    socket.on("connect", () => {
        console.log("CONNECTED:", socket.id);

        boardIds.forEach((boardId) => {
            console.log("Requesting to join:", boardId);
            socket.emit("join-board", boardId);
        });
    });

    socket.on("connect_error", (error) => {
        console.error("CONNECTION REJECTED:", error.message);
    });

    socket.on("socket-error", (error) => {
        console.error("BOARD ERROR:", error);
    });

    socket.connect();

    setTimeout(() => {
        socket.disconnect();
        console.log(`${label}: disconnected`);
    }, 5000);
}

// Test 1: No token.
testSocket("NO TOKEN", undefined);

// Test 2: Fake token.
setTimeout(() => {
    testSocket("FAKE TOKEN", "this-is-not-a-valid-jwt");
}, 6000);

// Test 3 and 4: Valid token, member and non-member boards.
setTimeout(() => {
    testSocket(
        "VALID TOKEN",
        VALID_TOKEN,
        [MEMBER_BOARD_ID, NON_MEMBER_BOARD_ID]
    );
}, 12000);
