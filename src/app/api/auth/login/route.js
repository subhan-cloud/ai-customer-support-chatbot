import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Customer from "@/models/Customer";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email?.trim() || !password) {
  return NextResponse.json(
    { message: "Please enter your email and password." },
    { status: 400 }
  );
}

    await connectDB();

    const customer = await Customer.findOne({
  email: email.trim().toLowerCase(),
});

if (!customer) {
  return NextResponse.json(
    { message: "Invalid email or password." },
    { status: 401 }
  );
}

if (customer.status === "suspended") {
  return NextResponse.json(
    { message: "Your account has been suspended. Please contact support." },
    { status: 403 }
  );
}

const isPasswordValid = await bcrypt.compare(
  password,
  customer.passwordHash
);

if (!isPasswordValid) {
  return NextResponse.json(
    { message: "Invalid email or password." },
    { status: 401 }
  );
}

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is not configured");
}

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET
);

const token = await new SignJWT({
  customerId: customer._id.toString(),
  role: "customer",
})
  .setProtectedHeader({ alg: "HS256" })
  .setIssuedAt()
  .setExpirationTime("1d")
  .sign(secret);

  const response = NextResponse.json({
  message: "Login successful",
  customer: {
    id: customer._id.toString(),
    fullName: customer.fullName,
    email: customer.email,
  },
});

response.cookies.set("customerToken", token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
  maxAge: 60 * 60 * 24,
});

return response;

  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}