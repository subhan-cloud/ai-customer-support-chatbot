
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function AgentConversationPage() {
    const { id } = useParams();
    const router = useRouter();

    const [conversation, setConversation] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [messageText, setMessageText] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [isCompleting, setIsCompleting] = useState(false);

    useEffect(() => {
        const fetchConversation = async () => {
            try {
                const response = await fetch(
                    `/api/agent/conversations/${id}`
                );

                const data = await response.json();

                if (!response.ok) {
                    setError(data.message || "Failed to load conversation.");
                    return;
                }

                setConversation(data.conversation);
            } catch (error) {
                console.error("Conversation loading error:", error);
                setError("Something went wrong while loading the conversation.");
            } finally {
                setIsLoading(false);
            }
        };

        if (id) {
            fetchConversation();
        }
    }, [id]);


    useEffect(() => {
        if (!id) return;

        const interval = setInterval(async () => {
            try {
                const response = await fetch(
                    `/api/agent/conversations/${id}`
                );

                if (!response.ok) return;

                const data = await response.json();

                setConversation((previousConversation) => {
                    if (!previousConversation) {
                        return data.conversation;
                    }

                    const previousMessages = previousConversation.messages;
                    const newMessages = data.conversation.messages;

                    if (
                        previousMessages.length !== newMessages.length
                    ) {
                        return data.conversation;
                    }

                    return previousConversation;
                });

            } catch (error) {
                console.error("Agent message polling error:", error);
            }
        }, 3000);

        return () => clearInterval(interval);
    }, [id]);

    const handleSendMessage = async (e) => {
        e.preventDefault();

        if (!messageText.trim() || isSending) return;

        try {
            setIsSending(true);

            const response = await fetch(`/api/agent/conversations/${id}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    text: messageText,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to send message.");
                return;
            }

            setConversation(data.conversation);
            setMessageText("");
            setError("");

        } catch (error) {
            console.error("Send message error:", error);
            setError("Something went wrong while sending the message.");
        } finally {
            setIsSending(false);
        }
    };


    const handleCompleteSupport = async () => {
        if (isCompleting) return;

        try {
            setIsCompleting(true);

            const response = await fetch(`/api/agent/conversations/${id}`, {
                method: "PATCH",
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to complete support.");
                return;
            }

            setConversation(data.conversation);
            setError("");

        } catch (error) {
            console.error("Complete support error:", error);
            setError("Something went wrong while completing support.");
        } finally {
            setIsCompleting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p className="text-gray-500">Loading conversation...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-4">
                <p className="text-red-600">{error}</p>

                <button
                    onClick={() => router.push("/agent/dashboard")}
                    className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
                >
                    Back to Dashboard
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="mx-auto max-w-5xl">

                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Customer Conversation
                        </h1>

                        <p className="mt-2 text-sm text-gray-500">
                            Session ID: {conversation.sessionId}
                        </p>
                    </div>

                    <button
                        onClick={handleCompleteSupport}
                        disabled={isCompleting || conversation.handoffStatus === "completed"}
                        className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {conversation.handoffStatus === "completed"
                            ? "Support Completed"
                            : isCompleting
                                ? "Completing..."
                                : "Complete Support"}
                    </button>

                    <button
                        onClick={() => router.push("/agent/dashboard")}
                        className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                    >
                        Back to Dashboard
                    </button>
                </div>

                <div className="mb-6 rounded-xl border border-purple-200 bg-purple-50 p-5">
                    <div className="mb-3 flex items-center gap-2">
                        <span className="text-xl">✨</span>
                        <h2 className="text-lg font-semibold text-purple-900">
                            AI Conversation Summary
                        </h2>
                    </div>

                    {conversation.aiSummary ? (
                        <p className="whitespace-pre-wrap text-sm leading-6 text-gray-700">
                            {conversation.aiSummary}
                        </p>
                    ) : (
                        <p className="text-sm text-gray-500">
                            AI summary is not available for this conversation.
                        </p>
                    )}

                    {conversation.summaryGeneratedAt && (
                        <p className="mt-3 text-xs text-gray-500">
                            Generated: {new Date(conversation.summaryGeneratedAt).toLocaleString()}
                        </p>
                    )}
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                    <h2 className="mb-6 text-lg font-semibold text-gray-900">
                        Conversation Messages
                    </h2>

                    <div className="space-y-5">
                        {conversation.messages.map((message) => (
                            <div
                                key={message._id}
                                className={`flex ${message.role === "user"
                                    ? "justify-start"
                                    : "justify-end"
                                    }`}
                            >
                                <div
                                    className={`max-w-[80%] rounded-xl p-4 ${message.role === "user"
                                        ? "bg-gray-100 text-gray-900"
                                        : message.role === "agent"
                                            ? "bg-green-100 text-gray-900"
                                            : "bg-blue-100 text-gray-900"
                                        }`}
                                >
                                    <p className="mb-2 text-xs font-semibold text-gray-500">
                                        {message.role === "user"
                                            ? "Customer"
                                            : message.role === "agent"
                                                ? "Support Agent"
                                                : "AI Assistant"}
                                    </p>

                                    <p className="whitespace-pre-wrap text-sm">
                                        {message.text}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-6 border-t border-gray-200 pt-5">
                        <form onSubmit={handleSendMessage} className="flex gap-3">
                            <input
                                type="text"
                                value={messageText}
                                disabled={conversation.handoffStatus === "completed"}
                                onChange={(e) => setMessageText(e.target.value)}
                                placeholder="Type your reply to the customer..."
                                className="flex-1 rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />

                            <button
                                type="submit"
                                disabled={!messageText.trim() || isSending || conversation.handoffStatus === "completed"}
                                className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isSending ? "Sending..." : "Send"}
                            </button>
                        </form>
                    </div>

                </div>
            </div>
        </div>
    );
}
