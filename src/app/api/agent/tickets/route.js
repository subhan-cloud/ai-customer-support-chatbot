
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Ticket from "@/models/Ticket";
import { verifyAgent } from "@/lib/agentAuth";
import Customer from "@/models/Customer";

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

        const tickets = await Ticket.find({
            assignedAgent: agent.agentId,
        })
            .populate("customer", "fullName email")
            .sort({ createdAt: -1 });

        return NextResponse.json({
            tickets,
            totalTickets: tickets.length,
        });

    } catch (error) {
        console.error("Fetch agent tickets error:", error);

        return NextResponse.json(
            { message: "Failed to fetch assigned tickets." },
            { status: 500 }
        );
    }
}
