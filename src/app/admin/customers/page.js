"use client";

import { useEffect, useState } from "react";

export default function CustomersPage() {
    const [customers, setCustomers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
    const [isDeletingCustomer, setIsDeletingCustomer] = useState(false);
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
    const [customerToDelete, setCustomerToDelete] = useState(null);

    const filteredCustomers = customers.filter((customer) => {
        const search = searchTerm.trim().toLowerCase();

        const name = (customer.fullName || "").toLowerCase();
        const email = (customer.email || "").toLowerCase();

        return name.includes(search) || email.includes(search);
    });

    useEffect(() => {
        async function fetchCustomers() {
            try {
                const response = await fetch("/api/admin/customers");
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch customers.");
                }

                setCustomers(data.customers);
            } catch (error) {
                setError(error.message);
            } finally {
                setIsLoading(false);
            }
        }

        fetchCustomers();
    }, []);

    async function handleUpdateStatus() {
        if (!selectedCustomer || isUpdatingStatus) return;

        const newStatus =
            selectedCustomer.status === "suspended"
                ? "active"
                : "suspended";

        setIsUpdatingStatus(true);

        try {
            const response = await fetch("/api/admin/customers", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    customerId: selectedCustomer._id,
                    status: newStatus,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update status.");
            }

            console.log("Updated customer:", data.customer);

            setCustomers((previousCustomers) =>
                previousCustomers.map((customer) =>
                    customer._id === selectedCustomer._id
                        ? { ...customer, status: newStatus }
                        : customer
                )
            );

            setSelectedCustomer((previousCustomer) => ({
                ...previousCustomer,
                status: newStatus,
            }));
        } catch (error) {
            setError(error.message);
        } finally {
            setIsUpdatingStatus(false);
        }
    }

    async function handleDeleteCustomer() {
        if (!customerToDelete || isDeletingCustomer) return;

        setIsDeletingCustomer(true);
        setError("");

        try {
            const response = await fetch("/api/admin/customers", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    customerId: customerToDelete._id,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to delete customer.");
            }

            setCustomers((previousCustomers) =>
                previousCustomers.filter(
                    (customer) => customer._id !== customerToDelete._id
                )
            );

            setShowDeleteConfirmation(false);
            setCustomerToDelete(null);
            setSelectedCustomer(null);

        } catch (error) {
            setError(error.message);
        } finally {
            setIsDeletingCustomer(false);
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-7xl">
                <h1 className="text-2xl font-bold text-gray-900">
                    Customer Management
                </h1>
                {isLoading && (
                    <p className="mt-6 text-sm text-gray-500">
                        Loading customers...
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
                            Total Customers
                        </p>

                        <p className="mt-2 text-3xl font-bold text-gray-900">
                            {customers.length}
                        </p>
                    </div>
                )}

                {!isLoading && !error && (
                    <div className="mt-8 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                        <div className="border-b border-gray-200 p-5">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Registered Customers
                            </h2>
                            <div className="mt-4">
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search by customer name or email..."
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-600">
                                    <tr>
                                        <th className="px-6 py-4 font-medium">Full Name</th>
                                        <th className="px-6 py-4 font-medium">Email</th>
                                        <th className="px-6 py-4 font-medium">Joined Date</th>
                                        <th className="px-6 py-4 font-medium">Account Status</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {filteredCustomers.map((customer) => (
                                        <tr
                                            key={customer._id}
                                            onClick={() => setSelectedCustomer(customer)}
                                            className="cursor-pointer transition-colors hover:bg-gray-50"
                                        >
                                            <td className="px-6 py-4 font-medium text-gray-900">
                                                {customer.fullName}
                                            </td>

                                            <td className="px-6 py-4 text-gray-600">
                                                {customer.email}
                                            </td>

                                            <td className="px-6 py-4 text-gray-600">
                                                {new Date(customer.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-medium ${customer.status === "suspended"
                                                        ? "bg-red-100 text-red-700"
                                                        : "bg-green-100 text-green-700"
                                                        }`}
                                                >
                                                    {customer.status || "active"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {filteredCustomers.length === 0 && (
                                <p className="p-6 text-center text-sm text-gray-500">
                                    {customers.length === 0
                                        ? "No customers registered yet."
                                        : "No matching customers found."}
                                </p>
                            )}
                        </div>
                    </div>
                )}

                <p className="mt-2 text-sm text-gray-500">
                    View and manage your registered customers.
                </p>
            </div>
            {selectedCustomer && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="text-xl font-semibold text-gray-900">
                                Customer Details
                            </h2>

                            <button
                                onClick={() => setSelectedCustomer(null)}
                                className="rounded-lg px-3 py-2 text-gray-500 hover:bg-gray-100"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-500">Full Name</p>
                                <p className="mt-1 font-medium text-gray-900">
                                    {selectedCustomer.fullName}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">Email Address</p>
                                <p className="mt-1 font-medium text-gray-900">
                                    {selectedCustomer.email}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">Customer ID</p>
                                <p className="mt-1 break-all text-sm text-gray-700">
                                    {selectedCustomer._id}
                                </p>
                            </div>

                            <div>
                                <p className="text-sm text-gray-500">Registration Date</p>
                                <p className="mt-1 font-medium text-gray-900">
                                    {new Date(selectedCustomer.createdAt).toLocaleDateString()}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Account Status</p>

                                <p
                                    className={`mt-1 font-medium ${selectedCustomer.status === "suspended"
                                        ? "text-red-600"
                                        : "text-green-600"
                                        }`}
                                >
                                    {selectedCustomer.status || "active"}
                                </p>
                            </div>
                            <button
                                onClick={handleUpdateStatus}
                                disabled={isUpdatingStatus}
                                className={`mt-6 w-full rounded-lg px-4 py-3 text-sm font-medium text-white disabled:opacity-50 ${selectedCustomer.status === "suspended"
                                    ? "bg-green-600 hover:bg-green-700"
                                    : "bg-red-600 hover:bg-red-700"
                                    }`}
                            >
                                {isUpdatingStatus
                                    ? "Updating..."
                                    : selectedCustomer.status === "suspended"
                                        ? "Activate Customer"
                                        : "Suspend Customer"}
                            </button>
                            <button
                                onClick={() => {
                                    setCustomerToDelete(selectedCustomer);
                                    setSelectedCustomer(null);
                                    setShowDeleteConfirmation(true);
                                }}
                                disabled={isDeletingCustomer || isUpdatingStatus}
                                className="w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                            >
                                {isDeletingCustomer ? "Deleting..." : "Delete Customer"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {showDeleteConfirmation && customerToDelete && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                        <h2 className="text-xl font-semibold text-gray-900">
                            Delete Customer?
                        </h2>

                        <p className="mt-3 text-sm leading-6 text-gray-600">
                            Are you sure you want to permanently delete{" "}
                            <span className="font-semibold text-gray-900">
                                {customerToDelete.fullName}
                            </span>
                            ? Their support tickets will be preserved.
                        </p>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => {
                                    setShowDeleteConfirmation(false);
                                    setCustomerToDelete(null);
                                }}
                                disabled={isDeletingCustomer}
                                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleDeleteCustomer}
                                disabled={isDeletingCustomer}
                                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                            >
                                {isDeletingCustomer ? "Deleting..." : "Confirm Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}