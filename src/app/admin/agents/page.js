"use client";

import { useEffect, useState } from "react";

export default function AgentsPage() {
    const [agents, setAgents] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [skills, setSkills] = useState("");
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        async function fetchAgents() {
            try {
                const response = await fetch("/api/admin/agents");
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch agents.");
                }

                setAgents(data.agents);
            } catch (error) {
                setError(error.message);
            } finally {
                setIsLoading(false);
            }
        }

        fetchAgents();
    }, []);

    const handleCreateAgent = async (e) => {
        e.preventDefault();

        setIsCreating(true);
        setError("");

        try {
            const response = await fetch("/api/admin/agents", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    fullName,
                    email,
                    password,
                    skills: skills
                        .split(",")
                        .map((skill) => skill.trim().toLowerCase())
                        .filter(Boolean),
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Failed to create agent.");
                return;
            }

            setAgents((prev) => [data.agent, ...prev]);

            setFullName("");
            setEmail("");
            setPassword("");
            setSkills("");
            setShowCreateForm(false);
        } catch (error) {
            setError("Something went wrong while creating the agent.");
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-7xl">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="text-2xl font-bold text-gray-900">
                        Agent Management
                    </h1>

                    <button
                        type="button"
                        onClick={() => setShowCreateForm(true)}
                        className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
                    >
                        + Create Agent
                    </button>
                </div>

                <p className="mt-2 text-sm text-gray-500">
                    Create and manage your customer support agents.
                </p>
                {showCreateForm && (
                    <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="mb-5 text-lg font-semibold text-gray-900">
                            Create New Agent
                        </h2>
                        <form onSubmit={handleCreateAgent} className="space-y-4" autoComplete="off">

                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    Full Name
                                </label>

                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Enter agent's full name"
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoComplete="off"
                                    placeholder="Enter agent's email"
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    Password
                                </label>

                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="new-password"
                                    placeholder="Create agent password"
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    required
                                    minLength={8}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700">
                                    Agent Skills
                                </label>

                                <input
                                    type="text"
                                    value={skills}
                                    onChange={(e) => setSkills(e.target.value)}
                                    placeholder="e.g. technical, billing, account"
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                />

                                <p className="text-xs text-gray-500">
                                    Separate multiple skills with commas.
                                </p>
                            </div>
                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowCreateForm(false);
                                        setFullName("");
                                        setEmail("");
                                        setPassword("");
                                        setSkills("");
                                        setError("");
                                    }}
                                    className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isCreating}
                                    className="min-w-36 rounded-lg bg-blue-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {isCreating ? "Creating Agent..." : "Create Agent"}
                                </button>
                            </div>
                        </form>
                    </div>
                )}
                {isLoading && (
                    <p className="mt-6 text-sm text-gray-500">
                        Loading agents...
                    </p>
                )}

                {error && (
                    <p className="mt-6 text-sm text-red-600">
                        {error}
                    </p>
                )}
                {!isLoading && !error && (
                    <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">
                            Total Agents
                        </p>

                        <p className="mt-2 text-3xl font-bold text-gray-900">
                            {agents.length}
                        </p>
                    </div>
                )}
                <div className="mt-8 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="border-b border-gray-200 px-6 py-4">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Support Agents
                        </h2>
                    </div>

                    {agents.length === 0 ? (
                        <p className="p-6 text-sm text-gray-500">
                            No agents have been created yet.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-600">
                                    <tr>
                                        <th className="px-6 py-4 font-medium">Name</th>
                                        <th className="px-6 py-4 font-medium">Email</th>
                                        <th className="px-6 py-4 font-medium">Role</th>
                                        <th className="px-6 py-4 font-medium">Skills</th>
                                        <th className="px-6 py-4 font-medium">Availability</th>
                                        <th className="px-6 py-4 font-medium">Created</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {agents.map((agent) => (
                                        <tr key={agent._id}>
                                            <td className="px-6 py-4 font-medium text-gray-900">
                                                {agent.fullName}
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">
                                                {agent.email}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                                                    Agent
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">
                                                {agent.skills?.length > 0
                                                    ? agent.skills.join(", ")
                                                    : "No skills added"}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-medium ${agent.availability === "available"
                                                        ? "bg-green-50 text-green-700"
                                                        : agent.availability === "busy"
                                                            ? "bg-yellow-50 text-yellow-700"
                                                            : "bg-gray-100 text-gray-600"
                                                        }`}
                                                >
                                                    {agent.availability
                                                        ? agent.availability.charAt(0).toUpperCase() +
                                                        agent.availability.slice(1)
                                                        : "Offline"}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">
                                                {new Date(agent.createdAt).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}