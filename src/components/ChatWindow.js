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
  const [pinnedSessions, setPinnedSessions] = useState([]);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const messagesEndRef = useRef(null);
  const [editMessage, setEditMessage] = useState(null);
  const [editingIndex, setEditingIndex] = useState(null);
  const [lockedSessions, setLockedSessions] = useState([]);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [unlockSession, setUnlockSession] = useState(null);
  const [unlockPin, setUnlockPin] = useState("");
  const [unlockError, setUnlockError] = useState("");
  const [isUnlockForDelete, setIsUnlockForDelete] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const assignmentNotified = useRef(false);
  const completionNotified = useRef(false);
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
        const storedPinnedSessions = JSON.parse(
          localStorage.getItem("pinnedSessions") || "[]"
        );

        setPinnedSessions(storedPinnedSessions);

        const lockedResponse = await fetch("/api/conversation/locked");
        const lockedData = await lockedResponse.json();

        const lockedIds = lockedData.lockedSessions || [];

        setLockedSessions(lockedIds);

        // Check whether the active conversation is locked
        if (lockedIds.includes(storedSessionId)) {
          setUnlockSession(storedSessionId);
          setUnlockPin("");
          setUnlockError("");
          setShowUnlockModal(true);
          return;
        }

        const response = await fetch(
          `/api/chat?sessionId=${storedSessionId}`
        );

        if (!response.ok) {
          throw new Error("Failed to load conversation");
        }

        const data = await response.json();

        const formattedMessages = data.messages.map((item) => ({
          message: item.text,
          sender:
            item.role === "user"
              ? "You"
              : item.role === "agent"
                ? "Support Agent"
                : "AI Assistant",
        }));

        const welcomeMessage = {
          message: "Hello! How can I help you today?",
          sender: "AI Assistant",
        };

        if (formattedMessages.length > 0) {
          setMessages([
            welcomeMessage,
            ...formattedMessages,
          ]);
        } else {
          setMessages([welcomeMessage]);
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

  useEffect(() => {
    if (!sessionId || showUnlockModal) return;

    const interval = setInterval(async () => {
      if (isLoading) return;
      try {
        const response = await fetch(
          `/api/chat?sessionId=${sessionId}`
        );

        if (!response.ok) return;

        const data = await response.json();

        if (data.handoffStatus === "assigned" && !assignmentNotified.current) {
          setToast({
            message: "A support agent has been assigned to your conversation!",
            type: "success",
          });

          assignmentNotified.current = true;
        }

        if (
          data.handoffStatus === "completed" &&
          !completionNotified.current
        ) {
          setToast({
            message: "Your human support session has been completed.",
            type: "success",
          });

          completionNotified.current = true;
        }

        if (data.handoffStatus !== "assigned") {
          assignmentNotified.current = false;
        }

        const formattedMessages = data.messages.map((item) => ({
          message: item.text,
          sender:
            item.role === "user"
              ? "You"
              : item.role === "agent"
                ? "Support Agent"
                : "AI Assistant",
          feedback: item.feedback || null,
        }));

        const welcomeMessage = {
          message: "Hello! How can I help you today?",
          sender: "AI Assistant",
        };

        setMessages([
          welcomeMessage,
          ...formattedMessages,
        ]);

      } catch (error) {
        console.error("Message polling error:", error);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [sessionId, showUnlockModal, isLoading]);

  function handleNewChat() {
    assignmentNotified.current = false;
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

      setLockedSessions((prev) =>
        prev.filter((session) => session !== deletedSessionId)
      );

      localStorage.setItem(
        "lockedSessions",
        JSON.stringify(
          lockedSessions.filter((session) => session !== deletedSessionId)
        )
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

      if (data.handoffActive) {
        setMessages((previousMessages) => [
          ...previousMessages,
          {
            message: data.message,
            sender: "Support Agent",
          },
        ]);
      } else {
        setMessages((previousMessages) => [
          ...previousMessages,
          {
            message: data.reply,
            sender: "AI Assistant",
          },
        ]);
      }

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

  async function handleUnlockConversation() {
    try {
      const response = await fetch("/api/conversation/unlock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId: unlockSession,
          pin: unlockPin,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setUnlockError(data.error || "Incorrect PIN");
        return;
      }

      // PIN verified. Load the conversation.
      const chatResponse = await fetch(
        `/api/chat?sessionId=${unlockSession}`
      );

      const chatData = await chatResponse.json();

      if (!chatResponse.ok) {
        setUnlockError(chatData.error || "Failed to load conversation");
        return;
      }

      const formattedMessages = chatData.messages.map((item) => ({
        message: item.text,
        sender:
          item.role === "user"
            ? "You"
            : item.role === "agent"
              ? "Support Agent"
              : "AI Assistant",
      }));

      if (isUnlockForDelete) {
        setSelectedSessionId(unlockSession);
        setIsDeleteModalOpen(true);
      } else {
        setSessionId(unlockSession);

        const welcomeMessage = {
          message: "Hello! How can I help you today?",
          sender: "AI Assistant",
        };

        setMessages([
          welcomeMessage,
          ...formattedMessages,
        ]);

        localStorage.setItem("chatSessionId", unlockSession);
      }

      setShowUnlockModal(false);
      setUnlockSession(null);
      setUnlockPin("");
      setUnlockError("");
      setIsUnlockForDelete(false);
    } catch (error) {
      console.error("Unlock conversation error:", error);
      setUnlockError("Something went wrong. Please try again.");
    }
  }

  async function handleSelectConversation(selectedSessionId) {

    // Check if the selected conversation is locked
    if (lockedSessions.includes(selectedSessionId)) {
      setUnlockSession(selectedSessionId);
      setUnlockPin("");
      setUnlockError("");
      setShowUnlockModal(true);
      return;
    }

    setSessionId(selectedSessionId);

    const response = await fetch(
      `/api/chat?sessionId=${selectedSessionId}`
    );

    const data = await response.json();

    const formattedMessages = data.messages.map((item) => ({
      message: item.text,
      sender:
        item.role === "user"
          ? "You"
          : item.role === "agent"
            ? "Support Agent"
            : "AI Assistant",
      feedback: item.feedback || null,
    }));

    const welcomeMessage = {
      message: "Hello! How can I help you today?",
      sender: "AI Assistant",
    };

    setMessages([
      welcomeMessage,
      ...formattedMessages,
    ]);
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

  function handleTogglePin(sessionId) {
    let updatedPinnedSessions;

    if (pinnedSessions.includes(sessionId)) {
      // Remove conversation from pinned list
      updatedPinnedSessions = pinnedSessions.filter(
        (id) => id !== sessionId
      );
    } else {
      // Add conversation to pinned list
      updatedPinnedSessions = [...pinnedSessions, sessionId];
    }

    setPinnedSessions(updatedPinnedSessions);

    localStorage.setItem(
      "pinnedSessions",
      JSON.stringify(updatedPinnedSessions)
    );
  }

  function handleDeleteClick(sessionId) {
    if (lockedSessions.includes(sessionId)) {
      setIsUnlockForDelete(true);
      setUnlockSession(sessionId);
      setUnlockPin("");
      setUnlockError("");
      setShowUnlockModal(true);
      return;
    }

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

  const handleHumanHandoff = async () => {
    try {
      const response = await fetch("/api/chat/handoff", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ sessionId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Handoff request failed.");
      }

      setToast({
        message: "Human support requested successfully!",
        type: "success",
      });
    } catch (error) {
      console.error("Human handoff error:", error);

      setToast({
        message: error.message || "Something went wrong.",
        type: "error",
      });
    }
  };

  return (
    <div className="flex h-full">
      {isSidebarOpen && (
        <ConversationSidebar
          sessions={sessions}
          activeSessionId={sessionId}
          lockedSessions={lockedSessions}
          onSelectConversation={handleSelectConversation}
          chatTitles={chatTitles}
          onDeleteConversation={handleDeleteClick}
          onNewChat={handleNewChat}
          onRenameConversation={handleRenameConversation}
          pinnedSessions={pinnedSessions}
          onTogglePin={handleTogglePin}
          onCloseSidebar={() => setIsSidebarOpen(false)}
          onConversationLocked={(session) =>
            setLockedSessions((prev) => [...prev, session])
          }
          onShowToast={(message, type) =>
            setToast({ message, type })
          }
          onConversationUnlocked={(session) =>
            setLockedSessions((prev) =>
              prev.filter((id) => id !== session)
            )
          }
        />
      )}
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
        <ChatHeader
          onNewChat={handleNewChat}
          isSidebarOpen={isSidebarOpen}
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6">
          {messages.map((item, index) => (
            <ChatMessage
              key={index}
              message={item.message}
              index={index}
              sender={item.sender}
              sessionId={sessionId}
              feedback={item.feedback || null}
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
          <button
            onClick={handleHumanHandoff}
            className="mb-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Talk to a Human
          </button>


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
      {showUnlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-lg">
            <h2 className="mb-2 text-lg font-semibold text-gray-800">
              Unlock Conversation
            </h2>

            <p className="mb-4 text-sm text-gray-500">
              Enter your PIN to access this conversation.
            </p>

            <input
              type="password"
              value={unlockPin}
              onChange={(e) => setUnlockPin(e.target.value)}
              placeholder="Enter your PIN"
              maxLength={6}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-blue-500"
            />

            {unlockError && (
              <p className="mt-2 text-sm text-red-500">
                {unlockError}
              </p>
            )}

            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setShowUnlockModal(false)}
                className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={handleUnlockConversation}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
              >
                Unlock
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChatWindow;