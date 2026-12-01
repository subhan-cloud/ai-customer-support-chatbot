
import connectDB from "@/lib/mongodb";
import Conversation from "@/models/Conversation";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(request) {
    try {
        await connectDB();

        const { sessionId, pin } = await request.json();

        if (!sessionId || !pin) {
            return NextResponse.json(
                { error: "Session ID and PIN are required" },
                { status: 400 }
            );
        }

        if (!/^\d{4,6}$/.test(pin)) {
            return NextResponse.json(
                { error: "PIN must contain 4 to 6 digits" },
                { status: 400 }
            );
        }

        const conversation = await Conversation.findOne({ sessionId });

        if (!conversation) {
            return NextResponse.json(
                { error: "Conversation not found" },
                { status: 404 }
            );
        }

        if (conversation.isLocked) {
            return NextResponse.json(
                { error: "Conversation is already locked" },
                { status: 409 }
            );
        }

        conversation.isLocked = true;
        conversation.pinHash = await bcrypt.hash(pin, 12);

        await conversation.save();

        return NextResponse.json({
            message: "Conversation locked successfully",
        });

    } catch (error) {
        console.error("Lock conversation error:", error);

        return NextResponse.json(
            { error: "Failed to lock conversation" },
            { status: 500 }
        );
    }
}
