
import mongoose from "mongoose";

const agentActivitySchema = new mongoose.Schema(
    {
        agent: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admin",
            required: true,
        },
        type: {
            type: String,
            enum: [
                "ticket_reply",
                "ticket_resolved",
                "conversation_reply",
                "conversation_completed",
            ],
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        relatedId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
        },
        relatedType: {
            type: String,
            enum: ["Ticket", "Conversation"],
            required: true,
        },
    },
    { timestamps: true }
);

const AgentActivity =
    mongoose.models.AgentActivity ||
    mongoose.model("AgentActivity", agentActivitySchema);

export default AgentActivity;
