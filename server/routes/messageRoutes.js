import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  sendMessage,
  submitMessageFeedback,
} from "../controllers/messageController.js";

const router = express.Router();

// All message routes require authentication
router.use(protect);

// Rate an assistant response
router.patch("/:messageId/feedback", submitMessageFeedback);

// Save a user message in a conversation
router.post(
  "/:conversationId",
  sendMessage
);

export default router;