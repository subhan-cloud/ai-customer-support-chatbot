import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import connectDB from "@/lib/mongodb";
import Customer from "@/models/Customer";

export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("customerToken")?.value;

        if (!token) {
            return NextResponse.json(
                { message: "Not authenticated" },
                { status: 401 }
            );
        }

        let payload;

        try {
            const secret = new TextEncoder().encode(
                process.env.JWT_SECRET
            );

            const verified = await jwtVerify(token, secret);
            payload = verified.payload;

        } catch (error) {
            return NextResponse.json(
                { message: "Invalid or expired session." },
                { status: 401 }
            );
        }

        if (payload.role !== "customer" || !payload.customerId) {
            return NextResponse.json(
                { message: "Invalid customer session." },
                { status: 401 }
            );
        }

        await connectDB();

        const customer = await Customer.findById(payload.customerId)
            .select("fullName email status");

        if (!customer) {
            return NextResponse.json(
                { message: "Customer account not found." },
                { status: 401 }
            );
        }

        if (customer.status === "suspended") {
            const response = NextResponse.json(
                { message: "Your account has been suspended." },
                { status: 403 }
            );

            response.cookies.delete("customerToken");

            return response;
        }

        return NextResponse.json({
            customer: {
                id: customer._id.toString(),
                fullName: customer.fullName,
                email: customer.email,
            },
        });

    } catch (error) {
        console.error("Customer session error:", error);

        return NextResponse.json(
            { message: "Something went wrong." },
            { status: 500 }
        );
    }
}