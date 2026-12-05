import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Customer from "@/models/Customer";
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

    const customers = await Customer.find()
      .select("fullName email createdAt status")
      .sort({ createdAt: -1 });

    return NextResponse.json({
      customers,
      totalCustomers: customers.length,
    });
  } catch (error) {
    console.error("Fetch customers error:", error);

    return NextResponse.json(
      { message: "Failed to fetch customers." },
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

    const { customerId, status } = await request.json();

    if (!customerId || !["active", "suspended"].includes(status)) {
      return NextResponse.json(
        { message: "Invalid customer ID or account status." },
        { status: 400 }
      );
    }

    await connectDB();

    const customer = await Customer.findByIdAndUpdate(
      customerId,
      { status },
      { new: true, runValidators: true }
    ).select("fullName email status");

    if (!customer) {
      return NextResponse.json(
        { message: "Customer not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Customer status updated successfully.",
      customer,
    });
  } catch (error) {
    console.error("Update customer status error:", error);

    return NextResponse.json(
      { message: "Failed to update customer status." },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const admin = await verifyAdmin();

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized. Admin access required." },
        { status: 401 }
      );
    }

    const { customerId } = await request.json();

    if (!customerId) {
      return NextResponse.json(
        { message: "Customer ID is required." },
        { status: 400 }
      );
    }

    await connectDB();

    const customer = await Customer.findById(customerId);

if (!customer) {
  return NextResponse.json(
    { message: "Customer not found." },
    { status: 404 }
  );
}

await Ticket.updateMany(
  { customer: customerId },
  { $unset: { customer: "" } }
);

await Customer.findByIdAndDelete(customerId);

    if (!customer) {
      return NextResponse.json(
        { message: "Customer not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Customer deleted successfully.",
    });

  } catch (error) {
    console.error("Delete customer error:", error);

    return NextResponse.json(
      { message: "Failed to delete customer." },
      { status: 500 }
    );
  }
}
