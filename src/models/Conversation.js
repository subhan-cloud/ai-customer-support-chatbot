
import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
    },

    assignedAgent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
    handoffStatus: {
      type: String,
      enum: ["none", "requested", "assigned", "completed"],
      default: "none",
    },

        aiSummary: {
      type: String,
      default: null,
    },

    summaryGeneratedAt: {
      type: Date,
      default: null,
    },

    isLocked: {
      type: Boolean,
      default: false,
    },

    pinHash: {
      type: String,
      default: null,
    },

    pendingTicket: {
      subject: {
        type: String,
        default: null,
      },
      description: {
        type: String,
        default: null,
      },
      originalRequest: {
  type: String,
  default: null,
},
      category: {
        type: String,
        enum: ["technical", "billing", "account", "general"],
        default: "general",
      },
      priority: {
        type: String,
        enum: ["low", "medium", "high", "urgent"],
        default: "medium",
      },
      sentiment: {
  type: String,
  enum: ["positive", "neutral", "frustrated"],
  default: "neutral",
},
      createdAt: {
        type: Date,
        default: null,
      },
    },

    messages: [
      {
        role: {
          type: String,
          enum: ["user", "model", "agent"],
          required: true,
        },
        text: {
          type: String,
          required: true,
        },
        senderId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Admin",
          default: null,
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
