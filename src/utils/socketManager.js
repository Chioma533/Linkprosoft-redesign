import { io } from "socket.io-client";
import { API_BASE_URL } from "./apiPaths";

let socket = null;
let activeToken = undefined;

export const socketManager = {
  connect(token) {
    const normalizedToken = token || null;
    if (socket && activeToken === normalizedToken && (socket.connected || socket.active)) {
      return socket;
    }
    if (socket) socket.disconnect();
    activeToken = normalizedToken;
    socket = io(API_BASE_URL, {
      auth: token ? { token } : {},
      withCredentials: true,
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 500,
      reconnectionDelayMax: 5000,
    });
    return socket;
  },
  disconnect() {
    socket?.disconnect();
    socket = null;
    activeToken = undefined;
  },
  getSocket() {
    return socket;
  },
  emit(event, payload, callback) {
    socket?.emit(event, payload, callback);
  },
  on(event, handler) {
    socket?.on(event, handler);
  },
  off(event, handler) {
    socket?.off(event, handler);
  },
  isConnected() {
    return Boolean(socket?.connected);
  },
};
