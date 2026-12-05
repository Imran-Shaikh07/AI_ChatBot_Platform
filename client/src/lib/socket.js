
import { io } from "socket.io-client";

let socket;

export const connectSocket = () => {
  // Reuse an existing connection
  if (socket?.connected) {
    return socket;
  }

  // Reconnect an existing disconnected socket
  if (socket) {
    socket.connect();
    return socket;
  }

  let connectionWarningShown = false;

  socket = io(
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000",
    {
      withCredentials: true,
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
    }
  );

  socket.on("connect", () => {
    connectionWarningShown = false;
    console.log("Socket connected:", socket.id);
  });

  socket.on("connect_error", (error) => {
    if (connectionWarningShown) return;

    connectionWarningShown = true;
    console.warn(
      "Socket connection unavailable; retrying:",
      error.message
    );
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
