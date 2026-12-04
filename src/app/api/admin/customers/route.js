import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Customer from "@/models/Customer";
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
      .select("fullName email createdAt")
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