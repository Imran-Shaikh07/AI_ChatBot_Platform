import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  createConversation,
  getConversations,
  getConversationById,
  deleteConversation,
} from "../controllers/conversationController.js";

const router = express.Router();

// All conversation routes require authentication.
router.use(protect);

// Create a conversation
router.post("/", createConversation);

// Get all conversations belonging to logged-in user
router.get("/", getConversations);

// Get one conversation and its messages
router.get("/:conversationId", getConversationById);

// Delete a conversation
router.delete("/:conversationId", deleteConversation);

export default router;