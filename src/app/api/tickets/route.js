
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import connectDB from "@/lib/mongodb";
import Ticket from "@/models/Ticket";
import Customer from "@/models/Customer";
import Admin from "@/models/Admin";

function detectTicketSentiment(message) {
  const text = message.toLowerCase();

  // Frustrated sentiment
  if (
    /angry|frustrated|furious|terrible|worst|disappointed|unacceptable|fed up|ridiculous|waste of time|very upset/.test(text)
  ) {
    return "frustrated";
  }

  // Positive sentiment
  if (
    /thank you|thanks|great|excellent|awesome|happy|appreciate|wonderful|satisfied/.test(text)
  ) {
    return "positive";
  }

  return "neutral";
}

export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("customerToken")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 }
      );
    }

    const secret = new TextEncoder().encode(
      process.env.JWT_SECRET
    );

    const { payload } = await jwtVerify(token, secret);

    if (payload.role !== "customer" || !payload.customerId) {
      return NextResponse.json(
        { message: "Invalid customer session." },
        { status: 401 }
      );
    }

    await connectDB();

    const customer = await Customer.findById(payload.customerId);

    if (!customer || customer.status === "suspended") {
      return NextResponse.json(
        { message: "Your account cannot create tickets." },
        { status: 403 }
      );
    }

    const { subject, description } = await request.json();

    if (!subject?.trim() || !description?.trim()) {
      return NextResponse.json(
        { message: "Subject and description are required." },
        { status: 400 }
      );
    }

    const availableAgents = await Admin.find({
      role: "agent",
      availability: "available",
    });

    const matchingAgents = availableAgents.filter((agent) =>
      agent.skills?.includes("general")
    );

    const rankedAgents = await Promise.all(
      matchingAgents.map(async (agent) => {
        const activeWorkload = await Ticket.countDocuments({
          assignedAgent: agent._id,
          status: { $in: ["open", "in-progress"] },
        });

        return {
          agent,
          activeWorkload,
        };
      })
    );

    rankedAgents.sort(
      (a, b) => a.activeWorkload - b.activeWorkload
    );

    const bestAgent = rankedAgents[0] || null;

    const sentiment = detectTicketSentiment(
      `${subject} ${description}`
    );

    const finalPriority =
      sentiment === "frustrated" ? "high" : "medium";

    const ticket = await Ticket.create({
      customer: customer._id,
      subject: subject.trim(),
      description: description.trim(),
      sentiment: sentiment,
      priority: finalPriority,
      assignedAgent: bestAgent?.agent._id || null,
    });

    return NextResponse.json(
      {
        message: "Support ticket created successfully.",
        ticket,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Create ticket error:", error);

    return NextResponse.json(
      { message: "Failed to create support ticket." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("customerToken")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 }
      );
    }

    const secret = new TextEncoder().encode(
      process.env.JWT_SECRET
    );

    const { payload } = await jwtVerify(token, secret);

    if (payload.role !== "customer" || !payload.customerId) {
      return NextResponse.json(
        { message: "Invalid customer session." },
        { status: 401 }
      );
    }

    await connectDB();

    const customer = await Customer.findById(payload.customerId);

    if (!customer || customer.status === "suspended") {
      return NextResponse.json(
        { message: "Your account cannot access tickets." },
        { status: 403 }
      );
    }

    const tickets = await Ticket.find({
      customer: customer._id,
    }).sort({ createdAt: -1 });

    return NextResponse.json({
      tickets,
      totalTickets: tickets.length,
    });

  } catch (error) {
    console.error("Fetch tickets error:", error);

    return NextResponse.json(
      { message: "Failed to fetch support tickets." },
      { status: 500 }
    );
  }
}

