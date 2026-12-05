import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { NextResponse } from "next/server";

export async function POST(request) {
    try {
        await connectDB();

        const { email, password } = await request.json();

        if (!email || !password) {
            return NextResponse.json(
                { error: "Email and password are required" },
                { status: 400 }
            );
        }
        const agent = await Admin.findOne({
            email: email.trim().toLowerCase(),
            role: "agent",
        });

        if (!agent) {
            return NextResponse.json(
                { error: "Invalid email or password" },
                { status: 401 }
            );
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            agent.passwordHash
        );

        if (!isPasswordValid) {
            return NextResponse.json(
                { error: "Invalid email or password" },
                { status: 401 }
            );
        }
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }
        const secret = new TextEncoder().encode(
            process.env.JWT_SECRET
        );

        const token = await new SignJWT({
            agentId: agent._id.toString(),
            role: agent.role,
        })
            .setProtectedHeader({ alg: "HS256" })
            .setIssuedAt()
            .setExpirationTime("1d")
            .sign(secret);

        const response = NextResponse.json({
            message: "Agent login successful",
        });

        response.cookies.set("agentToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/",
            maxAge: 60 * 60 * 24,
        });

        return response;
    } catch (error) {
        console.error("Agent login error:", error);

        return NextResponse.json(
            { error: "Login failed" },
            { status: 500 }
        );
    }
}