import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { getBoardForMember } from "../middleware/boardAccess.js";

//variable that store the Socket.IO server instance
let io;

export function initSocket(httpServer) {
    //creates a Socket.IO server and attaches it to the existing HTTP server "httpServer"
    io = new Server(httpServer, {
        //CORS tells the server which frontend origin is allowed to connect
        cors: { origin: process.env.CLIENT_URL },
    });

    //1) Runs once for every new connection: check the JWT
    //Why do we need it?
    /*Without authentication, anyone could connect to your Socket.IO server 
    and potentially receive private board updates*/
    //- socket: Represents the connection being established by a particular client.
    //- next: A callback that tells Socket.IO whether to allow or reject the connection.
    //We use async because we need to perform asynchronous operations, including querying MongoDB.
    io.use(async (socket, next) => {
        try {
            //When the frontend connects, it sends authentication information
            //handshake: The initial process of establishing a connection.
            //auth: Authentication information sent by the client
            const token = socket.handshake.auth?.token;

            //check for empty token
            if (!token)
                //next(error) tells Socket.IO that authentication failed
                return next(new Error("Invalid, No token provided"));

            //check on user with that token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id);
            //MongoDB doesn't contain a user with that token
            if (!user)
                return next(new Error("Invalid, No user found with this token (might be deleted)"));

            //attach the authenticated user's information directly to their socket
            socket.user = user;
            next();

        } catch {
            next(new Error("Invalid token (token doesn't exist)"));
        }
    });

    //2)Runs after a successful connection
    io.on("connection", (socket) => {
        //listens for an event sent by the client
        //Event name: join-board
        //Data received: boardId

        socket.on("join-board", async (boardId) => {
            try {
                await getBoardForMember(boardId, socket.user._id); // access rule!

                //the socket joins the room
                //A room is simply a group of connected sockets
                socket.join(`board:${boardId}`);
            } catch {
                socket.emit("socket-error", "Cannot join this board");
            }
        });

        socket.on("leave-board", (boardId) => {
            socket.leave(`board:${boardId}`);
        });
    });

    return io;
}

//Used by other files to send events to all members of a board
// boardId->	Which board? ex:	"board123"
// event->	What happened?	ex: "card:moved"
// payload->	What data should be sent? ex: Updated card object
export function emitToBoard(boardId, event, payload) {
    if (!io) return;
    // .to(room): Selects a particular room.
    // .emit(event, payload): Sends an event and its data to all sockets in that room
    io.to(`board:${boardId}`).emit(event, payload);
}

//when an owner removes someone from a board
export function removeUserFromBoardRoom(boardId, userId) {
    if (!io) return;
    for (const [, socket] of io.sockets.sockets) {
        if (socket.user._id.equals(userId)) {
            socket.leave(`board:${boardId}`);
        }
    }
}