import express from "express";

import protect from "../middleware/authMiddleware.js";
import { chatWithAI } from "../controllers/aiController.js";

const router = express.Router();

// Only authenticated users can use AI chat.
router.post("/chat/:conversationId", protect, chatWithAI);

export default router;