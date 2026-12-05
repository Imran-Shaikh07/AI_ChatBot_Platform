
import mongoose from "mongoose";

import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

import { generateAIStream } from "../services/geminiService.js";
import specialists from "../config/specialists.js";
import { getIO } from "../config/socket.js";

export const chatWithAI = async (req, res) => {
  const requestStartedAt = Date.now();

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

    // Validate user message
    if (!content || typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a message",
      });
    }

    // Validate message length
    if (content.trim().length > 20000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 20000 characters",
      });
    }

    // Verify conversation ownership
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

    // Get user personalization preferences
    const preferences = req.user.preferences || {};

    const assistantName =
      preferences.assistantName || "AI Assistant";

    const responseStyle =
      preferences.responseStyle || "friendly";

    // Response style instructions
    const responseStyles = {
      friendly:
        "Use a friendly, approachable, and conversational tone. Be supportive and easy to understand.",

      professional:
        "Use a professional, clear, and respectful tone. Structure your answers logically and maintain a polished style.",

      concise:
        "Keep responses concise and direct. Focus on the most important information and avoid unnecessary explanations.",
    };

    const styleInstruction =
      responseStyles[responseStyle] || responseStyles.friendly;

    // Save user message
    const userMessage = await Message.create({
      conversation: conversation._id,
      user: req.user._id,
      role: "user",
      content: content.trim(),
    });

    // Broadcast saved user message
    getIO()
      .to(`conversation:${conversationId}`)
      .emit("new-message", userMessage);

    // Load recent conversation history
    const previousMessages = await Message.find({
      conversation: conversation._id,
      user: req.user._id,
    })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();

    // Convert messages into Gemini format
    const contents = previousMessages
      .reverse()
      .map((message) => ({
        role: message.role === "assistant" ? "model" : "user",
        parts: [{ text: message.content }],
      }));

    // Get selected specialist
    const specialist = specialists[conversation.specialist];

    if (!specialist) {
      return res.status(400).json({
        success: false,
        message: "Invalid chatbot specialist",
      });
    }

    // Combine specialist instructions with user preferences
    const personalizedInstruction = `
${specialist.instruction}

USER PERSONALIZATION:

Assistant Name: ${assistantName}

Response Style: ${styleInstruction}

Follow these personalization preferences throughout the conversation.
Introduce yourself as ${assistantName} when appropriate.
Do not repeatedly introduce yourself in every response.
Keep your specialist expertise and original instructions unchanged.
`;

    // Start streaming AI response
    res.status(200);
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    let aiAnswer = "";
    let firstChunkReceived = false;
    let firstChunkLatencyMs;
    const generationStartedAt = Date.now();

    try {
      for await (const chunk of generateAIStream(
        contents,
        personalizedInstruction
      )) {
        if (!firstChunkReceived) {
          firstChunkReceived = true;
          firstChunkLatencyMs = Date.now() - generationStartedAt;
          console.info(
            `AI request first chunk sent after ${(
              (Date.now() - requestStartedAt) / 1000
            ).toFixed(2)} seconds`
          );
        }

        aiAnswer += chunk;

        res.write(
          `data: ${JSON.stringify({ chunk })}\n\n`
        );
      }
    } catch (error) {
      console.error("GEMINI STREAM ERROR:", error.message);

      res.write(
        `event: error\ndata: ${JSON.stringify({
          message: "Unable to generate AI response. Please try again.",
        })}\n\n`
      );

      res.end();
      return;
    }

    const trimmedAnswer = aiAnswer.trim();

    if (!trimmedAnswer) {
      res.write(
        `event: error\ndata: ${JSON.stringify({
          message: "The AI returned an empty response.",
        })}\n\n`
      );

      res.end();
      return;
    }

    // Save assistant response
    const generationDurationMs = Date.now() - generationStartedAt;
    const assistantMessage = await Message.create({
      conversation: conversation._id,
      user: req.user._id,
      role: "assistant",
      content: trimmedAnswer,
      generationDurationMs,
      firstChunkLatencyMs,
    });

    // Broadcast saved assistant message
    getIO()
      .to(`conversation:${conversationId}`)
      .emit("new-message", assistantMessage);

    // Update conversation activity
    conversation.lastMessageAt = new Date();

    if (conversation.title === "New conversation") {
      conversation.title = content.trim().slice(0, 50);
    }

    await conversation.save();

    // Send completed response to original client
    res.write(
      `event: done\ndata: ${JSON.stringify({
        success: true,
        data: {
          userMessage,
          assistantMessage,
        },
      })}\n\n`
    );

    res.end();
    console.info(
      `AI request completed in ${(
        (Date.now() - requestStartedAt) / 1000
      ).toFixed(2)} seconds`
    );

  } catch (error) {
    console.error(
      `AI CHAT ERROR after ${(
        (Date.now() - requestStartedAt) / 1000
      ).toFixed(2)} seconds:`,
      error.message
    );

    if (res.headersSent) {
      if (!res.writableEnded && !res.destroyed) {
        res.write(
          `event: error\ndata: ${JSON.stringify({
            message: "Unable to generate AI response. Please try again.",
          })}\n\n`
        );
        res.end();
      }
      return;
    }

    const status = Number(error.status) || 500;

    if (status === 503) {
      return res.status(503).json({
        success: false,
        message:
          "The AI specialist is temporarily busy. Please try again in a few moments.",
      });
    }

    return res.status(status).json({
      success: false,
      message: "Unable to generate AI response. Please try again.",
    });
  }
};
