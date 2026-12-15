import { io } from "socket.io-client";
import { getToken } from "../utils/tokenStorage";

const URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";
let socket = null;

export function getSocket() {
  if (!socket) {
    socket = io(URL, {
      autoConnect: false,
      auth: (cb) => cb({ token: getToken() }), // checks both storages
    });
  }
  return socket;
}

export function disconnectSocket() {
  if (socket) { socket.disconnect(); socket = null; }
}