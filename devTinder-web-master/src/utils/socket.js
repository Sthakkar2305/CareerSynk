import { io } from "socket.io-client";
import { SOCKET_URL } from "./constants";

export const createSocketConnection = () =>
  io(SOCKET_URL, {
    withCredentials: true,
    transports: ["websocket", "polling"],
  });
