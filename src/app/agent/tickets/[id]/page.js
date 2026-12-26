"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function AgentTicketDetailsPage() {
    const { id } = useParams();
    const router = useRouter();

    const [ticket, setTicket] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [replyMessage, setReplyMessage] = useState("");
    const [isSendingReply, setIsSendingReply] = useState(false);
    const [isGeneratingReply, setIsGeneratingReply] = useState(false);

    useEffect(() => {
        async function fetchTicket() {
            try {
                const response = await fetch(`/api/agent/tickets/${id}`);
                const data = await response.json();

                if (!response.ok) {
                    setError(data.message || "Failed to load ticket.");
                    return;
                }

                setTicket(data.ticket);
            } catch (error) {
                setError("Something went wrong while loading the ticket.");
            } finally {
                setIsLoading(false);
            }
        }

        if (id) {
            fetchTicket();
        }
    }, [id]);

    useEffect(() => {
        if (!ticket) return;

        const interval = setInterval(async () => {
            try {
                const response = await fetch(
                    `/api/agent/tickets/${id}`
                );

                if (!response.ok) return;

                const data = await response.json();

                setTicket(data.ticket);

            } catch (error) {
                console.error("Agent ticket polling error:", error);
            }
        }, 3000);

        return () => clearInterval(interval);
    }, [id, ticket?._id]);

    async function handleStatusChange(newStatus) {
        try {
            setIsUpdatingStatus(true);
            setSuccessMessage("");
            setError("");

            const response = await fetch(`/api/agent/tickets/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    status: newStatus,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to update ticket status.");
                return;
            }

            setTicket(data.ticket);
            setSuccessMessage("Ticket status updated successfully!");

        } catch (error) {
            setError("Something went wrong while updating the ticket.");
        } finally {
            setIsUpdatingStatus(false);
        }
    }

    async function handleGenerateReply() {
        if (replyMessage.trim()) {
            const confirmed = window.confirm(
                "Replace your current reply with an AI-generated reply?"
            );

            if (!confirmed) return;
        }
        try {
            setIsGeneratingReply(true);
            setError("");

            const response = await fetch(
                `/api/agent/tickets/${id}/suggest-reply`,
                {
                    method: "POST",
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to generate reply.");
            }

            setReplyMessage(data.suggestion);
        } catch (error) {
            setError(error.message);
        } finally {
            setIsGeneratingReply(false);
        }
    }

    async function handleSendReply() {
        if (!replyMessage.trim()) return;

        try {
            setIsSendingReply(true);
            setError("");
            setSuccessMessage("");

            const response = await fetch(
                `/api/agent/tickets/${id}/replies`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        message: replyMessage,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to send reply.");
                return;
            }

            setTicket(data.ticket);
            setReplyMessage("");
            setSuccessMessage("Reply sent successfully!");

        } catch (error) {
            setError("Something went wrong while sending your reply.");
        } finally {
            setIsSendingReply(false);
        }
    }

    if (isLoading) {
        return <div className="p-8 text-gray-500">Loading ticket...</div>;
    }

    if (error && !ticket) {
        return <div className="p-8 text-red-600">{error}</div>;
    }

    if (!ticket) return null;

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-10">
            <div className="mx-auto max-w-4xl">

                <button
                    onClick={() => router.back()}
                    className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600"
                >
                    <ArrowLeft size={18} />
                    Back
                </button>

                <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

                    <h1 className="text-2xl font-bold text-gray-900">
                        {ticket.subject}
                    </h1>

                    <div className="mt-6 grid gap-5 sm:grid-cols-2">

                        <div>
                            <p className="text-sm text-gray-500">Customer Name</p>
                            <p className="mt-1 font-medium text-gray-900">
                                {ticket.customer?.fullName || "Unknown"}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Customer Email</p>
                            <p className="mt-1 font-medium text-gray-900">
                                {ticket.customer?.email || "Not available"}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Ticket Status</p>

                            <select
                                value={ticket.status}
                                onChange={(e) => handleStatusChange(e.target.value)}
                                disabled={isUpdatingStatus}
                                className="mt-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 outline-none focus:border-blue-500 disabled:opacity-50"
                            >
                                <option value="open">Open</option>
                                <option value="in-progress">In Progress</option>
                                <option value="resolved">Resolved</option>
                            </select>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Created Date</p>
                            <p className="mt-1 font-medium text-gray-900">
                                {new Date(ticket.createdAt).toLocaleDateString()}
                            </p>
                        </div>

                    </div>

                    {successMessage && (
                        <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                            {successMessage}
                        </div>
                    )}

                    {error && (
                        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <div className="mt-8 border-t border-gray-200 pt-6">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Ticket Description
                        </h2>

                        <p className="mt-3 whitespace-pre-wrap text-gray-600">
                            {ticket.description}
                        </p>
                    </div>

                    {/* Ticket Conversation */}
                    <div className="mt-8 border-t border-gray-200 pt-6">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Ticket Conversation
                        </h2>

                        {!ticket.replies || ticket.replies.length === 0 ? (
                            <p className="mt-4 text-sm text-gray-500">
                                No replies yet. You can start the conversation with the customer.
                            </p>
                        ) : (
                            <div className="mt-4 space-y-4">
                                {ticket.replies?.map((reply, index) => (
                                    <div
                                        key={reply._id || index}
                                        className={`max-w-xl rounded-xl p-4 ${reply.senderRole === "agent"
                                            ? "ml-auto bg-blue-50"
                                            : "mr-auto bg-gray-100"
                                            }`}
                                    >
                                        <p className="mb-2 text-xs font-semibold uppercase text-gray-500">
                                            {reply.senderRole === "agent" ? "You (Agent)" : "Customer"}
                                        </p>

                                        <p className="whitespace-pre-wrap text-sm text-gray-800">
                                            {reply.message}
                                        </p>

                                        <p className="mt-2 text-right text-xs text-gray-400">
                                            {new Date(reply.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                        {/* Agent Reply Input */}
                        <div className="mt-6 border-t border-gray-200 pt-5">
                            {error && (
                                <div className="mb-3 rounded-lg bg-red-100 p-3 text-sm text-red-700">
                                    {error}
                                </div>
                            )}
                            <button
                                onClick={handleGenerateReply}
                                disabled={
                                    isSendingReply ||
                                    isGeneratingReply ||
                                    ["resolved", "closed"].includes(ticket.status)
                                }
                                className="mb-3 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isGeneratingReply ? "Generating..." : "Generate AI Reply"}
                            </button>
                            <textarea
                                value={replyMessage}
                                onChange={(e) => setReplyMessage(e.target.value)}
                                placeholder="Type your reply to the customer..."
                                rows={4}
                                disabled={
                                    isSendingReply ||
                                    ["resolved", "closed"].includes(ticket.status)
                                }
                                className="w-full rounded-xl border border-gray-300 p-4 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100"
                            />

                            <div className="mt-3 flex justify-end">
                                <button
                                    onClick={handleSendReply}
                                    disabled={
                                        !replyMessage.trim() ||
                                        isSendingReply ||
                                        ["resolved", "closed"].includes(ticket.status)
                                    }
                                    className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isSendingReply ? "Sending..." : "Send Reply"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}