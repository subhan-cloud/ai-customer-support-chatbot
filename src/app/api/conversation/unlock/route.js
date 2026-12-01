
import connectDB from "@/lib/mongodb";
import Conversation from "@/models/Conversation";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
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

        const conversation = await Conversation.findOne({ sessionId });

        if (!conversation || !conversation.isLocked || !conversation.pinHash) {
            return NextResponse.json(
                { error: "Locked conversation not found" },
                { status: 404 }
            );
        }

        const isPinValid = await bcrypt.compare(
            pin,
            conversation.pinHash
        );

        if (!isPinValid) {
            return NextResponse.json(
                { error: "Incorrect PIN" },
                { status: 401 }
            );
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        const secret = new TextEncoder().encode(
            process.env.JWT_SECRET
        );

        const token = await new SignJWT({ sessionId })
            .setProtectedHeader({ alg: "HS256" })
            .setIssuedAt()
            .setExpirationTime("30m")
            .sign(secret);

        const response = NextResponse.json({
            message: "Conversation unlocked successfully",
        });

        response.cookies.set(`chatUnlock_${sessionId}`, token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/",
            maxAge: 60 * 30,
        });

        return response;

    } catch (error) {
        console.error("Unlock conversation error:", error);

        return NextResponse.json(
            { error: "Failed to unlock conversation" },
            { status: 500 }
        );
    }
}
