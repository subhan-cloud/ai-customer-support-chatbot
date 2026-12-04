"use client";

import { useEffect, useState } from "react";

export default function CustomersPage() {
    const [customers, setCustomers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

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
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-600">
                                    <tr>
                                        <th className="px-6 py-4 font-medium">Full Name</th>
                                        <th className="px-6 py-4 font-medium">Email</th>
                                        <th className="px-6 py-4 font-medium">Joined Date</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {customers.map((customer) => (
                                        <tr key={customer._id}>
                                            <td className="px-6 py-4 font-medium text-gray-900">
                                                {customer.fullName}
                                            </td>

                                            <td className="px-6 py-4 text-gray-600">
                                                {customer.email}
                                            </td>

                                            <td className="px-6 py-4 text-gray-600">
                                                {new Date(customer.createdAt).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {customers.length === 0 && (
                                <p className="p-6 text-center text-sm text-gray-500">
                                    No customers registered yet.
                                </p>
                            )}
                        </div>
                    </div>
                )}

                <p className="mt-2 text-sm text-gray-500">
                    View and manage your registered customers.
                </p>
            </div>
        </div>
    );
}