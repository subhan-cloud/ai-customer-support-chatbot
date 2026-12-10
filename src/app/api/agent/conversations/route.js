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

        const conversations = await Conversation.find({
            assignedAgent: agent.agentId,
        })
            .select("sessionId messages assignedAgent createdAt updatedAt")
            .sort({ updatedAt: -1 });

        return NextResponse.json({ conversations });
    } catch (error) {
        console.error("Agent conversations API error:", error);

        return NextResponse.json(
            { message: "Failed to fetch assigned conversations." },
            { status: 500 }
        );
    }
}