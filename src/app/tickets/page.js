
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
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
);

}
