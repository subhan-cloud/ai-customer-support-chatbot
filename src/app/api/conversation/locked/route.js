
import connectDB from "@/lib/mongodb";
import Conversation from "@/models/Conversation";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        await connectDB();

        const conversations = await Conversation.find(
            { isLocked: true },
            { sessionId: 1, _id: 0 }
        );

        return NextResponse.json({
            lockedSessions: conversations.map(
                (conversation) => conversation.sessionId
            ),
        });

    } catch (error) {
        console.error("Get locked conversations error:", error);

        return NextResponse.json(
            { error: "Failed to get locked conversations" },
            { status: 500 }
        );
    }
}
