
"use client";

import { useEffect, useState } from "react";

export default function AdminConversationsPage() {
    const [conversations, setConversations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [agents, setAgents] = useState([]);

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
                <div className="mt-8 space-y-4">
                    {conversations.length === 0 ? (
                        <p className="text-gray-500">No conversations found.</p>
                    ) : (
                        conversations.map((conversation) => (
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

                                <p className="mt-1 text-sm text-gray-500">
                                    Status:{" "}
                                    {conversation.assignedAgent
                                        ? "Assigned"
                                        : "Unassigned"}
                                </p>
                                <p className="mt-2 text-sm text-gray-700">
                                    Human Support Request:{" "}
                                    <span
                                        className={
                                            conversation.handoffStatus === "requested"
                                                ? "font-semibold text-orange-600"
                                                : "text-gray-500"
                                        }
                                    >
                                        {conversation.handoffStatus || "none"}
                                    </span>
                                </p>
                                <div className="mt-4">
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Assign Support Agent
                                    </label>

                                    <select
                                        value={conversation.assignedAgent || ""}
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
