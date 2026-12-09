import { NextResponse } from "next/server";
import { verifyAgent } from "@/lib/agentAuth";

export async function GET() {
  const agent = await verifyAgent();

  if (!agent) {
    return NextResponse.json(
      { message: "Unauthorized. Agent access required." },
      { status: 401 }
    );
  }

  return NextResponse.json({
    authenticated: true,
    role: agent.role,
    agentId: agent.agentId,
  });
}