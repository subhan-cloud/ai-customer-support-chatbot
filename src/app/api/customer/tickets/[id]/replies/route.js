import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import connectDB from "@/lib/mongodb";
import Ticket from "@/models/Ticket";
import Customer from "@/models/Customer";


export async function GET(request, { params }) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("customerToken")?.value;

        if (!token) {
            return NextResponse.json(
                { message: "Please log in first." },
                { status: 401 }
            );
        }

        const secret = new TextEncoder().encode(
            process.env.JWT_SECRET
        );

        const { payload } = await jwtVerify(token, secret);

        if (payload.role !== "customer" || !payload.customerId) {
            return NextResponse.json(
                { message: "Invalid customer session." },
                { status: 401 }
            );
        }

        await connectDB();

        const customer = await Customer.findById(payload.customerId);

        if (!customer) {
            return NextResponse.json(
                { message: "Customer not found." },
                { status: 404 }
            );
        }

        const { id } = await params;

        const ticket = await Ticket.findOne({
            _id: id,
            customer: customer._id,
        });

        if (!ticket) {
            return NextResponse.json(
                { message: "Ticket not found." },
                { status: 404 }
            );
        }

        return NextResponse.json({ ticket });

    } catch (error) {
        console.error("Fetch customer ticket replies error:", error);

        return NextResponse.json(
            { message: "Failed to fetch ticket conversation." },
            { status: 500 }
        );
    }
}

export async function POST(request, { params }) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("customerToken")?.value;

        if (!token) {
            return NextResponse.json(
                { message: "Please log in first." },
                { status: 401 }
            );
        }

        const secret = new TextEncoder().encode(
            process.env.JWT_SECRET
        );

        const { payload } = await jwtVerify(token, secret);

        if (payload.role !== "customer" || !payload.customerId) {
            return NextResponse.json(
                { message: "Invalid customer session." },
                { status: 401 }
            );
        }

        await connectDB();

        const customer = await Customer.findById(payload.customerId);

        if (!customer || customer.status === "suspended") {
            return NextResponse.json(
                { message: "Your account cannot send replies." },
                { status: 403 }
            );
        }

        const { id } = await params;
        const { message } = await request.json();

        if (!message?.trim()) {
            return NextResponse.json(
                { message: "Reply message is required." },
                { status: 400 }
            );
        }

        const ticket = await Ticket.findOne({
            _id: id,
            customer: customer._id,
        });

        if (!ticket) {
            return NextResponse.json(
                { message: "Ticket not found." },
                { status: 404 }
            );
        }

        if (["resolved", "closed"].includes(ticket.status)) {
            return NextResponse.json(
                { message: "This ticket is closed for replies." },
                { status: 400 }
            );
        }

        ticket.replies.push({
            sender: customer._id,
            senderRole: "customer",
            message: message.trim(),
        });

        await ticket.save();

        return NextResponse.json({
            message: "Reply sent successfully.",
            ticket,
        });

    } catch (error) {
        console.error("Customer ticket reply error:", error);

        return NextResponse.json(
            { message: "Failed to send reply." },
            { status: 500 }
        );
    }
}