import { io } from "socket.io-client";

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL 

const socket = io(SOCKET_URL, {
  withCredentials: true,
  transports: ["websocket", "polling"],
});

socket.on("connect", () => console.log("✅ socket connected", socket.id));
socket.on("connect_error", (err) => console.log("❌ Socket error:", err.message));

export default socket;