"use client"
import { useState } from "react";
export default function DocumentsPage() {

    const [selectedFile, setSelectedFile] = useState(null);

    function handleFileChange(event) {
    const file = event.target.files[0];

    if (!file) return;

    const allowedTypes = ["application/pdf", "text/plain"];

    if (!allowedTypes.includes(file.type)) {
        alert("Only PDF and TXT files are allowed.");
        event.target.value = "";
        setSelectedFile(null);
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        alert("File size must be less than 10 MB.");
        event.target.value = "";
        setSelectedFile(null);
        return;
    }

    setSelectedFile(file);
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
                </div>
            </div>
        </div>
    );
}