import React, { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import CodeBlock from "./CodeBlock";
import { Copy, RefreshCw, Pencil, ThumbsUp, ThumbsDown } from "lucide-react";

function ChatMessage({ message, sender, onRegenerate, isLatestAI, isLoading, onEdit, index, sessionId,
  feedback: savedFeedback }) {

  const isUser = sender === "You";
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState(null);
  useEffect(() => {
  setFeedback(savedFeedback || null);
}, [savedFeedback, sessionId]);

async function handleFeedback(type) {
  const newFeedback = feedback === type ? null : type;

  try {
    const response = await fetch("/api/chat", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        sessionId,
        messageIndex: index,
        feedback: newFeedback,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to save feedback");
    }

    setFeedback(newFeedback);
  } catch (error) {
    console.error("Feedback error:", error);
  }
}

  async function handleCopyResponse() {
    await navigator.clipboard.writeText(message);

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);
  }

  return (
    <div className={`mb-4 flex ${isUser ? "justify-end" : "justify-start"}`}>

      <div className="max-w-xs">

        <div className={`rounded-2xl px-4 py-3 ${isUser
          ? "bg-blue-500 text-white rounded-tr-none"
          : "bg-gray-100 text-gray-800 rounded-tl-none"
          }`}>
          <ReactMarkdown
            components={{
              h1: ({ children }) => (
                <h1 className="mb-2 text-xl font-bold">{children}</h1>
              ),
              h2: ({ children }) => (
                <h2 className="mb-2 text-lg font-bold">{children}</h2>
              ),
              p: ({ children }) => (
                <p className="mb-2 leading-relaxed">{children}</p>
              ),
              ul: ({ children }) => (
                <ul className="mb-2 list-disc space-y-1 pl-5">{children}</ul>
              ),
              ol: ({ children }) => (
                <ol className="mb-2 list-decimal space-y-1 pl-5">{children}</ol>
              ),
              strong: ({ children }) => (
                <strong className="font-bold">{children}</strong>
              ),
              pre: ({ children }) => {
                const codeElement = children;
                const className = codeElement.props.className || "";
                const language = className.replace("language-", "");

                return (
                  <CodeBlock language={language}>
                    {codeElement.props.children}
                  </CodeBlock>
                );
              },
            }}
          >{message}</ReactMarkdown>
        </div>

        <p className={`mt-1 text-xs text-gray-500 ${isUser ? "text-right" : "text-left"
          }`}>
          {sender}
        </p>
        {!isUser && (
          <div className="mt-2 flex items-center gap-1">
            <button
              onClick={handleCopyResponse}
              title={copied ? "Copied!" : "Copy"}
              aria-label="Copy response"
              className="rounded-md p-1.5 text-gray-500 transition hover:bg-gray-200 hover:text-blue-600"
            >
              <Copy size={17} />
            </button>

            <button
              onClick={() => handleFeedback("positive")}
              title="Helpful"
              aria-label="Helpful response"
              className={`rounded-md p-1.5 transition hover:bg-gray-200 ${feedback === "positive"
                  ? "text-green-600"
                  : "text-gray-500 hover:text-green-600"
                }`}
            >
              <ThumbsUp size={17} />
            </button>

            <button
              onClick={() => handleFeedback("negative")}
              title="Not helpful"
              aria-label="Not helpful response"
              className={`rounded-md p-1.5 transition hover:bg-gray-200 ${feedback === "negative"
                  ? "text-red-600"
                  : "text-gray-500 hover:text-red-600"
                }`}
            >
              <ThumbsDown size={17} />
            </button>

            {isLatestAI && (
              <button
                onClick={onRegenerate}
                disabled={isLoading}
                title={isLoading ? "Regenerating..." : "Regenerate"}
                aria-label="Regenerate response"
                className="rounded-md p-1.5 text-gray-500 transition hover:bg-gray-200 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  size={17}
                  className={isLoading ? "animate-spin" : ""}
                />
              </button>
            )}

          </div>
        )}
        {isUser && (
          <div className="mt-2 flex justify-end">
            <button
              onClick={handleCopyResponse}
              title={copied ? "Copied!" : "Copy"}
              aria-label="Copy response"
              className="rounded-md p-1.5 text-gray-500 transition hover:bg-gray-200 hover:text-blue-600"
            >
              <Copy size={17} />
            </button>
            <button
              onClick={() => onEdit(message, index)}
              title="Edit message"
              aria-label="Edit message"
              className="rounded-md p-1.5 text-gray-500 transition hover:bg-gray-200 hover:text-blue-600"
            >
              <Pencil size={17} />
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default ChatMessage;