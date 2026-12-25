
"use client";

import { useEffect, useState } from "react";

export default function AdminTicketsPage() {
    const [tickets, setTickets] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
    const [agents, setAgents] = useState([]);
    const [isUpdatingAssignment, setIsUpdatingAssignment] = useState(false);
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [sortBy, setSortBy] = useState("newest");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
    const [recommendations, setRecommendations] = useState([]);
    const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);
    const [recommendationError, setRecommendationError] = useState("");

    useEffect(() => {
        async function fetchTickets() {
            try {
                const response = await fetch("/api/admin/tickets");
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch tickets.");
                }

                setTickets(data.tickets);
            } catch (error) {
                setError(error.message);
            } finally {
                setIsLoading(false);
            }
        }

        fetchTickets();
    }, []);

    useEffect(() => {
        async function fetchAgents() {
            try {
                const response = await fetch("/api/admin/agents");
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch agents.");
                }

                setAgents(data.agents || []);
            } catch (error) {
                setError(error.message);
            }
        }

        fetchAgents();
    }, []);

    async function handleUpdateStatus(ticketId, newStatus) {
        if (isUpdatingStatus) return;

        setIsUpdatingStatus(true);
        setError("");

        try {
            const response = await fetch("/api/admin/tickets", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ticketId,
                    status: newStatus,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update ticket status.");
            }

            setTickets((previousTickets) =>
                previousTickets.map((ticket) =>
                    ticket._id === ticketId
                        ? { ...ticket, status: data.ticket.status }
                        : ticket
                )
            );

            setSelectedTicket((previousTicket) =>
                previousTicket && previousTicket._id === ticketId
                    ? { ...previousTicket, status: data.ticket.status }
                    : previousTicket
            );

        } catch (error) {
            setError(error.message);
        } finally {
            setIsUpdatingStatus(false);
        }
    }

    async function handleAssignAgent(ticketId, assignedAgent) {
        if (isUpdatingAssignment) return;

        setIsUpdatingAssignment(true);
        setError("");

        try {
            const response = await fetch("/api/admin/tickets", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ticketId,
                    assignedAgent: assignedAgent || null,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to assign agent.");
            }

            setTickets((previousTickets) =>
                previousTickets.map((ticket) =>
                    ticket._id === ticketId
                        ? { ...ticket, assignedAgent: data.ticket.assignedAgent }
                        : ticket
                )
            );

            setSelectedTicket((previousTicket) =>
                previousTicket && previousTicket._id === ticketId
                    ? { ...previousTicket, assignedAgent: data.ticket.assignedAgent }
                    : previousTicket
            );

        } catch (error) {
            setError(error.message);
        } finally {
            setIsUpdatingAssignment(false);
        }
    }

    async function fetchRecommendations(ticketId) {
        setIsLoadingRecommendations(true);
        setRecommendationError("");
        setRecommendations([]);

        try {
            const response = await fetch(
                `/api/admin/tickets/${ticketId}/recommendations`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to fetch recommendations."
                );
            }

            setRecommendations(data.recommendations || []);
        } catch (error) {
            setRecommendationError(error.message);
        } finally {
            setIsLoadingRecommendations(false);
        }
    }

    function handleOpenTicket(ticket) {
        setSelectedTicket(ticket);
        setIsTicketModalOpen(true);
        fetchRecommendations(ticket._id);
    }

    const filteredTickets = tickets.filter((ticket) => {
        const query = searchQuery.trim().toLowerCase();

        const matchesSearch = [
            ticket.subject,
            ticket.customer?.fullName,
            ticket.customer?.email,
        ].some((value) => value?.toLowerCase().includes(query));

        return (
            matchesSearch &&
            (categoryFilter === "all" ||
                ticket.category === categoryFilter) &&
            (priorityFilter === "all" ||
                ticket.priority === priorityFilter) &&
            (statusFilter === "all" ||
                ticket.status === statusFilter)
        );
    });

    const priorityRank = {
        urgent: 4,
        high: 3,
        medium: 2,
        low: 1,
    };

    const sortedTickets = [...filteredTickets].sort((a, b) => {
        if (sortBy === "priority") {
            return (priorityRank[b.priority] || 2) -
                (priorityRank[a.priority] || 2);
        }

        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();

        return sortBy === "oldest" ? dateA - dateB : dateB - dateA;
    });

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-7xl">
                <h1 className="text-2xl font-bold text-gray-900">
                    Ticket Management
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    View and manage customer support tickets.
                </p>

                <div className="mt-6">
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Search Tickets
                    </label>

                    <input
                        type="text"
                        placeholder="Search by subject, name or email..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full max-w-md rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                    />
                </div>

                <div className="mt-6">
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Category
                    </label>

                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
                    >
                        <option value="all">All Categories</option>
                        <option value="technical">Technical</option>
                        <option value="billing">Billing</option>
                        <option value="account">Account</option>
                        <option value="general">General</option>
                    </select>
                </div>

                <div className="mt-4">
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Priority
                    </label>

                    <select
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
                    >
                        <option value="all">All Priorities</option>
                        <option value="urgent">Urgent</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                    </select>
                </div>

                <div className="mt-4">
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Status
                    </label>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
                    >
                        <option value="all">All Statuses</option>
                        <option value="open">Open</option>
                        <option value="in-progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                    </select>
                </div>

                <div className="mt-4">
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                        Sort By
                    </label>

                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
                    >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="priority">Highest Priority First</option>
                    </select>
                </div>

                {isLoading ? (
                    <p className="mt-8 text-gray-500">
                        Loading tickets...
                    </p>
                ) : error ? (
                    <p className="mt-8 text-red-600">{error}</p>
                ) : sortedTickets.length === 0 ? (
                    <div className="mt-8 rounded-xl border bg-white p-8 text-center">
                        <h2 className="font-semibold text-gray-800">
                            {tickets.length === 0
                                ? "No support tickets found"
                                : "No matching tickets found"}
                        </h2>
                        <p className="mt-2 text-sm text-gray-500">
                            Customer support tickets will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="mt-8 overflow-x-auto rounded-xl border bg-white">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-6 py-4">Subject</th>
                                    <th className="px-6 py-4">Customer</th>
                                    <th className="px-6 py-4">Email</th>
                                    <th className="px-6 py-4">Category</th>
                                    <th className="px-6 py-4">Priority</th>
                                    <th className="px-6 py-4">Sentiment</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Assigned Agent</th>
                                    <th className="px-6 py-4">Created</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {sortedTickets.map((ticket) => (
                                    <tr key={ticket._id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleOpenTicket(ticket)}
                                                className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
                                            >
                                                {ticket.subject}
                                            </button>
                                        </td>

                                        <td className="px-6 py-4 text-gray-700">
                                            {ticket.customer?.fullName || "Deleted Customer"}
                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {ticket.customer?.email || "Unavailable"}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium capitalize text-blue-700">
                                                {ticket.category || "general"}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${{
                                                    low: "bg-green-100 text-green-700",
                                                    medium: "bg-yellow-100 text-yellow-700",
                                                    high: "bg-orange-100 text-orange-700",
                                                    urgent: "bg-red-100 text-red-700",
                                                }[ticket.priority] || "bg-yellow-100 text-yellow-700"
                                                    }`}
                                            >
                                                {ticket.priority || "medium"}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${{
                                                        frustrated: "bg-red-100 text-red-700",
                                                        neutral: "bg-gray-100 text-gray-700",
                                                        positive: "bg-green-100 text-green-700",
                                                    }[ticket.sentiment] || "bg-gray-100 text-gray-700"
                                                    }`}
                                            >
                                                {ticket.sentiment || "neutral"}
                                            </span>
                                        </td>


                                        <td className="px-6 py-4">
                                            <select
                                                value={ticket.status}
                                                onChange={(e) =>
                                                    handleUpdateStatus(ticket._id, e.target.value)
                                                }
                                                disabled={isUpdatingStatus}
                                                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 outline-none focus:border-blue-500 disabled:opacity-50"
                                            >
                                                <option value="open">Open</option>
                                                <option value="in-progress">In Progress</option>
                                                <option value="resolved">Resolved</option>
                                                <option value="closed">Closed</option>
                                            </select>
                                        </td>

                                        <td className="px-6 py-4">
                                            <select
                                                value={ticket.assignedAgent?._id || ""}
                                                onChange={(e) =>
                                                    handleAssignAgent(ticket._id, e.target.value)
                                                }
                                                disabled={isUpdatingAssignment}
                                                className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 outline-none focus:border-blue-500 disabled:opacity-50"
                                            >
                                                <option value="">Unassigned</option>

                                                {agents.map((agent) => (
                                                    <option key={agent._id} value={agent._id}>
                                                        {agent.fullName}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>

                                        <td className="px-6 py-4 text-gray-500">
                                            {new Date(ticket.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            {/* Ticket Details Modal */}
            {isTicketModalOpen && selectedTicket && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between border-b pb-4">
                            <h2 className="text-xl font-bold text-gray-900">
                                Ticket Details
                            </h2>

                            <button
                                onClick={() => {
                                    setIsTicketModalOpen(false);
                                    setSelectedTicket(null);
                                }}
                                className="text-gray-500 hover:text-gray-800"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="mt-5">
                            <h3 className="text-lg font-semibold text-gray-900">
                                {selectedTicket.subject}
                            </h3>

                            <p className="mt-2 text-sm text-gray-600">
                                {selectedTicket.description}
                            </p>

                            <div className="mt-5 rounded-lg bg-gray-50 p-4">
                                <h4 className="font-semibold text-gray-800">
                                    Customer Information
                                </h4>

                                <p className="mt-2 text-sm text-gray-600">
                                    Name: {selectedTicket.customer?.fullName || "Deleted Customer"}
                                </p>

                                <p className="mt-1 text-sm text-gray-600">
                                    Email: {selectedTicket.customer?.email || "Unavailable"}
                                </p>

                                <p className="mt-1 text-sm text-gray-600">
                                    Category: {selectedTicket.category || "general"}
                                </p>

                                <p className="mt-1 text-sm text-gray-600">
                                    Priority: {selectedTicket.priority || "medium"}
                                </p>

                                <p className="mt-1 text-sm text-gray-600">
                                    Sentiment: <span className="font-semibold capitalize">
                                        {selectedTicket.sentiment || "neutral"}
                                    </span>
                                </p>

                                <p className="mt-1 text-sm text-gray-600">
                                    Created: {new Date(selectedTicket.createdAt).toLocaleString()}
                                </p>
                            </div>
                        </div>
                        <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50/50 p-4">
                            <h4 className="mb-3 font-semibold text-gray-900">
                                AI Agent Recommendations
                            </h4>

                            {isLoadingRecommendations ? (
                                <p className="text-sm text-gray-500">
                                    Finding the best agents...
                                </p>
                            ) : recommendationError ? (
                                <p className="text-sm text-red-600">
                                    {recommendationError}
                                </p>
                            ) : recommendations.length === 0 ? (
                                <p className="text-sm text-gray-500">
                                    No agent recommendations available.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {recommendations.map((agent) => (
                                        <div
                                            key={agent._id}
                                            className="rounded-lg border border-gray-200 bg-white p-3"
                                        >
                                            <div className="flex items-center justify-between">
                                                <p className="font-semibold text-gray-900">
                                                    {agent.fullName}
                                                </p>

                                                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                                                    Score: {agent.score}
                                                </span>
                                            </div>

                                            <p className="mt-1 text-sm text-gray-600">
                                                Skills: {agent.skills?.join(", ") || "No skills"}
                                            </p>

                                            <p className="mt-1 text-sm text-gray-600">
                                                Availability: {agent.availability}
                                            </p>

                                            <p className="mt-1 text-sm text-gray-600">
                                                Active Tickets: {agent.activeWorkload}
                                            </p>

                                            <p className="mt-1 text-sm font-medium">
                                                {agent.hasSkillMatch ? (
                                                    <span className="text-green-600">
                                                        Matching skills
                                                    </span>
                                                ) : (
                                                    <span className="text-orange-600">
                                                        No matching skills
                                                    </span>
                                                )}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleAssignAgent(selectedTicket._id, agent._id)
                                                }
                                                disabled={isUpdatingAssignment}
                                                className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                                            >
                                                {isUpdatingAssignment ? "Assigning..." : "Assign This Agent"}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className="mt-6">
                            <h4 className="mb-3 font-semibold text-gray-900">
                                Conversation History
                            </h4>

                            {selectedTicket.replies?.length > 0 ? (
                                <div className="max-h-64 space-y-3 overflow-y-auto">
                                    {selectedTicket.replies.map((reply, index) => (
                                        <div
                                            key={index}
                                            className="rounded-lg border border-gray-200 bg-white p-3"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-semibold capitalize text-gray-800">
                                                    {reply.senderRole === "agent"
                                                        ? "Support Agent"
                                                        : "Customer"}
                                                </span>

                                                <span className="text-xs text-gray-400">
                                                    {new Date(reply.createdAt).toLocaleString()}
                                                </span>
                                            </div>

                                            <p className="mt-2 text-sm text-gray-600">
                                                {reply.message}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500">
                                    No replies have been added to this ticket yet.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

