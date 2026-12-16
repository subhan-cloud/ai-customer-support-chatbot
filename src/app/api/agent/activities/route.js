
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import AgentActivity from "@/models/AgentActivity";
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

        const activities = await AgentActivity.find({
            agent: agent.agentId,
        })
            .sort({ createdAt: -1 })
            .limit(10);

        return NextResponse.json({
            activities,
        });

    } catch (error) {
        console.error("Agent activities error:", error);

        return NextResponse.json(
            { message: "Failed to fetch agent activities." },
            { status: 500 }
        );
    }
}
