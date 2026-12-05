
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Ticket from "@/models/Ticket";
import { verifyAdmin } from "@/lib/adminAuth";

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

    const { ticketId, status } = await request.json();

    const allowedStatuses = [
      "open",
      "in-progress",
      "resolved",
      "closed",
    ];

    if (!ticketId || !allowedStatuses.includes(status)) {
      return NextResponse.json(
        { message: "Invalid ticket ID or status." },
        { status: 400 }
      );
    }

    await connectDB();

    const ticket = await Ticket.findByIdAndUpdate(
      ticketId,
      { status },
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

