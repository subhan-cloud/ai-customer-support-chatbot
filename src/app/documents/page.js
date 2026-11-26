"use client"
import { useState, useRef } from "react";
export default function DocumentsPage() {

    const [selectedFile, setSelectedFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef(null);
    const [message, setMessage] = useState({
        text: "",
        type: "",
    });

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

        } catch (error) {
            setMessage({
                text: error.message,
                type: "error",
            });

        } finally {
            setIsUploading(false);
        }
    }

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <div className="mx-auto max-w-5xl">
                <h1 className="text-2xl font-bold text-gray-800">
                    Document Management
                </h1>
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
                {message.text && (
    <p
        className={`mt-4 text-sm font-medium ${
            message.type === "success"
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