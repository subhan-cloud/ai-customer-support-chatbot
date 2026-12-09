"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AgentDashboard() {
    const router = useRouter();

    const [agent, setAgent] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [assignedConversations, setAssignedConversations] = useState(0);

    const handleLogout = async () => {
        try {
            const response = await fetch("/api/agent/logout", {
                method: "POST",
            });

            if (response.ok) {
                router.push("/agent/login");
                router.refresh();
            }
        } catch (error) {
            console.error("Agent logout error:", error);
        }
    };

    useEffect(() => {
        const checkAgent = async () => {
            try {
                const response = await fetch("/api/agent/me");
                const data = await response.json();

                if (!response.ok) {
                    router.replace("/agent/login");
                    return;
                }

                setAgent(data);

                const statsResponse = await fetch("/api/agent/dashboard");

                if (statsResponse.ok) {
                    const statsData = await statsResponse.json();
                    setAssignedConversations(statsData.assignedConversations);
                }

            } catch (error) {
                router.replace("/agent/login");
            } finally {
                setIsLoading(false);
            }
        };

        checkAgent();
    }, [router]);

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p className="text-gray-500">Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Agent Dashboard
                    </h1>

                    <p className="mt-2 text-gray-600">
                        Welcome to your support workspace.
                    </p>
                </div>

                <button
                    onClick={handleLogout}
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                >
                    Logout
                </button>
            </div>
            {agent && (
                <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="text-sm font-semibold text-gray-500">
                        Logged-in Agent
                    </h2>

                    <p className="mt-2 font-medium text-gray-900">
                        {agent.fullName}
                    </p>

                    <p className="mt-1 text-sm text-gray-600">
                        {agent.email}
                    </p>

                    <p className="mt-1 text-sm text-gray-600">
                        Role: {agent.role}
                    </p>
                </div>
            )}

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    { title: "Assigned Conversations", value: assignedConversations.toString() },
                    { title: "Open Tickets", value: "0" },
                    { title: "Resolved Tickets", value: "0" },
                    { title: "Today's Activities", value: "0" },
                ].map((item) => (
                    <div
                        key={item.title}
                        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                    >
                        <p className="text-sm font-medium text-gray-500">
                            {item.title}
                        </p>

                        <h2 className="mt-3 text-3xl font-bold text-gray-900">
                            {item.value}
                        </h2>
                    </div>
                ))}
            </div>

            <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-gray-900">
                    Recent Activity
                </h2>

                <div className="mt-6 py-8 text-center">
                    <p className="text-sm text-gray-500">
                        No recent activities yet.
                    </p>
                </div>
            </div>
        </div>
    );
}