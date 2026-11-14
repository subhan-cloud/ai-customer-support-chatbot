import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import CodeBlock from "./CodeBlock";

function ChatMessage({ message, sender, onRegenerate, isLatestAI, isLoading, onEdit, index  }) {

  const isUser = sender === "You";
  const [copied, setCopied] = useState(false);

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
          <>
            <button
              onClick={handleCopyResponse}
              className="mt-2 flex items-center gap-1 text-xs text-gray-500 hover:text-blue-500"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
            
            {isLatestAI && (
              <button
                onClick={onRegenerate}
                disabled={isLoading}
                className="mt-2 flex items-center gap-1 text-xs text-gray-500 hover:text-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? "Regenerating..." : "Regenerate"}
              </button>
            )}

          </>
        )}
        {isUser && (
  <button
    onClick={() => onEdit(message, index)}
    className="mt-2 text-xs text-gray-500 hover:text-blue-500"
  >
    Edit
  </button>
)}

      </div>
    </div>
  );
}

export default ChatMessage;