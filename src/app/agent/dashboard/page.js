"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    LayoutDashboard,
    MessagesSquare,
    MessageSquare,
    CheckCircle,
    Ticket,
    ChartNoAxesColumnIncreasing,
    UserRound,
    LogOut,
} from "lucide-react";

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
    const [activeSection, setActiveSection] = useState("Overview");
    const [totalAssignedTickets, setTotalAssignedTickets] = useState(0);
    const [activities, setActivities] = useState([]);
    const [isActivitiesLoading, setIsActivitiesLoading] = useState(true);
    const [totalTicketReplies, setTotalTicketReplies] = useState(0);
    const [totalConversationReplies, setTotalConversationReplies] = useState(0);
    const [completedConversations, setCompletedConversations] = useState(0);
    const [resolutionRate, setResolutionRate] = useState(0);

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

                const activitiesResponse = await fetch("/api/agent/activities");

                if (activitiesResponse.ok) {
                    const activitiesData = await activitiesResponse.json();
                    setActivities(activitiesData.activities || []);
                }

                setIsActivitiesLoading(false);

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
                    setTotalAssignedTickets(statsData.totalAssignedTickets);
                    setResolvedTickets(statsData.resolvedTickets);

                    setTotalTicketReplies(statsData.totalTicketReplies);
                    setTotalConversationReplies(statsData.totalConversationReplies);
                    setCompletedConversations(statsData.completedConversations);
                    setResolutionRate(statsData.resolutionRate);
                }

            } catch (error) {
                console.error("Agent dashboard loading error:", error);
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
        <div className="flex min-h-screen bg-gray-100">

            {/* Sidebar */}
            <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col bg-slate-900 text-white">

                {/* Brand */}
                <div className="border-b border-slate-700 px-6 py-6">
                    <h1 className="text-xl font-bold tracking-wide">
                        SupportDesk
                    </h1>
                    <p className="mt-1 text-xs text-slate-400">
                        Agent Workspace
                    </p>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-2 px-4 py-6">

                    {[
                        { name: "Overview", icon: LayoutDashboard },
                        { name: "My Conversations", icon: MessagesSquare },
                        { name: "My Tickets", icon: Ticket },
                        { name: "Performance", icon: ChartNoAxesColumnIncreasing },
                        { name: "My Profile", icon: UserRound },
                    ].map((item) => {
                        const Icon = item.icon;

                        return (
                            <button
                                key={item.name}
                                onClick={() => setActiveSection(item.name)}
                                className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${activeSection === item.name
                                    ? "bg-blue-600 text-white"
                                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                                    }`}
                            >
                                <Icon size={19} />
                                {item.name}
                            </button>
                        );
                    })}

                </nav>

                {/* Agent Information */}
                <div className="border-t border-slate-700 p-5">
                    <p className="text-sm font-semibold">
                        {agent?.fullName || "Agent"}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                        {agent?.availability || "offline"}
                    </p>

                    <button
                        onClick={handleLogout}
                        className="mt-4 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-slate-800"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>

            </aside>

            {/* Main Dashboard Content */}
            <main className="min-w-0 flex-1 p-8">
                {activeSection === "Overview" && (
                    <>

                        <div className="mb-8 flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">
                                    Welcome back, {agent?.fullName || "Agent"}
                                </h1>

                                <p className="mt-2 text-sm text-gray-500">
                                    Here's an overview of your support workspace.
                                </p>
                            </div>
                        </div>npm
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

                        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                            {[
                                {
                                    title: "Assigned Conversations",
                                    value: assignedConversations,
                                    icon: MessagesSquare,
                                    color: "bg-blue-50 text-blue-600",
                                    description: "Conversations assigned to you",
                                },
                                {
                                    title: "Open Tickets",
                                    value: openTickets,
                                    icon: Ticket,
                                    color: "bg-amber-50 text-amber-600",
                                    description: "Tickets awaiting resolution",
                                },
                                {
                                    title: "Resolved Tickets",
                                    value: resolvedTickets,
                                    icon: ChartNoAxesColumnIncreasing,
                                    color: "bg-green-50 text-green-600",
                                    description: "Successfully resolved tickets",
                                },
                                {
                                    title: "Today's Activities",
                                    value: 0,
                                    icon: LayoutDashboard,
                                    color: "bg-purple-50 text-purple-600",
                                    description: "Activities completed today",
                                },
                            ].map((item) => {
                                const Icon = item.icon;

                                return (
                                    <div
                                        key={item.title}
                                        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                    >
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-gray-500">
                                                {item.title}
                                            </p>

                                            <div className={`rounded-xl p-3 ${item.color}`}>
                                                <Icon size={21} />
                                            </div>
                                        </div>

                                        <h2 className="mt-5 text-3xl font-bold text-gray-900">
                                            {item.value}
                                        </h2>

                                        <p className="mt-2 text-xs text-gray-500">
                                            {item.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                    </>
                )}

                {(activeSection === "My Conversations" || activeSection === "Overview") && (
                    <>

                        <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

                            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-xl font-semibold text-gray-900">
                                        My Assigned Conversations
                                    </h2>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Manage and respond to your assigned customer conversations.
                                    </p>
                                </div>

                                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                                    {conversations.length} Conversations
                                </span>
                            </div>

                            {isConversationsLoading ? (
                                <p className="py-8 text-center text-sm text-gray-500">
                                    Loading conversations...
                                </p>
                            ) : conversations.length === 0 ? (
                                <div className="rounded-xl bg-gray-50 py-10 text-center">
                                    <MessagesSquare size={32} className="mx-auto text-gray-400" />
                                    <p className="mt-3 text-sm font-medium text-gray-700">
                                        No conversations assigned yet
                                    </p>
                                    <p className="mt-1 text-xs text-gray-500">
                                        New assigned conversations will appear here.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                                    {conversations.map((conversation) => {
                                        const latestCustomerMessage = [...conversation.messages]
                                            .reverse()
                                            .find((message) => message.role === "user");

                                        return (
                                            <div
                                                key={conversation._id}
                                                className="rounded-xl border border-gray-200 p-5 transition hover:border-blue-300 hover:shadow-md"
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div>
                                                        <h3 className="font-semibold text-gray-900">
                                                            Customer Conversation
                                                        </h3>
                                                        <p className="mt-1 text-xs text-gray-500">
                                                            Session: {conversation.sessionId}
                                                        </p>
                                                    </div>

                                                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                                                        Assigned
                                                    </span>
                                                </div>

                                                <div className="mt-5 rounded-lg bg-gray-50 p-4">
                                                    <p className="text-xs font-semibold uppercase text-gray-500">
                                                        Latest Customer Message
                                                    </p>
                                                    <p className="mt-2 text-sm text-gray-700">
                                                        {latestCustomerMessage?.text || "No customer message yet."}
                                                    </p>
                                                </div>

                                                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                                    <div className="text-xs text-gray-500">
                                                        <p>
                                                            Total Messages: {conversation.messages.length}
                                                        </p>
                                                        <p className="mt-1">
                                                            Updated: {new Date(conversation.updatedAt).toLocaleString()}
                                                        </p>
                                                    </div>

                                                    <button
                                                        onClick={() =>
                                                            router.push(`/agent/conversations/${conversation._id}`)
                                                        }
                                                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                                                    >
                                                        Open Conversation
                                                        <MessagesSquare size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                    </>
                )}

                {activeSection === "Overview" && (
                    <>
                        <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-xl font-semibold text-gray-900">
                                        Recent Activity
                                    </h2>
                                    <p className="mt-1 text-sm text-gray-500">
                                        Keep track of your latest support activities.
                                    </p>
                                </div>

                                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                    <ChartNoAxesColumnIncreasing size={21} />
                                </div>
                            </div>

                            <div className="mt-6 space-y-4">
                                {isActivitiesLoading ? (
                                    <p className="text-sm text-gray-500">
                                        Loading activities...
                                    </p>
                                ) : activities.length === 0 ? (
                                    <p className="rounded-xl bg-gray-50 px-4 py-10 text-center text-sm text-gray-500">
                                        No recent activities yet.
                                    </p>
                                ) : (
                                    activities.map((activity) => (
                                        <div
                                            key={activity._id}
                                            className="flex items-start gap-4 rounded-xl bg-gray-50 p-4"
                                        >
                                            <div
                                                className={`rounded-lg p-3 ${activity.type === "ticket_reply"
                                                    ? "bg-blue-50 text-blue-600"
                                                    : activity.type === "conversation_reply"
                                                        ? "bg-purple-50 text-purple-600"
                                                        : activity.type === "ticket_resolved"
                                                            ? "bg-green-50 text-green-600"
                                                            : "bg-gray-100 text-gray-600"
                                                    }`}
                                            >
                                                {activity.type === "ticket_reply" ? (
                                                    <MessageSquare size={20} />
                                                ) : activity.type === "conversation_reply" ? (
                                                    <MessagesSquare size={20} />
                                                ) : (
                                                    <CheckCircle size={20} />
                                                )}
                                            </div>

                                            <div className="flex-1">
                                                <p className="text-sm font-semibold text-gray-900">
                                                    {activity.description}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500">
                                                    {new Date(activity.createdAt).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </>
                )}

                {(activeSection === "Overview" || activeSection === "Performance") && (
                    <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">
                                    Performance Overview
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Track your ticket resolution performance.
                                </p>
                            </div>

                            <div className="rounded-xl bg-green-50 p-3 text-green-600">
                                <ChartNoAxesColumnIncreasing size={21} />
                            </div>
                        </div>

                        <div className="mt-6">
                            <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-sm font-medium text-gray-700">
                                    Ticket Resolution Rate
                                </p>

                                <p className="text-lg font-bold text-gray-900">
                                    {resolutionRate}%
                                </p>
                            </div>

                            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-gray-100">
                                <div
                                    className="h-full rounded-full bg-green-500 transition-all duration-500"
                                    style={{ width: `${resolutionRate}%` }}
                                />
                            </div>

                            <p className="mt-3 text-sm text-gray-500">
                                You have resolved {resolvedTickets} out of {totalAssignedTickets} assigned tickets.
                            </p>
                        </div>

                        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                            <div className="rounded-xl bg-blue-50 p-5">
                                <p className="text-sm font-medium text-blue-700">
                                    Ticket Replies
                                </p>
                                <p className="mt-2 text-2xl font-bold text-blue-900">
                                    {totalTicketReplies}
                                </p>
                            </div>

                            <div className="rounded-xl bg-purple-50 p-5">
                                <p className="text-sm font-medium text-purple-700">
                                    Conversation Replies
                                </p>
                                <p className="mt-2 text-2xl font-bold text-purple-900">
                                    {totalConversationReplies}
                                </p>
                            </div>

                            <div className="rounded-xl bg-green-50 p-5">
                                <p className="text-sm font-medium text-green-700">
                                    Resolved Tickets
                                </p>
                                <p className="mt-2 text-2xl font-bold text-green-900">
                                    {resolvedTickets}
                                </p>
                            </div>

                            <div className="rounded-xl bg-gray-100 p-5">
                                <p className="text-sm font-medium text-gray-700">
                                    Completed Conversations
                                </p>
                                <p className="mt-2 text-2xl font-bold text-gray-900">
                                    {completedConversations}
                                </p>
                            </div>

                        </div>
                    </div>
                )}

                {/* My Assigned Tickets */}
                {(activeSection === "My Tickets" || activeSection === "Overview") && (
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
                                                    <span
                                                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${ticket.status === "open"
                                                            ? "bg-blue-50 text-blue-700"
                                                            : ticket.status === "in-progress"
                                                                ? "bg-amber-50 text-amber-700"
                                                                : ticket.status === "resolved"
                                                                    ? "bg-green-50 text-green-700"
                                                                    : "bg-gray-100 text-gray-600"
                                                            }`}
                                                    >
                                                        {ticket.status.replace("-", " ")}
                                                    </span>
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
                )}

                {activeSection === "My Profile" && (
                    <div className="mt-8 max-w-3xl rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
                        <div className="border-b border-gray-100 pb-6">
                            <h2 className="text-xl font-semibold text-gray-900">
                                My Profile
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                View your account information and current status.
                            </p>
                        </div>

                        <div className="mt-6 space-y-6">
                            <div>
                                <p className="text-sm text-gray-500">Full Name</p>
                                <p className="mt-1 font-semibold text-gray-900">
                                    {agent?.fullName || "Not available"}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">Email Address</p>
                                <p className="mt-1 font-semibold text-gray-900">
                                    {agent?.email || "Not available"}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">Account Role</p>
                                <p className="mt-1 font-semibold capitalize text-gray-900">
                                    {agent?.role || "Agent"}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">Availability</p>
                                <p className="mt-1 font-semibold capitalize text-gray-900">
                                    {agent?.availability || "Offline"}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}