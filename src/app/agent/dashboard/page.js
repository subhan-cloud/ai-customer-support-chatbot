"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";


export default function AgentDashboard() {
    const router = useRouter();

    const [agent, setAgent] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [assignedConversations, setAssignedConversations] = useState(0);
    const [conversations, setConversations] = useState([]);
    const [isConversationsLoading, setIsConversationsLoading] = useState(true);
    const [isUpdatingAvailability, setIsUpdatingAvailability] = useState(false);
    const [openTickets, setOpenTickets] = useState(0);
    const [resolvedTickets, setResolvedTickets] = useState(0);
    const [tickets, setTickets] = useState([]);
    const [isTicketsLoading, setIsTicketsLoading] = useState(true);

    const handleAvailabilityChange = async (availability) => {
        try {
            setIsUpdatingAvailability(true);

            const response = await fetch("/api/agent/me", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ availability }),
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Failed to update availability.");
                return;
            }

            setAgent((previousAgent) => ({
                ...previousAgent,
                availability: data.availability,
            }));

        } catch (error) {
            console.error("Availability update error:", error);
            alert("Something went wrong while updating availability.");
        } finally {
            setIsUpdatingAvailability(false);
        }
    };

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

                const conversationsResponse = await fetch("/api/agent/conversations");
                const conversationsData = await conversationsResponse.json();

                if (conversationsResponse.ok) {
                    setConversations(conversationsData.conversations || []);
                }

                const ticketsResponse = await fetch("/api/agent/tickets");

                if (ticketsResponse.ok) {
                    const ticketsData = await ticketsResponse.json();
                    setTickets(ticketsData.tickets);
                }

                setIsTicketsLoading(false);

                const statsResponse = await fetch("/api/agent/dashboard");

                if (statsResponse.ok) {
                    const statsData = await statsResponse.json();
                    setAssignedConversations(statsData.assignedConversations);
                    setOpenTickets(statsData.openTickets);
                    setResolvedTickets(statsData.resolvedTickets);
                }

            } catch (error) {
                router.replace("/agent/login");
            } finally {
                setIsLoading(false);
                setIsConversationsLoading(false);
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
                    <div className="mt-4">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            My Availability
                        </label>

                        <select
                            value={agent.availability || "offline"}
                            onChange={(e) => handleAvailabilityChange(e.target.value)}
                            disabled={isUpdatingAvailability}
                            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                        >
                            <option value="available">Available</option>
                            <option value="busy">Busy</option>
                            <option value="offline">Offline</option>
                        </select>

                        {isUpdatingAvailability && (
                            <p className="mt-2 text-xs text-gray-500">
                                Updating availability...
                            </p>
                        )}
                    </div>
                </div>
            )}

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {[
                    { title: "Assigned Conversations", value: assignedConversations.toString() },
                    { title: "Open Tickets", value: openTickets.toString() },
                    { title: "Resolved Tickets", value: resolvedTickets.toString() },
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
                    My Assigned Conversations
                </h2>

                {isConversationsLoading ? (
                    <p className="mt-6 text-sm text-gray-500">
                        Loading conversations...
                    </p>
                ) : conversations.length === 0 ? (
                    <p className="mt-6 text-center text-sm text-gray-500">
                        No conversations assigned to you yet.
                    </p>
                ) : (
                    <div className="mt-6 space-y-4">
                        {conversations.map((conversation) => {
                            const latestCustomerMessage = [...conversation.messages]
                                .reverse()
                                .find((message) => message.role === "user");

                            return (
                                <div
                                    key={conversation._id}
                                    className="rounded-lg border border-gray-200 p-4"
                                >
                                    <h3 className="font-semibold text-gray-900">
                                        Customer Conversation
                                    </h3>

                                    <p className="mt-2 text-sm text-gray-500">
                                        Session ID: {conversation.sessionId}
                                    </p>

                                    <p className="mt-2 text-sm text-gray-700">
                                        Latest Customer Message:{" "}
                                        {latestCustomerMessage?.text || "No customer message yet."}
                                    </p>

                                    <p className="mt-2 text-xs text-gray-500">
                                        Total Messages: {conversation.messages.length}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Last Updated:{" "}
                                        {new Date(conversation.updatedAt).toLocaleString()}
                                    </p>
                                    <button
                                        onClick={() =>
                                            router.push(`/agent/conversations/${conversation._id}`)
                                        }
                                        className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                                    >
                                        Open Conversation
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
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
            {/* My Assigned Tickets */}
            <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">
                        My Assigned Tickets
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Tickets assigned to you by the admin.
                    </p>
                </div>

                {isTicketsLoading ? (
                    <p className="text-sm text-gray-500">Loading tickets...</p>
                ) : tickets.length === 0 ? (
                    <p className="text-sm text-gray-500">
                        No tickets have been assigned to you yet.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-gray-200 text-xs uppercase text-gray-500">
                                    <th className="px-4 py-3">Subject</th>
                                    <th className="px-4 py-3">Customer</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Created</th>
                                </tr>
                            </thead>

                            <tbody>
                                {tickets.map((ticket) => (
                                    <tr
                                        key={ticket._id}
                                        className="border-b border-gray-100 text-sm"
                                    >
                                        <td className="px-4 py-4">
                                            <button
                                                onClick={() => router.push(`/agent/tickets/${ticket._id}`)}
                                                className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
                                            >
                                                {ticket.subject}
                                            </button>
                                        </td>

                                        <td className="px-4 py-4 text-gray-600">
                                            {ticket.customer?.fullName || "Unknown"}
                                        </td>

                                        <td className="px-4 py-4">
                                            {ticket.status}
                                        </td>

                                        <td className="px-4 py-4 text-gray-600">
                                            {new Date(ticket.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}