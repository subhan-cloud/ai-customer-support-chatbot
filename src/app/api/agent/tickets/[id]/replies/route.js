import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Ticket from "@/models/Ticket";
import { verifyAgent } from "@/lib/agentAuth";
import AgentActivity from "@/models/AgentActivity";
import Conversation from "@/models/Conversation";

export async function POST(request, { params }) {
    try {
        const agent = await verifyAgent();

        if (!agent) {
            return NextResponse.json(
                { message: "Unauthorized. Agent access required." },
                { status: 401 }
            );
        }

        const { id } = await params;
        const { message } = await request.json();

        if (!message?.trim()) {
            return NextResponse.json(
                { message: "Reply message is required." },
                { status: 400 }
            );
        }

        await connectDB();

        const ticket = await Ticket.findOne({
            _id: id,
            assignedAgent: agent.agentId,
        });

        if (!ticket) {
            return NextResponse.json(
                { message: "Ticket not found or not assigned to you." },
                { status: 404 }
            );
        }

        if (["resolved", "closed"].includes(ticket.status)) {
            return NextResponse.json(
                { message: "This ticket is closed for replies." },
                { status: 400 }
            );
        }

        if (!ticket.replies) {
            ticket.replies = [];
        }

        ticket.replies.push({
            sender: agent.agentId,
            senderRole: "agent",
            message: message.trim(),
        });

        await ticket.save();

        if (ticket.sessionId) {
            const conversation = await Conversation.findOne({
                sessionId: ticket.sessionId,
            });

            if (conversation) {
                conversation.messages.push({
                    role: "agent",
                    text: message.trim(),
                    senderId: agent.agentId,
                });

                await conversation.save();
            }
        }

        await AgentActivity.create({
            agent: agent.agentId,
            type: "ticket_reply",
            description: `Replied to ticket: ${ticket.subject}`,
            relatedId: ticket._id,
            relatedType: "Ticket",
        });

        return NextResponse.json({
            message: "Reply sent successfully.",
            ticket,
        });

    } catch (error) {
        console.error("Agent ticket reply error:", error);

        return NextResponse.json(
            { message: "Failed to send reply." },
            { status: 500 }
        );
    }
}