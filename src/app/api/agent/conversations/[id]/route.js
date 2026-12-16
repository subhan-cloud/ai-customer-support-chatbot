
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Conversation from "@/models/Conversation";
import { verifyAgent } from "@/lib/agentAuth";
import AgentActivity from "@/models/AgentActivity";

export async function GET(request, { params }) {
    try {
        const agent = await verifyAgent();

        if (!agent) {
            return NextResponse.json(
                { message: "Unauthorized. Agent access required." },
                { status: 401 }
            );
        }

        const { id } = await params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { message: "Invalid conversation ID." },
                { status: 400 }
            );
        }

        await connectDB();

        const conversation = await Conversation.findOne({
            _id: id,
            assignedAgent: agent.agentId,
        }).populate("messages.senderId", "fullName role");

        if (!conversation) {
            return NextResponse.json(
                { message: "Conversation not found or not assigned to you." },
                { status: 404 }
            );
        }

        return NextResponse.json({ conversation });
    } catch (error) {
        console.error("Fetch agent conversation error:", error);

        return NextResponse.json(
            { message: "Failed to fetch conversation." },
            { status: 500 }
        );
    }
}

export async function POST(request, { params }) {
    try {
        const agent = await verifyAgent();

        if (!agent) {
            return NextResponse.json(
                { message: "Unauthorized. Agent access required." },
                { status: 401 }
            );
        }

        const { id } = await params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { message: "Invalid conversation ID." },
                { status: 400 }
            );
        }

        const { text } = await request.json();

        if (!text || !text.trim()) {
            return NextResponse.json(
                { message: "Message cannot be empty." },
                { status: 400 }
            );
        }

        await connectDB();

        const conversation = await Conversation.findOne({
            _id: id,
            assignedAgent: agent.agentId,
        });

        if (!conversation) {
            return NextResponse.json(
                { message: "Conversation not found or not assigned to you." },
                { status: 404 }
            );
        }

        if (conversation.handoffStatus === "completed") {
            return NextResponse.json(
                { message: "This support conversation has already been completed." },
                { status: 400 }
            );
        }

        const newMessage = {
            role: "agent",
            text: text.trim(),
            senderId: agent.agentId,
        };

        conversation.messages.push(newMessage);

        await conversation.save();

        await AgentActivity.create({
            agent: agent.agentId,
            type: "conversation_reply",
            description: "Replied to a customer conversation",
            relatedId: conversation._id,
            relatedType: "Conversation",
        });

        return NextResponse.json({
            message: "Message sent successfully.",
            conversation,
        });

    } catch (error) {
        console.error("Agent send message API error:", error);

        return NextResponse.json(
            { message: "Failed to send message." },
            { status: 500 }
        );
    }
}

export async function PATCH(request, { params }) {
    try {
        const agent = await verifyAgent();

        if (!agent) {
            return NextResponse.json(
                { message: "Unauthorized. Agent access required." },
                { status: 401 }
            );
        }

        const { id } = await params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { message: "Invalid conversation ID." },
                { status: 400 }
            );
        }

        await connectDB();

        const conversation = await Conversation.findOne({
            _id: id,
            assignedAgent: agent.agentId,
        });

        if (!conversation) {
            return NextResponse.json(
                { message: "Conversation not found or not assigned to you." },
                { status: 404 }
            );
        }

        conversation.handoffStatus = "completed";

        await conversation.save();

        await AgentActivity.create({
            agent: agent.agentId,
            type: "conversation_completed",
            description: "Completed a customer support conversation",
            relatedId: conversation._id,
            relatedType: "Conversation",
        });

        return NextResponse.json({
            message: "Human support completed successfully.",
            conversation,
        });

    } catch (error) {
        console.error("Complete support error:", error);

        return NextResponse.json(
            { message: "Failed to complete human support." },
            { status: 500 }
        );
    }
}


