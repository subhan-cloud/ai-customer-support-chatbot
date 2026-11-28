"use client";

import React, { useState, useEffect, useRef } from "react";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import ChatHeader from "./ChatHeader";
import ConversationSidebar from "./ConversationSidebar";
import DeleteConfirmation from "./DeleteConfirmation";
import Toast from "./Toast";
import TypingIndicator from "./TypingIndicator";


function ChatWindow() {
  const [messages, setMessages] = useState([
    {
      message: "Hello! How can I help you today?",
      sender: "AI Assistant",
    },
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [chatTitles, setChatTitles] = useState({});
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const messagesEndRef = useRef(null);
  const [editMessage, setEditMessage] = useState(null);
  const [editingIndex, setEditingIndex] = useState(null);
  const [toast, setToast] = useState({
    message: "",
    type: "",
  });

  useEffect(() => {
    async function loadConversation() {
      try {
        let storedSessionId = localStorage.getItem("chatSessionId");

        if (!storedSessionId) {
          storedSessionId = crypto.randomUUID();
          localStorage.setItem("chatSessionId", storedSessionId);
        }

        setSessionId(storedSessionId);

        const sessions = JSON.parse(
          localStorage.getItem("chatSessions") || "[]"
        );

        if (!sessions.includes(storedSessionId)) {
          sessions.push(storedSessionId);

          localStorage.setItem(
            "chatSessions",
            JSON.stringify(sessions)
          );
        }
        setSessions(sessions);

        const storedTitles = JSON.parse(
          localStorage.getItem("chatTitles") || "{}"
        );

        setChatTitles(storedTitles);

        const response = await fetch(
          `/api/chat?sessionId=${storedSessionId}`
        );

        if (!response.ok) {
          throw new Error("Failed to load conversation");
        }

        const data = await response.json();

        const formattedMessages = data.messages.map((item) => ({
          message: item.text,
          sender: item.role === "user" ? "You" : "AI Assistant",
        }));

        if (formattedMessages.length > 0) {
          setMessages(formattedMessages);
        }
      } catch (error) {
        console.error("Conversation loading error:", error);
      }
    }

    loadConversation();
  }, []);

  useEffect(() => {
    if (!toast.message) return;

    const timer = setTimeout(() => {
      setToast({
        message: "",
        type: "",
      });
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  function handleNewChat() {
    const newSessionId = crypto.randomUUID();

    const sessions = JSON.parse(
      localStorage.getItem("chatSessions") || "[]"
    );

    sessions.push(newSessionId);

    localStorage.setItem(
      "chatSessions",
      JSON.stringify(sessions)
    );

    localStorage.setItem("chatSessionId", newSessionId);

    setSessionId(newSessionId);

    setSessions(sessions);

    setMessages([
      {
        message: "Hello! How can I help you today?",
        sender: "AI Assistant",
      },
    ]);
  }

  async function handleDeleteConversation(deletedSessionId) {
    try {
      const response = await fetch("/api/chat", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId: deletedSessionId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to delete conversation");
      }

      const updatedSessions = sessions.filter(
        (session) => session !== deletedSessionId
      );

      setSessions(updatedSessions);

      localStorage.setItem(
        "chatSessions",
        JSON.stringify(updatedSessions)
      );

      if (deletedSessionId === sessionId) {
        const newSessionId = crypto.randomUUID();

        updatedSessions.push(newSessionId);

        setSessions(updatedSessions);

        localStorage.setItem(
          "chatSessions",
          JSON.stringify(updatedSessions)
        );

        localStorage.setItem("chatSessionId", newSessionId);
        setSessionId(newSessionId);

        setMessages([
          {
            message: "Hello! How can I help you today?",
            sender: "AI Assistant",
          },
        ]);
      }



      const updatedTitles = { ...chatTitles };
      delete updatedTitles[deletedSessionId];

      setChatTitles(updatedTitles);

      setToast({
        message: "Conversation deleted successfully!",
        type: "success",
      });

      localStorage.setItem(
        "chatTitles",
        JSON.stringify(updatedTitles)
      );

    } catch (error) {
      console.error("Delete error:", error);
      setToast({
        message: "Could not delete conversation. Please try again.",
        type: "error",
      });
    }
  }

  async function handleSendMessage(text) {
    if (!sessionId) return;

    if (!text.trim()) return;

    const updatedTitles = {
      ...chatTitles,
    };

    if (!updatedTitles[sessionId]) {
      updatedTitles[sessionId] = text.slice(0, 30);

      localStorage.setItem(
        "chatTitles",
        JSON.stringify(updatedTitles)
      );

      setChatTitles(updatedTitles);
    }

    if (!chatTitles[sessionId]) {
      chatTitles[sessionId] = text.slice(0, 30);

      localStorage.setItem(
        "chatTitles",
        JSON.stringify(chatTitles)
      );
      setChatTitles(chatTitles);
    }

    const isEditing = editingIndex !== null;

    const updatedMessages = isEditing
      ? [
        ...messages.slice(0, editingIndex),
        {
          message: text,
          sender: "You",
        },
      ]
      : [
        ...messages,
        {
          message: text,
          sender: "You",
        },
      ];

    const conversationHistory = updatedMessages.map((item) => ({
      role: item.sender === "You" ? "user" : "model",
      parts: [{ text: item.message }],
    }));

    setMessages(updatedMessages);

    setIsLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId: sessionId,
          history: conversationHistory,
          edit: isEditing,
        }),
      });

      if (!response.ok) {
        throw new Error("Something went wrong!");
      }

      const data = await response.json();

      setMessages((previousMessages) => [
        ...previousMessages,
        {
          message: data.reply,
          sender: "AI Assistant",
        },
      ]);
      setEditMessage(null);
      setEditingIndex(null);
    } catch (error) {
      setMessages((previousMessages) => [
        ...previousMessages,
        {
          message: "Sorry, something went wrong. Please try again.",
          sender: "AI Assistant",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRegenerate(index) {
    if (!sessionId || isLoading) return;

    const conversationHistory = messages
      .slice(0, index)
      .map((item) => ({
        role: item.sender === "You" ? "user" : "model",
        parts: [{ text: item.message }],
      }));

    setIsLoading(true);
    console.log("Regeneration started");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId: sessionId,
          history: conversationHistory,
          regenerate: true,
        }),
      });

      if (!response.ok) {
        throw new Error("Regeneration failed");
      }

      const data = await response.json();

      setMessages((previousMessages) =>
        previousMessages.map((item, i) =>
          i === index
            ? { ...item, message: data.reply }
            : item
        )
      );
    } catch (error) {
      console.error("Regeneration error:", error);
      setToast({
        message: "AI is temporarily busy. Please try again.",
        type: "error",
      });
    } finally {
      console.log("Regeneration finished");
      setIsLoading(false);
    }
  }

  async function handleSelectConversation(selectedSessionId) {
    setSessionId(selectedSessionId);

    const response = await fetch(
      `/api/chat?sessionId=${selectedSessionId}`
    );

    const data = await response.json();

    const formattedMessages = data.messages.map((item) => ({
      message: item.text,
      sender: item.role === "user" ? "You" : "AI Assistant",
    }));

    setMessages(formattedMessages);
  }


function handleRenameConversation(sessionId, newTitle) {
  const updatedTitles = {
    ...chatTitles,
    [sessionId]: newTitle,
  };

  setChatTitles(updatedTitles);

  localStorage.setItem(
    "chatTitles",
    JSON.stringify(updatedTitles)
  );
}


  function handleDeleteClick(sessionId) {
    setSelectedSessionId(sessionId);
    setIsDeleteModalOpen(true);
  }

  function handleCancelDelete() {
    setIsDeleteModalOpen(false);
    setSelectedSessionId(null);
  }

  async function handleConfirmDelete() {
    setIsDeleting(true);

    try {
      await handleDeleteConversation(selectedSessionId);

      handleCancelDelete();
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex h-full">
      <ConversationSidebar
        sessions={sessions}
        activeSessionId={sessionId}
        onSelectConversation={handleSelectConversation}
        chatTitles={chatTitles}
        onDeleteConversation={handleDeleteClick}
        onNewChat={handleNewChat}
        onRenameConversation={handleRenameConversation}
      />
      <DeleteConfirmation
        isOpen={isDeleteModalOpen}
        onCancel={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
      {toast.message && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast({ message: "", type: "" })}
        />
      )}

      <div className="flex flex-1 flex-col">
        <ChatHeader onNewChat={handleNewChat} />

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6">
          {messages.map((item, index) => (
            <ChatMessage
              key={index}
              message={item.message}
              index={index}
              sender={item.sender}
              onRegenerate={() => handleRegenerate(index)}
              isLoading={isLoading}
              onEdit={(message, index) => {
                setEditMessage(message);
                setEditingIndex(index);
              }}
              isLatestAI={
                item.sender === "AI Assistant" &&
                index === messages.length - 1
              }
            />
          ))}

          {isLoading && <TypingIndicator />}

          <div ref={messagesEndRef}></div>
        </div>



        <div className="border-t border-gray-200 p-4">
          <ChatInput 
          onSend={handleSendMessage} 
          isLoading={isLoading} 
          editMessage={editMessage} 
            onCancelEdit={() => {
            setEditMessage(null);
            setEditingIndex(null);
          }} 
          />
        </div>
      </div>
    </div>
  );
}

export default ChatWindow;