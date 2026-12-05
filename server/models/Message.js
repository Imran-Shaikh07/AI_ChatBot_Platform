import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    role: {
      type: String,
      required: true,
      enum: ["user", "assistant"],
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20000,
    },

    feedback: {
      rating: {
        type: String,
        enum: ["positive", "negative"],
        default: undefined,
      },
    },

    // Optional usage information for service monitoring.
    usage: {
      inputTokens: {
        type: Number,
        default: 0,
      },
      outputTokens: {
        type: Number,
        default: 0,
      },
    },

    generationDurationMs: {
      type: Number,
      min: 0,
      default: undefined,
    },

    firstChunkLatencyMs: {
      type: Number,
      min: 0,
      default: undefined,
    },
  },
  {
    timestamps: true,
  }
);

// Retrieve messages in chronological order.
messageSchema.index({ conversation: 1, createdAt: 1 });

// Support user-scoped message queries.
messageSchema.index({ user: 1, createdAt: -1 });

const Message = mongoose.model("Message", messageSchema);

export default Message;