"use client"
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
export default function DocumentsPage() {
    const router = useRouter();

    const [selectedFile, setSelectedFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [documents, setDocuments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const fileInputRef = useRef(null);
    const [message, setMessage] = useState({
        text: "",
        type: "",
    });

    async function fetchDocuments() {
        try {
            const response = await fetch("/api/documents");

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to fetch documents");
            }

            setDocuments(data.documents);

        } catch (error) {
            console.error("Fetch documents error:", error);
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        async function checkAdmin() {
            try {
                const response = await fetch("/api/admin/me");
                console.log("Documents admin check:", response.status);

                if (!response.ok) {
                    router.replace("/admin/login");
                    return;
                }

                await fetchDocuments();

            } catch (error) {
                router.replace("/admin/login");
            }
        }

        checkAdmin();
    }, []);

    function handleFileChange(event) {
        const file = event.target.files[0];
        setMessage({
            text: "",
            type: "",
        });

        if (!file) return;

        const allowedTypes = ["application/pdf", "text/plain"];

        if (!allowedTypes.includes(file.type)) {
            setMessage({
                text: "Only PDF and TXT files are allowed.",
                type: "error",
            });
            event.target.value = "";
            setSelectedFile(null);
            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            setMessage({
                text: "File size must be less than 10 MB.",
                type: "error",
            });
            event.target.value = "";
            setSelectedFile(null);
            return;
        }

        setSelectedFile(file);
    }

    async function handleUpload() {
        if (!selectedFile) return;

        setIsUploading(true);

        const formData = new FormData();
        formData.append("file", selectedFile);

        try {
            const response = await fetch("/api/documents", {
                method: "POST",
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Upload failed");
            }

            setMessage({
                text: "Document uploaded successfully!",
                type: "success",
            });

            setSelectedFile(null);

            fileInputRef.current.value = "";

            await fetchDocuments();

        } catch (error) {
            setMessage({
                text: error.message,
                type: "error",
            });

        } finally {
            setIsUploading(false);
        }
    }


    async function handleDelete(documentId) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this document?"
        );

        if (!confirmed) return;

        try {
            const response = await fetch("/api/documents", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ documentId }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Delete failed");
            }

            setMessage({
                text: "Document deleted successfully!",
                type: "success",
            });

            await fetchDocuments();

        } catch (error) {
            setMessage({
                text: error.message,
                type: "error",
            });
        }
    }

    async function handleLogout() {
        try {
            await fetch("/api/admin/logout", {
                method: "POST",
            });

            router.replace("/admin/login");

        } catch (error) {
            console.error("Logout error:", error);
        }
    }

    const filteredDocuments = documents.filter((document) =>
        document.filename.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="mx-auto max-w-5xl">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-gray-800">
                        Document Management
                    </h1>

                    <button
                        onClick={handleLogout}
                        className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                    >
                        Logout
                    </button>
                </div>
                <p className="mt-2 text-gray-500">
                    Upload and manage documents used by your AI chatbot.
                </p>
                <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-gray-800">
                        Upload Documents
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Upload PDF or TXT files to add knowledge to your AI chatbot.
                    </p>
                    <div className="mt-5 rounded-lg border-2 border-dashed border-gray-300 p-10 text-center">
                        <p className="text-gray-600">
                            Select a document from your computer
                        </p>
                        <input
                            type="file"
                            accept=".pdf,.txt,application/pdf,text/plain"
                            onChange={handleFileChange}
                            ref={fileInputRef}
                            className="mt-4 block w-full text-sm text-gray-600"
                        />
                        <p className="mt-2 text-sm text-gray-400">
                            Supported formats: PDF and TXT (Maximum 10 MB)
                        </p>
                    </div>
                    {selectedFile && (
                        <p className="mt-4 text-sm text-green-600">
                            Selected file: {selectedFile.name}
                        </p>
                    )}
                    <button
                        onClick={handleUpload}
                        disabled={!selectedFile || isUploading}
                        className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                    >
                        {isUploading ? "Uploading..." : "Upload Document"}
                    </button>
                </div>
                <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-gray-800">
                        Uploaded Documents
                    </h2>
                    <input
                        type="text"
                        placeholder="Search documents by filename..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="mt-5 w-full rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-500"
                    />

                    <p className="mt-1 text-sm text-gray-500">
                        Manage documents used by your AI chatbot.
                    </p>

                    <div className="mt-5 space-y-3">

                        {isLoading ? (
                            <p className="py-6 text-center text-sm text-gray-500">
                                Loading documents...
                            </p>
                        ) : documents.length === 0 ? (
                            <p className="py-6 text-center text-sm text-gray-500">
                                No documents uploaded yet.
                            </p>
                        ) : (
                            filteredDocuments.map((document) => (
                                <div
                                    key={document._id}
                                    className="flex items-center justify-between rounded-lg border border-gray-200 p-4"
                                >
                                    <div>
                                        <p className="font-medium text-gray-800">
                                            {document.filename}
                                        </p>

                                        <p className="mt-1 text-xs uppercase text-gray-500">
                                            {document.fileType}
                                        </p>

                                        <p
                                            className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium ${document.status === "completed"
                                                ? "bg-green-100 text-green-700"
                                                : document.status === "processing"
                                                    ? "bg-yellow-100 text-yellow-700"
                                                    : "bg-red-100 text-red-700"
                                                }`}
                                        >
                                            {document.status}
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => handleDelete(document._id)}
                                        className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
                                    >
                                        Delete
                                    </button>
                                </div>
                            ))
                        )}

                    </div>
                </div>
                {message.text && (
                    <p
                        className={`mt-4 text-sm font-medium ${message.type === "success"
                            ? "text-green-600"
                            : "text-red-600"
                            }`}
                    >
                        {message.text}
                    </p>
                )}
            </div>
        </div>
    );
}