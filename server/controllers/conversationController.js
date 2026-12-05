
import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

// CREATE CONVERSATION
export const createConversation = async (req, res) => {
  try {
    const { specialist, title } = req.body;

    const allowedSpecialists = [
      "finance",
      "career",
      "coding",
      "study",
      "health",
      "business",
      "writing",
      "travel",
    ];

    // Use selected specialist or user's saved preference
    const selectedSpecialist =
      specialist ||
      req.user.preferences?.preferredSpecialist ||
      "coding";

    if (!allowedSpecialists.includes(selectedSpecialist)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid chatbot specialist",
      });
    }

    const conversation = await Conversation.create({
      user: req.user._id,
      specialist: selectedSpecialist,
      title: title?.trim() || "New conversation",
    });

    return res.status(201).json({
      success: true,
      message: "Conversation created successfully",
      conversation,
    });
  } catch (error) {
    console.error("Create conversation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create conversation",
    });
  }
};

// GET ALL USER CONVERSATIONS
export const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      user: req.user._id,
      isArchived: false,
    }).sort({ lastMessageAt: -1 });

    return res.status(200).json({
      success: true,
      count: conversations.length,
      conversations,
    });
  } catch (error) {
    console.error("Get conversations error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve conversations",
    });
  }
};

// GET ONE CONVERSATION WITH ITS MESSAGES
export const getConversationById = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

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

    const messages = await Message.find({
      conversation: conversation._id,
      user: req.user._id,
    }).sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      conversation,
      messages,
    });
  } catch (error) {
    console.error("Get conversation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve conversation",
    });
  }
};

// DELETE ONE CONVERSATION
export const deleteConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!mongoose.isValidObjectId(conversationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID",
      });
    }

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

    await Message.deleteMany({
      conversation: conversation._id,
      user: req.user._id,
    });

    await Conversation.deleteOne({
      _id: conversation._id,
      user: req.user._id,
    });

    return res.status(200).json({
      success: true,
      message: "Conversation deleted successfully",
    });
  } catch (error) {
    console.error("Delete conversation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete conversation",
    });
  }
};
