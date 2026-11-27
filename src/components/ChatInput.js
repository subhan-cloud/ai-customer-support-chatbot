"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

function ChatInput({ onSend, isLoading, editMessage, onCancelEdit}) {
  const router = useRouter();
  const [message, setMessage] = useState("");

  useEffect(() => {
  if (editMessage !== null) {
    setMessage(editMessage);
  }
}, [editMessage]);

  function handleSend() {
  if (!message.trim()) return;

  onSend(message);
  setMessage("");
}

  return (
    <div className="flex items-center gap-2">
      <button
  type="button"
  onClick={() => router.push("/documents")}
  title="Upload documents"
  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-300 text-gray-700 hover:bg-gray-100"
>
  <Plus size={22} />
</button>
      <input
        type="text"
        placeholder="Type your message..."
        disabled={isLoading}
        className="flex-1 rounded-full border border-gray-300 px-4 py-2 text-gray-800"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={(e) => {
    if (e.key === "Enter") {
      handleSend();
    }
  }}
      />

      <button
        type="button"
        onClick={handleSend}
        disabled={isLoading}
        className="rounded-full bg-blue-600 px-5 py-2 text-white"
      >
        Send
      </button>
      {editMessage !== null && (
  <button
    type="button"
    onClick={() => {
      setMessage("");
      onCancelEdit();
    }}
    className="rounded-full bg-gray-500 px-4 py-2 text-white"
  >
    Cancel
  </button>
)}
    </div>
  );
}

export default ChatInput;