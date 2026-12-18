
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Conversation from "@/models/Conversation";
import { verifyAdmin } from "@/lib/adminAuth";
import Admin from "@/models/Admin";
import mongoose from "mongoose";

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

        const conversations = await Conversation.find()
    .select("sessionId messages assignedAgent handoffStatus createdAt updatedAt")
    .populate("assignedAgent", "fullName email")
    .sort({ updatedAt: -1 });

        return NextResponse.json({
            conversations,
        });
    } catch (error) {
        console.error("Admin conversations API error:", error);

        return NextResponse.json(
            { message: "Failed to fetch conversations." },
            { status: 500 }
        );
    }
}

export async function PATCH(request) {
    try {
        const admin = await verifyAdmin();

        if (!admin) {
            return NextResponse.json(
                { message: "Unauthorized. Admin access required." },
                { status: 401 }
            );
        }

        await connectDB();

        const { conversationId, agentId } = await request.json();

        if (!mongoose.Types.ObjectId.isValid(conversationId)) {
            return NextResponse.json(
                { message: "Invalid conversation ID." },
                { status: 400 }
            );
        }

        let assignedAgent = null;

        if (agentId) {
            if (!mongoose.Types.ObjectId.isValid(agentId)) {
                return NextResponse.json(
                    { message: "Invalid agent ID." },
                    { status: 400 }
                );
            }

            const agent = await Admin.findOne({
                _id: agentId,
                role: "agent",
            });

            if (!agent) {
                return NextResponse.json(
                    { message: "Support agent not found." },
                    { status: 404 }
                );
            }

            assignedAgent = agent._id;
        }

        const conversation = await Conversation.findById(conversationId);

        if (conversation) {
            conversation.assignedAgent = assignedAgent;

            if (conversation.handoffStatus === "requested" && assignedAgent) {
                conversation.handoffStatus = "assigned";
            }

            await conversation.save();
        }

        if (!conversation) {
            return NextResponse.json(
                { message: "Conversation not found." },
                { status: 404 }
            );
        }

        return NextResponse.json({
            message: "Conversation assignment updated successfully.",
            conversation,
        });
    } catch (error) {
        console.error("Assign conversation error:", error);

        return NextResponse.json(
            { message: "Failed to update conversation assignment." },
            { status: 500 }
        );
    }
}
