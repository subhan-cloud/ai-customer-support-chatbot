import { NextResponse } from "next/server";
import { verifyAgent } from "@/lib/agentAuth";
import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";

export async function GET() {
  const agent = await verifyAgent();

  if (!agent) {
    return NextResponse.json(
      { message: "Unauthorized. Agent access required." },
      { status: 401 }
    );
  }

  await connectDB();

  const agentDetails = await Admin.findOne({
    _id: agent.agentId,
    role: "agent",
  }).select("fullName email role availability");

  return NextResponse.json({
    authenticated: true,
    agentId: agent.agentId,
    fullName: agentDetails.fullName,
    email: agentDetails.email,
    role: agentDetails.role,
    availability: agentDetails.availability,
  });
}

export async function PATCH(request) {
  const agent = await verifyAgent();

  if (!agent) {
    return NextResponse.json(
      { message: "Unauthorized. Agent access required." },
      { status: 401 }
    );
  }

  const { availability } = await request.json();

  const allowedStatuses = ["available", "busy", "offline"];

  if (!allowedStatuses.includes(availability)) {
    return NextResponse.json(
      { message: "Invalid availability status." },
      { status: 400 }
    );
  }

  await connectDB();

  const updatedAgent = await Admin.findOneAndUpdate(
    {
      _id: agent.agentId,
      role: "agent",
    },
    { availability },
    { new: true }
  ).select("availability");

  if (!updatedAgent) {
    return NextResponse.json(
      { message: "Agent not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Availability updated successfully.",
    availability: updatedAgent.availability,
  });
}