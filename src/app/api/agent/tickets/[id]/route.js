import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Ticket from "@/models/Ticket";
import { verifyAgent } from "@/lib/agentAuth";
import AgentActivity from "@/models/AgentActivity";

export async function GET(request, { params }) {
    try {
        const agent = await verifyAgent();

        if (!agent) {
            return NextResponse.json(
                { message: "Unauthorized. Agent access required." },
                { status: 401 }
            );
        }

        const { id } = await params;

        await connectDB();

        const ticket = await Ticket.findOne({
            _id: id,
            assignedAgent: agent.agentId,
        }).populate("customer", "fullName email");

        if (!ticket) {
            return NextResponse.json(
                { message: "Ticket not found or not assigned to you." },
                { status: 404 }
            );
        }

        return NextResponse.json({ ticket });

    } catch (error) {
        console.error("Fetch ticket details error:", error);

        return NextResponse.json(
            { message: "Failed to fetch ticket details." },
            { status: 500 }
        );
    }
}

export async function PATCH(request, { params }) {
    try {
        const agent = await verifyAgent();

        if (!agent) {
            return NextResponse.json(
                { message: "Unauthorized. Agent access required." },
                { status: 401 }
            );
        }

        const { id } = await params;
        const { status } = await request.json();

        const allowedStatuses = ["open", "in-progress", "resolved"];

        if (!allowedStatuses.includes(status)) {
            return NextResponse.json(
                { message: "Invalid ticket status." },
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

        const previousStatus = ticket.status;

        ticket.status = status;
        await ticket.save();

        if (status === "resolved" && previousStatus !== "resolved") {
            await AgentActivity.create({
                agent: agent.agentId,
                type: "ticket_resolved",
                description: `Resolved ticket: ${ticket.subject}`,
                relatedId: ticket._id,
                relatedType: "Ticket",
            });
        }

        await ticket.populate("customer", "fullName email");

        return NextResponse.json({
            message: "Ticket status updated successfully.",
            ticket,
        });

    } catch (error) {
        console.error("Update ticket status error:", error);

        return NextResponse.json(
            { message: "Failed to update ticket status." },
            { status: 500 }
        );
    }
}