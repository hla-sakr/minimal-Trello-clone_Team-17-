//This file manage the frontend's connection to the backend using Socket.IO

//Socket.IO (Real-time communication)
//Both clients can send and receive events without repeatedly creating HTTP requests

//allows the React frontend to establish a connection with the Socket.IO server running on your backend
import { io } from "socket.io-client";
import { getToken } from "../utils/tokenStorage"; //to know which user is connecting

const URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

//global variable to coz want all components that use this file 
// to share the same socket instance
let socket = null;

//function retrieves the socket instance
export function getSocket() {
  // If yes, we need to create a socket instance
  // If not, we already have one, so we reuse it
  if (!socket) {
    //io() create a socket client
    socket = io(URL, {
      autoConnect: false, //mesh ben connect la el backend 8er lma el client enters a board
      //backend receives the token during the Socket.IO connection handshake
      // The backend can then verify the token and identify the user
      auth: (cb) => cb({ token: getToken() }), 
    });
  }
  return socket;
}

//function handles disconnecting the user from Socket.IO
export function disconnectSocket() {
  if (socket) { 
    //closes the connection between the frontend and backend
    // The user will no longer receive real-time events through this connection.
    socket.disconnect(); 
    //make global variable null
    socket = null; 
  }
}