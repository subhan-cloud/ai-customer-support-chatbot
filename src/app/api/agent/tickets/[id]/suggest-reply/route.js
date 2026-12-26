import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Ticket from "@/models/Ticket";
import { verifyAgent } from "@/lib/agentAuth";
import { GoogleGenAI } from "@google/genai";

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

        await connectDB();

        const ticket = await Ticket.findOne({
            _id: id,
            assignedAgent: agent.agentId,
        });

        if (!ticket) {
            return NextResponse.json(
                { message: "Ticket not found or not assigned to you." },
                { status: 404 }
            );
        }

        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY,
        });

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: `
        You are a professional customer support agent.

        Ticket subject: ${ticket.subject}
        Ticket description: ${ticket.description}
        Category: ${ticket.category}
        Sentiment: ${ticket.sentiment}

        Write a polite, helpful reply to the customer.
        Do not promise actions that have not been taken.
        Return only the suggested reply.
    `,
        });

        return NextResponse.json({
            suggestion: response.text,
        });

    } catch (error) {
        console.error("Suggest reply error:", error);

        return NextResponse.json(
            { message: "Failed to generate suggestion." },
            { status: 500 }
        );
    }
}