import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    specialist: {
      type: String,
      required: true,
      enum: [
        "finance",
        "career",
        "coding",
        "study",
        "health",
        "business",
        "writing",
        "travel",
      ],
    },

    title: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "New conversation",
    },

    lastMessageAt: {
      type: Date,
      default: Date.now,
    },

    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Efficiently retrieve a user's recent conversations.
conversationSchema.index(
  { user: 1, isArchived: 1, lastMessageAt: -1 },
  { name: "user_active_conversations" }
);

const Conversation = mongoose.model(
  "Conversation",
  conversationSchema
);

export default Conversation;