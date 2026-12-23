import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";
import bcrypt from "bcryptjs";
import { verifyAdmin } from "@/lib/adminAuth";

export async function POST(request) {
    try {
        const admin = await verifyAdmin();

        if (!admin) {
            return NextResponse.json(
                { message: "Unauthorized. Admin access required." },
                { status: 401 }
            );
        }

        await connectDB();

        const { fullName, email, password, skills = [] } = await request.json();

        if (!fullName || !email || !password) {
            return NextResponse.json(
                { message: "All fields are required." },
                { status: 400 }
            );
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingAgent = await Admin.findOne({
            email: normalizedEmail,
        });

        if (existingAgent) {
            return NextResponse.json(
                { message: "An account with this email already exists." },
                { status: 409 }
            );
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const agent = await Admin.create({
            fullName: fullName.trim(),
            email: normalizedEmail,
            passwordHash,
            role: "agent",
            skills,
        });

        return NextResponse.json(
            {
                message: "Agent account created successfully.",
               agent: {
    _id: agent._id.toString(),
    fullName: agent.fullName,
    email: agent.email,
    role: agent.role,
    skills: agent.skills,
    availability: agent.availability,
    createdAt: agent.createdAt,
},
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Create agent error:", error);

        return NextResponse.json(
            { message: "Failed to create agent." },
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        const admin = await verifyAdmin();

        if (!admin) {
            return NextResponse.json(
                { message: "Unauthorized. Admin access required." },
                { status: 401 }
            );
        }

        await connectDB();

        const agents = await Admin.find({ role: "agent" })
            .select("fullName email role availability skills createdAt")
            .sort({ createdAt: -1 });

        return NextResponse.json({ agents });
    } catch (error) {
        console.error("Fetch agents error:", error);

        return NextResponse.json(
            { message: "Failed to fetch agents." },
            { status: 500 }
        );
    }
}