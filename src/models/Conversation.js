
import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
    },

    isLocked: {
      type: Boolean,
      default: false,
    },

    pinHash: {
      type: String,
      default: null,
    },

    messages: [
      {
        role: {
          type: String,
          enum: ["user", "model"],
          required: true,
        },
        text: {
          type: String,
          required: true,
        },
        feedback: {
          type: String,
          enum: ["positive", "negative"],
          default: null,
        },
      },
    ],
  },
  { timestamps: true }
);

const Conversation =
  mongoose.models.Conversation ||
  mongoose.model("Conversation", conversationSchema);

export default Conversation;
