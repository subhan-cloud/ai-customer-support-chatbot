
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Ticket from "@/models/Ticket";
import Admin from "@/models/Admin";
import { verifyAdmin } from "@/lib/adminAuth";
import mongoose from "mongoose";

export async function GET(request, { params }) {
    try {
        const admin = await verifyAdmin();

        if (!admin) {
            return NextResponse.json(
                { message: "Unauthorized. Admin access required." },
                { status: 401 }
            );
        }

        const { id } = await params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json(
                { message: "Invalid ticket ID." },
                { status: 400 }
            );
        }

        await connectDB();

        const ticket = await Ticket.findById(id);

        if (!ticket) {
            return NextResponse.json(
                { message: "Ticket not found." },
                { status: 404 }
            );
        }

        const agents = await Admin.find({ role: "agent" })
            .select("fullName email skills availability");

        const activeTickets = await Ticket.find({
            status: { $in: ["open", "in-progress"] },
            assignedAgent: { $ne: null },
        }).select("assignedAgent");

        const workload = {};

        activeTickets.forEach((item) => {
            const agentId = item.assignedAgent.toString();

            workload[agentId] = (workload[agentId] || 0) + 1;
        });

        const recommendations = agents.map((agent) => {
            const agentSkills = (agent.skills || []).map((skill) =>
                skill.toLowerCase().trim()
            );

            const hasSkillMatch = agentSkills.includes(ticket.category);

            const activeWorkload =
                workload[agent._id.toString()] || 0;

            let score = 0;

            if (hasSkillMatch) score += 60;

            if (agent.availability === "available") {
                score += 25;
            } else if (agent.availability === "busy") {
                score += 10;
            }

            score += Math.max(0, 15 - activeWorkload * 3);

            return {
                _id: agent._id,
                fullName: agent.fullName,
                email: agent.email,
                skills: agent.skills,
                availability: agent.availability,
                activeWorkload,
                hasSkillMatch,
                score,
            };
        });

        recommendations.sort((a, b) => b.score - a.score);

        return NextResponse.json({
            ticketCategory: ticket.category,
            recommendations,
        });

    } catch (error) {
        console.error("Agent recommendations error:", error);

        return NextResponse.json(
            { message: "Failed to generate agent recommendations." },
            { status: 500 }
        );
    }
}
