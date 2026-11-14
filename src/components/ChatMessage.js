import React from "react";
import ReactMarkdown from "react-markdown";
import CodeBlock from "./CodeBlock";

function ChatMessage({ message, sender }) {

  const isUser = sender === "You";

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

      </div>
    </div>
  );
}

export default ChatMessage;