
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Conversation from "@/models/Conversation";

export async function POST(request) {
  try {
    await connectDB();

    const { sessionId } = await request.json();

    if (!sessionId) {
      return NextResponse.json(
        { message: "Session ID is required." },
        { status: 400 }
      );
    }

    const conversation = await Conversation.findOne({ sessionId });

    if (!conversation) {
      return NextResponse.json(
        { message: "Conversation not found." },
        { status: 404 }
      );
    }

    conversation.handoffStatus = "requested";
    await conversation.save();

    return NextResponse.json({
      message: "Human support requested successfully.",
      handoffStatus: conversation.handoffStatus,
    });
  } catch (error) {
    console.error("Handoff request error:", error);

    return NextResponse.json(
      { message: "Something went wrong." },
      { status: 500 }
    );
  }
}
