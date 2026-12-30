import { io } from "socket.io-client";

const SOCKET_URL = new URL(import.meta.env.VITE_API_URL).origin;

const socket = io(SOCKET_URL, {
  withCredentials: true,
  transports: ["websocket", "polling"],
});

socket.on("connect", () => console.log("✅ socket connected", socket.id));
socket.on("connect_error", (err) => console.log("❌ Socket error:", err.message));

export default socket;