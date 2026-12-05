
import mongoose from "mongoose";

import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { getIO } from "../config/socket.js";

// SAVE A USER MESSAGE
export const sendMessage = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { content } = req.body;

    // Validate conversation ID
    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

    // Validate message content
    if (!content || typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message content is required",
      });
    }

    if (content.trim().length > 20000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 20000 characters",
      });
    }

    // Find conversation belonging to logged-in user
    const conversation = await Conversation.findOne({
      _id: conversationId,
      user: req.user._id,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    // Save user message
    const message = await Message.create({
      conversation: conversation._id,
      user: req.user._id,
      role: "user",
      content: content.trim(),
    });

    // Update conversation activity time
    conversation.lastMessageAt = new Date();

    // Generate title from first message
    if (conversation.title === "New conversation") {
      conversation.title = content.trim().slice(0, 50);
    }

    await conversation.save();

    // Broadcast saved message to conversation room
    getIO()
      .to(`conversation:${conversationId}`)
      .emit("new-message", message);

    return res.status(201).json({
      success: true,
      message: "Message saved successfully",
      data: message,
    });
  } catch (error) {
    console.error("Send message error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to save message",
    });
  }
};

// SAVE FEEDBACK FOR AN ASSISTANT MESSAGE
export const submitMessageFeedback = async (req, res) => {
  try {
    const { messageId } = req.params;
    const rating = req.body?.rating;

    if (!mongoose.isValidObjectId(messageId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message ID",
      });
    }

    if (!["positive", "negative"].includes(rating)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid feedback rating",
      });
    }

    const message = await Message.findOneAndUpdate(
      {
        _id: messageId,
        user: req.user._id,
        role: "assistant",
      },
      { $set: { "feedback.rating": rating } },
      { new: true, runValidators: true }
    );

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Assistant message not found",
      });
    }

    return res.status(200).json({
      success: true,
      feedback: message.feedback,
    });
  } catch (error) {
    console.error("Submit message feedback error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to save message feedback",
    });
  }
};
