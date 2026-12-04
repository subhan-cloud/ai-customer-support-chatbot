
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Admin from "@/models/Admin";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
const setupSecret = process.env.ADMIN_SETUP_SECRET;

    if (!process.env.ADMIN_SETUP_SECRET ||
        setupSecret !== process.env.ADMIN_SETUP_SECRET) {
      return NextResponse.json(
        { message: "Unauthorized setup request." },
        { status: 401 }
      );
    }

    await connectDB();

    const adminCount = await Admin.countDocuments();

    if (adminCount > 0) {
      return NextResponse.json(
        { message: "An admin account already exists." },
        { status: 403 }
      );
    }

    if (!email?.trim() || !password || password.length < 8) {
      return NextResponse.json(
        { message: "Enter a valid email and a password of at least 8 characters." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const admin = await Admin.create({
      email: email.trim().toLowerCase(),
      passwordHash,
      role: "admin",
    });

    return NextResponse.json(
      {
        message: "First admin account created successfully.",
        admin: {
          id: admin._id.toString(),
          email: admin.email,
          role: admin.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin setup error:", error);

    return NextResponse.json(
      { message: "Failed to create admin account." },
      { status: 500 }
    );
  }
}
