
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { createServer } from "node:http";
import authRoutes from "./routes/authRoutes.js";
import conversationRoutes from "./routes/conversationRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import connectDB from "./config/db.js";
import { initializeSocket } from "./config/socket.js";
import preferenceRoutes from "./routes/preferenceRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import { getHealth } from "./controllers/healthController.js";

import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

import {
  apiLimiter,
  authLimiter,
  aiLimiter,
} from "./middleware/rateLimiter.js";
import { validateEnvironment } from "./config/validateEnvironment.js";

// Load environment variables
dotenv.config();

// Server configuration
const PORT = process.env.PORT || 5000;

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

// Request middleware
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Development logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// API rate limiting
app.use("/api", apiLimiter);
app.use("/api/auth", authLimiter);
app.use("/api/ai", aiLimiter);

// Health check
app.get("/api/health", getHealth);

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/preferences", preferenceRoutes);
app.use("/api/admin", adminRoutes);

// Handle undefined routes
app.use(notFound);

// Centralized error handler (must be last)
app.use(errorHandler);

// Start server after database connection
const startServer = async () => {
  try {
    validateEnvironment();
    await connectDB();

    // Create HTTP server
    const httpServer = createServer(app);

    // Initialize Socket.io
    initializeSocket(httpServer);

    // Start listening
    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log("Socket.io initialized successfully");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
