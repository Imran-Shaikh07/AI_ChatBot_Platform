
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import User from "../models/User.js";
import Conversation from "../models/Conversation.js";

// Read the HTTP-only token cookie from the handshake
const getCookieToken = (cookieHeader = "") => {
  const tokenCookie = cookieHeader
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith("token="));

  if (!tokenCookie) return null;

  return decodeURIComponent(tokenCookie.substring("token=".length));
};

let io;

export const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true,
    },
  });

  // Authenticate every connection using the HTTP-only cookie
  io.use(async (socket, next) => {
    try {
      const token = getCookieToken(
        socket.handshake.headers.cookie
      );

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.id);

      if (!user || !user.isActive) {
        return next(new Error("Invalid or inactive user"));
      }

      socket.data.userId = user._id.toString();

      next();
    } catch (error) {
      next(new Error("Invalid or expired authentication token"));
    }
  });

  io.on("connection", (socket) => {
    console.log("Authenticated user connected:", socket.data.userId);

    socket.on("join-conversation", async (conversationId) => {
      try {
        if (!mongoose.isValidObjectId(conversationId)) {
          socket.emit("socket-error", {
            message: "Invalid conversation ID",
          });
          return;
        }

        const conversation = await Conversation.findOne({
          _id: conversationId,
          user: socket.data.userId,
        });

        if (!conversation) {
          socket.emit("socket-error", {
            message: "Conversation not found or access denied",
          });
          return;
        }

        socket.join(`conversation:${conversationId}`);

        socket.emit("conversation-joined", {
          conversationId,
        });
      } catch (error) {
        console.error("Conversation join error:", error.message);

        socket.emit("socket-error", {
          message: "Unable to join conversation",
        });
      }
    });

    socket.on("leave-conversation", (conversationId) => {
      if (mongoose.isValidObjectId(conversationId)) {
        socket.leave(`conversation:${conversationId}`);
      }
    });

    socket.on("typing", ({ conversationId, isTyping } = {}) => {
      if (!mongoose.isValidObjectId(conversationId)) return;

      const room = `conversation:${conversationId}`;

      if (!socket.rooms.has(room)) return;

      socket.to(room).emit("user-typing", {
        userId: socket.data.userId,
        isTyping: Boolean(isTyping),
      });
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.data.userId);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.io has not been initialized");
  }

  return io;
};
