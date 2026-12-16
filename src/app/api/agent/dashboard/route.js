
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Conversation from "@/models/Conversation";
import { verifyAgent } from "@/lib/agentAuth";
import Ticket from "@/models/Ticket";
import AgentActivity from "@/models/AgentActivity";

export async function GET() {
    try {
        const agent = await verifyAgent();

        if (!agent) {
            return NextResponse.json(
                { message: "Unauthorized. Agent access required." },
                { status: 401 }
            );
        }

        await connectDB();

        const assignedConversations = await Conversation.countDocuments({
            assignedAgent: agent.agentId,
        });

        const openTickets = await Ticket.countDocuments({
            assignedAgent: agent.agentId,
            status: "open",
        });

        const totalAssignedTickets = await Ticket.countDocuments({
            assignedAgent: agent.agentId,
        });

        const resolvedTickets = await Ticket.countDocuments({
            assignedAgent: agent.agentId,
            status: "resolved",
        });

        const totalTicketReplies = await AgentActivity.countDocuments({
            agent: agent.agentId,
            type: "ticket_reply",
        });

        const totalConversationReplies = await AgentActivity.countDocuments({
            agent: agent.agentId,
            type: "conversation_reply",
        });

        const completedConversations = await AgentActivity.countDocuments({
            agent: agent.agentId,
            type: "conversation_completed",
        });

        const resolutionRate =
    totalAssignedTickets > 0
        ? Math.round((resolvedTickets / totalAssignedTickets) * 100)
        : 0;

        return NextResponse.json({
            assignedConversations,
            totalAssignedTickets,
            openTickets,
            resolvedTickets,
            totalTicketReplies,
            totalConversationReplies,
            completedConversations,
            resolutionRate,
        });
    } catch (error) {
        console.error("Agent dashboard API error:", error);

        return NextResponse.json(
            { message: "Failed to load dashboard statistics." },
            { status: 500 }
        );
    }
}
