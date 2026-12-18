
"use client";

import { useEffect, useState } from "react";

export default function AdminConversationsPage() {
    const [conversations, setConversations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [agents, setAgents] = useState([]);
    const [expandedConversation, setExpandedConversation] = useState(null);
    const [handoffFilter, setHandoffFilter] = useState("all");

    const handleAssignAgent = async (conversationId, agentId) => {
        try {
            const response = await fetch("/api/admin/conversations", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    conversationId,
                    agentId,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to assign agent.");
            }

            setConversations((prev) =>
                prev.map((conversation) =>
                    conversation._id === conversationId
                        ? { ...conversation, assignedAgent: agentId || null }
                        : conversation
                )
            );
        } catch (error) {
            alert(error.message);
        }
    };

    useEffect(() => {
        const fetchConversations = async () => {
            try {
                const response = await fetch("/api/admin/conversations");
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to load conversations.");
                }

                setConversations(data.conversations || []);

                const agentsResponse = await fetch("/api/admin/agents");
                const agentsData = await agentsResponse.json();

                if (!agentsResponse.ok) {
                    throw new Error(agentsData.message || "Failed to load agents.");
                }

                setAgents(agentsData.agents || []);
            } catch (error) {
                setError(error.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchConversations();
    }, []);


    useEffect(() => {
        const interval = setInterval(async () => {
            try {
                const response = await fetch("/api/admin/conversations");

                if (!response.ok) return;

                const data = await response.json();

                setConversations(data.conversations || []);
            } catch (error) {
                console.error("Conversation polling error:", error);
            }
        }, 3000);

        return () => clearInterval(interval);
    }, []);


    if (isLoading) {
        return <div className="p-8 text-gray-600">Loading conversations...</div>;
    }

    if (error) {
        return <div className="p-8 text-red-600">{error}</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-7xl">
                <h1 className="text-2xl font-bold text-gray-900">
                    Conversation Management
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    View customer conversations and assign them to support agents.
                </p>

                <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">Total Conversations</p>
                        <h2 className="mt-2 text-2xl font-bold text-gray-900">
                            {conversations.length}
                        </h2>
                    </div>

                    <div className="rounded-xl border bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">Assigned Conversations</p>
                        <h2 className="mt-2 text-2xl font-bold text-blue-600">
                            {conversations.filter((c) => c.assignedAgent).length}
                        </h2>
                    </div>

                    <div className="rounded-xl border bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">Unassigned Conversations</p>
                        <h2 className="mt-2 text-2xl font-bold text-orange-600">
                            {conversations.filter((c) => !c.assignedAgent).length}
                        </h2>
                    </div>

                    <div className="rounded-xl border bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">Completed Conversations</p>
                        <h2 className="mt-2 text-2xl font-bold text-green-600">
                            {conversations.filter((c) => c.handoffStatus === "completed").length}
                        </h2>
                    </div>
                </div>
                <div className="mt-8 space-y-4">
                    <div className="mb-5">
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Filter Conversations
                        </label>

                        <select
                            value={handoffFilter}
                            onChange={(e) => setHandoffFilter(e.target.value)}
                            className="w-full max-w-xs rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
                        >
                            <option value="all">All Conversations</option>
                            <option value="requested">Requested</option>
                            <option value="assigned">Assigned</option>
                            <option value="completed">Completed</option>
                            <option value="none">No Handoff</option>
                        </select>
                    </div>
                    {conversations.length === 0 ? (
                        <p className="text-gray-500">No conversations found.</p>
                    ) : (
                        conversations
                            .filter((conversation) => {
                                if (handoffFilter === "all") return true;

                                if (handoffFilter === "none") {
                                    return !conversation.handoffStatus ||
                                        conversation.handoffStatus === "none";
                                }

                                return conversation.handoffStatus === handoffFilter;
                            })
                            .map((conversation) => (
                                <div
                                    key={conversation._id}
                                    className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
                                >
                                    <h2 className="font-semibold text-gray-900">
                                        Conversation
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Session ID: {conversation.sessionId}
                                    </p>

                                    <p className="mt-2 text-sm text-gray-700">
                                        Messages: {conversation.messages.length}
                                    </p>

                                    <button
                                        onClick={() =>
                                            setExpandedConversation(
                                                expandedConversation === conversation._id
                                                    ? null
                                                    : conversation._id
                                            )
                                        }
                                        className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                                    >
                                        {expandedConversation === conversation._id
                                            ? "Hide Conversation"
                                            : "View Conversation"}
                                    </button>

                                    {expandedConversation === conversation._id && (
                                        <div className="mt-4 space-y-3 rounded-lg bg-gray-50 p-4">
                                            {conversation.messages.map((message, index) => (
                                                <div
                                                    key={index}
                                                    className={`rounded-lg p-3 ${message.role === "user"
                                                        ? "bg-blue-100 text-blue-900"
                                                        : message.role === "agent"
                                                            ? "bg-purple-100 text-purple-900"
                                                            : "bg-white text-gray-800"
                                                        }`}
                                                >
                                                    <p className="mb-1 text-xs font-semibold uppercase">
                                                        {message.role === "model"
                                                            ? "AI Assistant"
                                                            : message.role === "agent"
                                                                ? "Support Agent"
                                                                : "Customer"}
                                                    </p>

                                                    <p className="whitespace-pre-wrap text-sm">
                                                        {message.text}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <p className="mt-1 text-sm text-gray-500">
                                        Status:{" "}
                                        {conversation.assignedAgent
                                            ? "Assigned"
                                            : "Unassigned"}
                                    </p>

                                    <p className="mt-1 text-sm text-gray-700">
                                        Assigned Agent:{" "}
                                        <span className="font-medium">
                                            {conversation.assignedAgent?.fullName || "No agent assigned"}
                                        </span>
                                    </p>

                                    {conversation.assignedAgent?.email && (
                                        <p className="text-sm text-gray-500">
                                            {conversation.assignedAgent.email}
                                        </p>
                                    )}
                                    <div className="mt-3">
                                        <p className="text-sm font-medium text-gray-700">
                                            Human Support Status
                                        </p>

                                        <span
                                            className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${conversation.handoffStatus === "requested"
                                                ? "bg-orange-100 text-orange-700"
                                                : conversation.handoffStatus === "assigned"
                                                    ? "bg-blue-100 text-blue-700"
                                                    : conversation.handoffStatus === "completed"
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-gray-100 text-gray-600"
                                                }`}
                                        >
                                            {conversation.handoffStatus || "none"}
                                        </span>
                                    </div>
                                    <div className="mt-4">
                                        <label className="mb-2 block text-sm font-medium text-gray-700">
                                            Assign Support Agent
                                        </label>

                                        <select
                                            value={conversation.assignedAgent?._id || ""}
                                            onChange={(e) => handleAssignAgent(conversation._id, e.target.value)}
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                                        >
                                            <option value="">Unassigned</option>

                                            {agents.map((agent) => (
                                                <option key={agent._id} value={agent._id}>
                                                    {agent.fullName} ({agent.email})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            ))
                    )}
                </div>
            </div>
        </div>
    );
}
