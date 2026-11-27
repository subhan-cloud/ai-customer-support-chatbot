
import { verifyAdmin } from "@/lib/adminAuth";
import { redirect } from "next/navigation";

export default async function DocumentsLayout({ children }) {
    const admin = await verifyAdmin();

    if (!admin) {
        redirect("/admin/login");
    }

    return children;
}
