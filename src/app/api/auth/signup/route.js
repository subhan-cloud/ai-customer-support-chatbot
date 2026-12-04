import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Customer from "@/models/Customer";
import bcrypt from "bcryptjs";

export async function POST(request) {
    try {
        const { fullName, email, password } = await request.json();

        if (!fullName?.trim() || !email?.trim() || !password) {
            return NextResponse.json(
                { message: "Please fill in all required fields." },
                { status: 400 }
            );
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            return NextResponse.json(
                { message: "Please enter a valid email address." },
                { status: 400 }
            );
        }

        if (password.length < 8) {
            return NextResponse.json(
                { message: "Password must be at least 8 characters." },
                { status: 400 }
            );
        }

        const existingCustomer = await Customer.findOne({
            email: email.trim().toLowerCase(),
        });

        if (existingCustomer) {
            return NextResponse.json(
                { message: "An account with this email already exists." },
                { status: 409 }
            );
        }
        const passwordHash = await bcrypt.hash(password, 12);

        const newCustomer = await Customer.create({
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            passwordHash,
        });

        return NextResponse.json(
            {
                message: "Account created successfully!",
                customer: {
                    id: newCustomer._id,
                    fullName: newCustomer.fullName,
                    email: newCustomer.email,
                },
            },
            { status: 201 }
        );

        await connectDB();

    } catch (error) {
        console.error("Signup error:", error);

        return NextResponse.json(
            { message: "Something went wrong. Please try again." },
            { status: 500 }
        );
    }
}