"use client";

import { useEffect, useState } from "react";

import {
    Users,
    Ticket,
    UserRound,
    MessagesSquare,
} from "lucide-react";

import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer,
    Legend,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
} from "recharts";

export default function AdminDashboardPage() {
    const [totalCustomers, setTotalCustomers] = useState(0);
    const [totalTickets, setTotalTickets] = useState(0);
    const [totalAgents, setTotalAgents] = useState(0);
    const [totalConversations, setTotalConversations] = useState(0);

    const [openTickets, setOpenTickets] = useState(0);
    const [inProgressTickets, setInProgressTickets] = useState(0);
    const [resolvedTickets, setResolvedTickets] = useState(0);
    const [closedTickets, setClosedTickets] = useState(0);

    const [availableAgents, setAvailableAgents] = useState(0);
    const [busyAgents, setBusyAgents] = useState(0);
    const [offlineAgents, setOfflineAgents] = useState(0);

    const [totalAgentTicketReplies, setTotalAgentTicketReplies] = useState(0);
    const [totalAgentConversationReplies, setTotalAgentConversationReplies] = useState(0);
    const [totalAgentResolvedTickets, setTotalAgentResolvedTickets] = useState(0);
    const [totalAgentCompletedConversations, setTotalAgentCompletedConversations] = useState(0);

    const [activeCustomers, setActiveCustomers] = useState(0);
    const [suspendedCustomers, setSuspendedCustomers] = useState(0);
    const [newCustomers, setNewCustomers] = useState(0);

    const [assignedConversations, setAssignedConversations] = useState(0);
    const [unassignedConversations, setUnassignedConversations] = useState(0);
    const [pendingHandoffs, setPendingHandoffs] = useState(0);
    const [completedConversations, setCompletedConversations] = useState(0);

    const ticketChartData = [
        { name: "Open", value: openTickets },
        { name: "In Progress", value: inProgressTickets },
        { name: "Resolved", value: resolvedTickets },
        { name: "Closed", value: closedTickets },
    ];

    const ticketChartColors = [
        "#F59E0B",
        "#3B82F6",
        "#10B981",
        "#6B7280",
    ];

    const customerChartData = [
        { name: "Active", value: activeCustomers },
        { name: "Suspended", value: suspendedCustomers },
    ];

    const customerChartColors = [
        "#10B981",
        "#EF4444",
    ];

    const agentChartData = [
        { name: "Available", value: availableAgents },
        { name: "Busy", value: busyAgents },
        { name: "Offline", value: offlineAgents },
    ];

    const conversationChartData = [
        { name: "Assigned", value: assignedConversations },
        { name: "Unassigned", value: unassignedConversations },
        { name: "Pending Handoffs", value: pendingHandoffs },
        { name: "Completed", value: completedConversations },
    ];

    const agentChartColors = [
        "#10B981",
        "#F59E0B",
        "#6B7280",
    ];

    useEffect(() => {
        const fetchDashboardStats = async () => {
            try {
                const response = await fetch("/api/admin/dashboard");
                const data = await response.json();

                if (response.ok) {
                    setTotalCustomers(data.totalCustomers);
                    setTotalTickets(data.totalTickets);
                    setTotalAgents(data.totalAgents);
                    setTotalConversations(data.totalConversations);

                    setOpenTickets(data.openTickets);
                    setInProgressTickets(data.inProgressTickets);
                    setResolvedTickets(data.resolvedTickets);
                    setClosedTickets(data.closedTickets);

                    setAvailableAgents(data.availableAgents);
                    setBusyAgents(data.busyAgents);
                    setOfflineAgents(data.offlineAgents);

                    setTotalAgentTicketReplies(data.totalAgentTicketReplies);
                    setTotalAgentConversationReplies(data.totalAgentConversationReplies);
                    setTotalAgentResolvedTickets(data.totalAgentResolvedTickets);
                    setTotalAgentCompletedConversations(data.totalAgentCompletedConversations);

                    setActiveCustomers(data.activeCustomers);
                    setSuspendedCustomers(data.suspendedCustomers);
                    setNewCustomers(data.newCustomers);

                    setAssignedConversations(data.assignedConversations);
                    setUnassignedConversations(data.unassignedConversations);
                    setPendingHandoffs(data.pendingHandoffs);
                    setCompletedConversations(data.completedConversations);
                }
            } catch (error) {
                console.error("Admin dashboard loading error:", error);
            }
        };

        fetchDashboardStats();
    }, []);

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-7xl">
                <h1 className="text-3xl font-bold text-gray-900">
                    Admin Analytics Dashboard
                </h1>

                <p className="mt-2 text-gray-500">
                    Monitor your customer support platform performance.
                </p>

                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

                    {[
                        {
                            title: "Total Customers",
                            value: totalCustomers,
                            icon: Users,
                            color: "bg-blue-100 text-blue-600",
                        },
                        {
                            title: "Total Tickets",
                            value: totalTickets,
                            icon: Ticket,
                            color: "bg-purple-100 text-purple-600",
                        },
                        {
                            title: "Total Agents",
                            value: totalAgents,
                            icon: UserRound,
                            color: "bg-green-100 text-green-600",
                        },
                        {
                            title: "Total Conversations",
                            value: totalConversations,
                            icon: MessagesSquare,
                            color: "bg-orange-100 text-orange-600",
                        },
                    ].map((stat) => (
                        <div
                            key={stat.title}
                            className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
                        >
                            <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                                <stat.icon size={24} />
                            </div>
                            <p className="text-sm font-medium text-gray-500">
                                {stat.title}
                            </p>

                            <h2 className="mt-3 text-3xl font-bold text-gray-900">
                                {stat.value}
                            </h2>
                        </div>
                    ))}

                </div>

                <div className="mt-10">
                    <h2 className="text-xl font-bold text-gray-900">
                        Ticket Status Analytics
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Overview of support ticket statuses.
                    </p>

                    <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            {
                                title: "Open Tickets",
                                value: openTickets,
                                color: "border-blue-500",
                            },
                            {
                                title: "In Progress",
                                value: inProgressTickets,
                                color: "border-yellow-500",
                            },
                            {
                                title: "Resolved Tickets",
                                value: resolvedTickets,
                                color: "border-green-500",
                            },
                            {
                                title: "Closed Tickets",
                                value: closedTickets,
                                color: "border-gray-500",
                            },
                        ].map((stat) => (
                            <div
                                key={stat.title}
                                className={`rounded-2xl border-l-4 ${stat.color} border border-gray-200 bg-white p-6 shadow-sm`}
                            >
                                <p className="text-sm font-medium text-gray-500">
                                    {stat.title}
                                </p>

                                <h3 className="mt-3 text-3xl font-bold text-gray-900">
                                    {stat.value}
                                </h3>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-10 mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">
                        Visual Analytics
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Visual insights into platform activity and performance.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="text-xl font-bold text-gray-900">
                            Ticket Status Distribution
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Visual breakdown of all ticket statuses.
                        </p>

                        <div className="mt-6 h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={ticketChartData}
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={110}
                                        dataKey="value"
                                        nameKey="name"
                                        label
                                    >
                                        {ticketChartData.map((entry, index) => (
                                            <Cell
                                                key={entry.name}
                                                fill={ticketChartColors[index]}
                                            />
                                        ))}
                                    </Pie>

                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="text-xl font-bold text-gray-900">
                            Customer Status Distribution
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Visual breakdown of active and suspended customers.
                        </p>

                        <div className="mt-6 h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    layout="vertical"
                                    data={customerChartData}
                                    margin={{ top: 10, right: 30, left: 10, bottom: 10 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" />

                                    <XAxis type="number" allowDecimals={false} />

                                    <YAxis
                                        type="category"
                                        dataKey="name"
                                        width={90}
                                    />

                                    <Tooltip />

                                    <Bar
                                        dataKey="value"
                                        name="Customers"
                                        radius={[0, 8, 8, 0]}
                                        barSize={32}
                                    >
                                        {customerChartData.map((entry, index) => (
                                            <Cell
                                                key={entry.name}
                                                fill={customerChartColors[index]}
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="text-xl font-bold text-gray-900">
                            Agent Availability Distribution
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Monitor available, busy, and offline agents.
                        </p>

                        <div className="mt-6 h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={agentChartData}
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={110}
                                        dataKey="value"
                                        nameKey="name"
                                        label
                                        innerRadius={60}
                                    >
                                        {agentChartData.map((entry, index) => (
                                            <Cell
                                                key={entry.name}
                                                fill={agentChartColors[index]}
                                            />
                                        ))}
                                    </Pie>

                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="text-xl font-bold text-gray-900">
                            Conversation Analytics
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Overview of conversation assignments and handoffs.
                        </p>

                        <div className="mt-6 h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={conversationChartData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis allowDecimals={false} />
                                    <Tooltip />
                                    <Bar
                                        dataKey="value"
                                        fill="#8B5CF6"
                                        radius={[6, 6, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                </div>

                <div className="mt-10">
                    <h2 className="text-xl font-bold text-gray-900">
                        Agent Performance Overview
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Monitor agent availability and support activities.
                    </p>

                    <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

                        {[
                            {
                                title: "Available Agents",
                                value: availableAgents,
                                color: "border-green-500",
                            },
                            {
                                title: "Busy Agents",
                                value: busyAgents,
                                color: "border-yellow-500",
                            },
                            {
                                title: "Offline Agents",
                                value: offlineAgents,
                                color: "border-gray-500",
                            },
                            {
                                title: "Ticket Replies",
                                value: totalAgentTicketReplies,
                                color: "border-blue-500",
                            },
                            {
                                title: "Conversation Replies",
                                value: totalAgentConversationReplies,
                                color: "border-purple-500",
                            },
                            {
                                title: "Resolved Tickets",
                                value: totalAgentResolvedTickets,
                                color: "border-green-500",
                            },
                            {
                                title: "Completed Conversations",
                                value: totalAgentCompletedConversations,
                                color: "border-orange-500",
                            },
                        ].map((stat) => (
                            <div
                                key={stat.title}
                                className={`rounded-2xl border-l-4 ${stat.color} border border-gray-200 bg-white p-6 shadow-sm`}
                            >
                                <p className="text-sm font-medium text-gray-500">
                                    {stat.title}
                                </p>

                                <h3 className="mt-3 text-3xl font-bold text-gray-900">
                                    {stat.value}
                                </h3>
                            </div>
                        ))}

                    </div>
                </div>

                <div className="mt-10">
                    <h2 className="text-xl font-bold text-gray-900">
                        Customer Analytics
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Monitor customer accounts and registration activity.
                    </p>

                    <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {[
                            {
                                title: "Active Customers",
                                value: activeCustomers,
                                color: "border-green-500",
                            },
                            {
                                title: "Suspended Customers",
                                value: suspendedCustomers,
                                color: "border-red-500",
                            },
                            {
                                title: "New Customers (Last 30 Days)",
                                value: newCustomers,
                                color: "border-blue-500",
                            },
                        ].map((stat) => (
                            <div
                                key={stat.title}
                                className={`rounded-2xl border-l-4 ${stat.color} border border-gray-200 bg-white p-6 shadow-sm`}
                            >
                                <p className="text-sm font-medium text-gray-500">
                                    {stat.title}
                                </p>

                                <h3 className="mt-3 text-3xl font-bold text-gray-900">
                                    {stat.value}
                                </h3>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-10">
                    <h2 className="text-xl font-bold text-gray-900">
                        Conversation Analytics
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Monitor conversation assignments and human support activity.
                    </p>

                    <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {[
                            {
                                title: "Assigned Conversations",
                                value: assignedConversations,
                                color: "border-green-500",
                            },
                            {
                                title: "Unassigned Conversations",
                                value: unassignedConversations,
                                color: "border-blue-500",
                            },
                            {
                                title: "Pending Human Handoffs",
                                value: pendingHandoffs,
                                color: "border-yellow-500",
                            },
                            {
                                title: "Completed Conversations",
                                value: completedConversations,
                                color: "border-purple-500",
                            },
                        ].map((stat) => (
                            <div
                                key={stat.title}
                                className={`rounded-2xl border-l-4 ${stat.color} border border-gray-200 bg-white p-6 shadow-sm`}
                            >
                                <p className="text-sm font-medium text-gray-500">
                                    {stat.title}
                                </p>

                                <h3 className="mt-3 text-3xl font-bold text-gray-900">
                                    {stat.value}
                                </h3>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}