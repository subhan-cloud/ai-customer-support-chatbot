
import { jwtVerify } from "jose";
import { cookies } from "next/headers";

export async function verifyAdmin() {
    try {
        const cookieStore = await cookies();

        const token = cookieStore.get("adminToken")?.value;

        if (!token || !process.env.JWT_SECRET) {
            return null;
        }

        const secret = new TextEncoder().encode(
            process.env.JWT_SECRET
        );

        const { payload } = await jwtVerify(token, secret);

        if (payload.role !== "admin") {
            return null;
        }

        return payload;

    } catch (error) {
        return null;
    }
}
