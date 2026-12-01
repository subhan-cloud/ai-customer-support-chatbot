import connectDB from "@/lib/mongodb";
import Conversation from "@/models/Conversation";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    await connectDB();

    const { sessionId } = await request.json();

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID is required" },
        { status: 400 }
      );
    }

    const conversation = await Conversation.findOne({
      sessionId,
      isLocked: true,
    });

    if (!conversation) {
      return NextResponse.json(
        { error: "Locked conversation not found" },
        { status: 404 }
      );
    }

    conversation.isLocked = false;
    conversation.pinHash = null;

    await conversation.save();

    const response = NextResponse.json({
      message: "Conversation permanently unlocked",
    });

    response.cookies.delete(`chatUnlock_${sessionId}`);

    return response;
  } catch (error) {
    console.error("Permanent unlock error:", error);

    return NextResponse.json(
      { error: "Failed to unlock conversation" },
      { status: 500 }
    );
  }
}