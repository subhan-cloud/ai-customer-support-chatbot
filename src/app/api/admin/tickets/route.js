
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Ticket from "@/models/Ticket";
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

    const tickets = await Ticket.find()
  .populate("customer", "fullName email")
  .populate("assignedAgent", "fullName email")
  .sort({ createdAt: -1 });

    return NextResponse.json({
      tickets,
      totalTickets: tickets.length,
    });

  } catch (error) {
    console.error("Fetch admin tickets error:", error);

    return NextResponse.json(
      { message: "Failed to fetch support tickets." },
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

    const { ticketId, status, assignedAgent } = await request.json();

    const allowedStatuses = [
      "open",
      "in-progress",
      "resolved",
      "closed",
    ];

    if (
      !ticketId ||
      (status !== undefined && !allowedStatuses.includes(status)) ||
      (status === undefined && assignedAgent === undefined)
    ) {
      return NextResponse.json(
        { message: "Invalid ticket ID or status." },
        { status: 400 }
      );
    }

    await connectDB();

    if (assignedAgent !== undefined && assignedAgent !== null) {
      if (!mongoose.Types.ObjectId.isValid(assignedAgent)) {
        return NextResponse.json(
          { message: "Invalid agent ID." },
          { status: 400 }
        );
      }

      const agentExists = await Admin.findOne({
        _id: assignedAgent,
        role: "agent",
      });

      if (!agentExists) {
        return NextResponse.json(
          { message: "Selected support agent not found." },
          { status: 404 }
        );
      }
    }

    const updateData = {};

    if (status !== undefined) {
      updateData.status = status;
    }

    if (assignedAgent !== undefined) {
      updateData.assignedAgent = assignedAgent;
    }

    const ticket = await Ticket.findByIdAndUpdate(
      ticketId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!ticket) {
      return NextResponse.json(
        { message: "Ticket not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Ticket status updated successfully.",
      ticket,
    });

  } catch (error) {
    console.error("Update ticket status error:", error);

    return NextResponse.json(
      { message: "Failed to update ticket status." },
      { status: 500 }
    );
  }
}

