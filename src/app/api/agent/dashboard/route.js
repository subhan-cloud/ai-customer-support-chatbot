
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Conversation from "@/models/Conversation";
import { verifyAgent } from "@/lib/agentAuth";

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

        return NextResponse.json({
            assignedConversations,
        });
    } catch (error) {
        console.error("Agent dashboard API error:", error);

        return NextResponse.json(
            { message: "Failed to load dashboard statistics." },
            { status: 500 }
        );
    }
}
