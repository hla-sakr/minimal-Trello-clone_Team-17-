//Member(2) - Hla
//Real-time handlers for the board events. Member 3's BoardPage passes them to useBoardSocket.
//The server sends the FULL updated board (members populated), so we just replace the state.

//setBoard  -> the board state setter of the page
//myId      -> the logged-in user's id
//onRemoved -> what to do when I am no longer a member (navigate to /boards)
export function createBoardHandlers({ setBoard, myId, onRemoved }) {
    return {
        //someone renamed the board
        "board:updated": (board) => setBoard(board),

        //someone was invited
        "board:memberAdded": (board) => setBoard(board),

        //someone was removed. If it is me, leave the board page at once.
        "board:memberRemoved": (board) => {
            const stillMember = board.members.some((m) => m._id === myId);
            if (stillMember) setBoard(board);
            else onRemoved();
        },
    };
}