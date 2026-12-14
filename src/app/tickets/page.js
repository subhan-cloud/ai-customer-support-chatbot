
"use client";

import { useEffect, useState } from "react";

export default function TicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [isConversationLoading, setIsConversationLoading] = useState(false);

  useEffect(() => {
    async function fetchTickets() {
      try {
        const response = await fetch("/api/tickets");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load tickets.");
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
  if (!selectedTicket) return;

  const interval = setInterval(async () => {
    try {
      const response = await fetch(
        `/api/customer/tickets/${selectedTicket._id}/replies`
      );

      if (!response.ok) return;

      const data = await response.json();

      setSelectedTicket(data.ticket);

    } catch (error) {
      console.error("Conversation polling error:", error);
    }
  }, 3000);

  return () => clearInterval(interval);
}, [selectedTicket?._id]);


  async function handleCreateTicket(e) {
    e.preventDefault();

    if (!subject.trim() || !description.trim()) {
      setError("Please fill in both fields.");
      return;
    }

    setIsSubmitting(true);
    setError("");
    setSuccessMessage("");

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject,
          description,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create ticket.");
      }

      setTickets((previousTickets) => [
        data.ticket,
        ...previousTickets,
      ]);

      setSubject("");
      setDescription("");
      setSuccessMessage(data.message);

    } catch (error) {
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleOpenConversation(ticketId) {
    try {
      setIsConversationLoading(true);
      setError("");

      const response = await fetch(
        `/api/customer/tickets/${ticketId}/replies`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load conversation."
        );
      }

      setSelectedTicket(data.ticket);

    } catch (error) {
      setError(error.message);
    } finally {
      setIsConversationLoading(false);
    }
  }

  async function handleSendReply() {
    if (!replyMessage.trim() || !selectedTicket) return;

    try {
      setIsSendingReply(true);
      setError("");

      const response = await fetch(
        `/api/customer/tickets/${selectedTicket._id}/replies`,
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
        throw new Error(data.message || "Failed to send reply.");
      }

      setSelectedTicket(data.ticket);
      setReplyMessage("");
      setSuccessMessage("Reply sent successfully!");

    } catch (error) {
      setError(error.message);
    } finally {
      setIsSendingReply(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-bold text-gray-900">
          My Support Tickets
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Create and track your support requests.
        </p>


        <form
          onSubmit={handleCreateTicket}
          className="mt-8 rounded-xl border border-gray-200 bg-white p-6"
        >
          <h2 className="mb-5 text-lg font-semibold text-gray-900">
            Create a Support Ticket
          </h2>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Subject
            </label>

            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Enter your issue"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="mt-4">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your problem..."
              rows={4}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {isSubmitting ? "Creating..." : "Submit Ticket"}
          </button>

          {successMessage && (
            <p className="mt-3 text-sm text-green-600">
              {successMessage}
            </p>
          )}
        </form>


        {isLoading ? (
          <p className="mt-8 text-gray-500">
            Loading tickets...
          </p>
        ) : error ? (
          <p className="mt-8 text-red-600">{error}</p>
        ) : tickets.length === 0 ? (
          <div className="mt-8 rounded-xl border border-gray-200 bg-white p-8 text-center">
            <h2 className="font-semibold text-gray-800">
              No support tickets yet
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Your support requests will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {tickets.map((ticket) => (
              <div
                key={ticket._id}
                className="rounded-xl border border-gray-200 bg-white p-5"
              >
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-semibold text-gray-900">
                    {ticket.subject}
                  </h2>

                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
                    {ticket.status}
                  </span>
                </div>

                <p className="mt-3 text-sm text-gray-600">
                  {ticket.description}
                </p>

                <p className="mt-4 text-xs text-gray-400">
                  Created:{" "}
                  {new Date(ticket.createdAt).toLocaleDateString()}
                </p>

                <button
                  onClick={() => handleOpenConversation(ticket._id)}
                  className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  View Conversation
                </button>

              </div>
            ))}
          </div>
        )}
      

      {isConversationLoading && (
        <p className="mt-6 text-sm text-gray-500">
          Loading conversation...
        </p>
      )}

      {selectedTicket && !isConversationLoading && (
        <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Ticket Conversation: {selectedTicket.subject}
            </h2>

            <button
              onClick={() => setSelectedTicket(null)}
              className="text-sm text-gray-500 hover:text-gray-800"
            >
              Close
            </button>
          </div>

          {!selectedTicket.replies ||
            selectedTicket.replies.length === 0 ? (
            <p className="mt-5 text-sm text-gray-500">
              No replies yet. You can send a message to the support agent.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {selectedTicket.replies.map((reply, index) => (
                <div
                  key={reply._id || index}
                  className={`max-w-xl rounded-xl p-4 ${reply.senderRole === "customer"
                    ? "ml-auto bg-blue-50"
                    : "mr-auto bg-gray-100"
                    }`}
                >
                  <p className="mb-2 text-xs font-semibold uppercase text-gray-500">
                    {reply.senderRole === "customer"
                      ? "You"
                      : "Support Agent"}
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

          {/* Customer Reply Input */}
          <div className="mt-6 border-t border-gray-200 pt-5">
            <textarea
              value={replyMessage}
              onChange={(e) => setReplyMessage(e.target.value)}
              placeholder="Type your message to the support agent..."
              rows={4}
              disabled={
                isSendingReply ||
                ["resolved", "closed"].includes(selectedTicket.status)
              }
              className="w-full rounded-xl border border-gray-300 p-4 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100"
            />

            <div className="mt-3 flex justify-end">
              <button
                onClick={handleSendReply}
                disabled={
                  !replyMessage.trim() ||
                  isSendingReply ||
                  ["resolved", "closed"].includes(selectedTicket.status)
                }
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSendingReply ? "Sending..." : "Send Reply"}
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
