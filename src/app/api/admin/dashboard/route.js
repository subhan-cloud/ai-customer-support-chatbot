import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";

import Customer from "@/models/Customer";
import Ticket from "@/models/Ticket";
import Admin from "@/models/Admin";
import Conversation from "@/models/Conversation";
import AgentActivity from "@/models/AgentActivity";

import { verifyAdmin } from "@/lib/adminAuth";

export async function GET() {
    try {
        const admin = await verifyAdmin();

        if (!admin) {
            return NextResponse.json(
                { message: "Unauthorized. Admin access required." },
                { status: 401 }
            );
        }

        await connectDB();

        const totalCustomers = await Customer.countDocuments();
        const activeCustomers = await Customer.countDocuments({
            status: "active",
        });
        const suspendedCustomers = await Customer.countDocuments({
            status: "suspended",
        });
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const newCustomers = await Customer.countDocuments({
            createdAt: { $gte: thirtyDaysAgo },
        });

        const totalTickets = await Ticket.countDocuments();
        const openTickets = await Ticket.countDocuments({
            status: "open",
        });
        const inProgressTickets = await Ticket.countDocuments({
            status: "in-progress",
        });
        const resolvedTickets = await Ticket.countDocuments({
            status: "resolved",
        });
        const closedTickets = await Ticket.countDocuments({
            status: "closed",
        });

        const totalAgents = await Admin.countDocuments({
            role: "agent",
        });
        const availableAgents = await Admin.countDocuments({
            role: "agent",
            availability: "available",
        });
        const busyAgents = await Admin.countDocuments({
            role: "agent",
            availability: "busy",
        });
        const offlineAgents = await Admin.countDocuments({
            role: "agent",
            availability: "offline",
        });
        const totalAgentTicketReplies = await AgentActivity.countDocuments({
            type: "ticket_reply",
        });
        const totalAgentConversationReplies = await AgentActivity.countDocuments({
            type: "conversation_reply",
        });
        const totalAgentResolvedTickets = await AgentActivity.countDocuments({
            type: "ticket_resolved",
        });
        const totalAgentCompletedConversations = await AgentActivity.countDocuments({
            type: "conversation_completed",
        });

        const totalConversations = await Conversation.countDocuments();
        const assignedConversations = await Conversation.countDocuments({
            assignedAgent: { $ne: null },
        });
        const unassignedConversations = await Conversation.countDocuments({
            assignedAgent: null,
        });
        const pendingHandoffs = await Conversation.countDocuments({
            handoffStatus: "requested",
        });
        const completedConversations = await Conversation.countDocuments({
            handoffStatus: "completed",
        });

        return NextResponse.json({
            totalCustomers,
            totalTickets,
            totalAgents,
            totalConversations,
            openTickets,
            inProgressTickets,
            resolvedTickets,
            closedTickets,
            availableAgents,
            busyAgents,
            offlineAgents,
            totalAgentTicketReplies,
            totalAgentConversationReplies,
            totalAgentResolvedTickets,
            totalAgentCompletedConversations,
            activeCustomers,
            suspendedCustomers,
            newCustomers,
            assignedConversations,
            unassignedConversations,
            pendingHandoffs,
            completedConversations,
        });

    } catch (error) {
        console.error("Admin dashboard API error:", error);

        return NextResponse.json(
            { message: "Failed to load dashboard statistics." },
            { status: 500 }
        );
    }
}