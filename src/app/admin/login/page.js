
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    async function handleLogin(event) {
        event.preventDefault();

        setError("");
        setIsLoading(true);

        try {
            const response = await fetch("/api/admin/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed");
            }

            router.replace("/admin/customers");

        } catch (error) {
            setError(error.message);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-100 p-6">
            <form
                onSubmit={handleLogin}
                className="w-full max-w-md rounded-xl bg-white p-8 shadow-md"
            >
                <h1 className="text-2xl font-bold text-gray-800">
                    Admin Login
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Sign in to manage your chatbot documents.
                </p>

                <label className="mt-6 block text-sm font-medium text-gray-700">
                    Email
                </label>

                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
                />

                <label className="mt-4 block text-sm font-medium text-gray-700">
                    Password
                </label>

                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-500"
                />

                {error && (
                    <p className="mt-4 text-sm text-red-600">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={isLoading}
                    className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:bg-gray-400"
                >
                    {isLoading ? "Signing in..." : "Sign In"}
                </button>
            </form>
        </div>
    );
}
