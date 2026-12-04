import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import connectDB from "@/lib/mongodb";
import Customer from "@/models/Customer";

export async function PATCH(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("customerToken")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 }
      );
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);

    if (payload.role !== "customer" || !payload.customerId) {
      return NextResponse.json(
        { message: "Invalid customer session." },
        { status: 401 }
      );
    }

    const { fullName } = await request.json();

    if (!fullName || !fullName.trim()) {
      return NextResponse.json(
        { message: "Full name is required." },
        { status: 400 }
      );
    }

    await connectDB();

    const customer = await Customer.findByIdAndUpdate(
      payload.customerId,
      { fullName: fullName.trim() },
      { new: true, runValidators: true }
    ).select("fullName email");

    if (!customer) {
      return NextResponse.json(
        { message: "Customer account not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Profile updated successfully.",
      customer: {
        id: customer._id.toString(),
        fullName: customer.fullName,
        email: customer.email,
      },
    });
  } catch (error) {
    console.error("Profile update error:", error);

    return NextResponse.json(
      { message: "Failed to update profile." },
      { status: 500 }
    );
  }
}