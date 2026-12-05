
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 100,
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    profilePictureId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    profilePictureUpdatedAt: {
      type: Date,
      default: null,
    },

    // User personalization preferences
    preferences: {
      theme: {
        type: String,
        enum: ["light", "dark", "system"],
        default: "dark",
      },

      assistantName: {
        type: String,
        default: "AI Assistant",
        trim: true,
        maxlength: 30,
      },

      preferredSpecialist: {
        type: String,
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
        default: "coding",
      },

      responseStyle: {
        type: String,
        enum: ["friendly", "professional", "concise"],
        default: "friendly",
      },
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;
