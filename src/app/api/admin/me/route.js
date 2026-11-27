
import { NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/adminAuth";

export async function GET() {
    const admin = await verifyAdmin();

    if (!admin) {
        return NextResponse.json(
            { error: "Unauthorized" },
            { status: 401 }
        );
    }

    return NextResponse.json({
        authenticated: true,
        role: admin.role,
    });
}
