"use client";

import React, { useState, useEffect } from "react";

function ChatInput({ onSend, isLoading, editMessage, onCancelEdit}) {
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