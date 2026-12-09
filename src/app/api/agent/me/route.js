import { NextResponse } from "next/server";
import { verifyAgent } from "@/lib/agentAuth";
import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";

export async function GET() {
  const agent = await verifyAgent();

  await connectDB();

const agentDetails = await Admin.findOne({
  _id: agent.agentId,
  role: "agent",
}).select("fullName email role");

  if (!agent) {
    return NextResponse.json(
      { message: "Unauthorized. Agent access required." },
      { status: 401 }
    );
  }

  return NextResponse.json({
    authenticated: true,
    agentId: agent.agentId,
    fullName: agentDetails.fullName,
    email: agentDetails.email,
    role: agentDetails.role,
});
}