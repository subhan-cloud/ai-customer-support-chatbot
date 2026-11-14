"use client";

import { useState } from "react";

function CodeBlock({ children, language }) {
  const [copied, setCopied] = useState(false);

async function handleCopy() {
  await navigator.clipboard.writeText(String(children));
  setCopied(true);

  setTimeout(() => {
    setCopied(false);
  }, 2000);
}
  return (
    <div className="overflow-hidden rounded-lg bg-gray-900">
  <div className="flex items-center justify-between bg-gray-800 px-4 py-2">
    <span className="text-sm text-gray-300">
      {language || "Code"}
    </span>

    <button
  onClick={handleCopy}
  className="text-sm text-white hover:text-green-400"
>
  {copied ? "Copied!" : "Copy"}
</button>
  </div>

  <pre className="overflow-x-auto p-4 text-sm text-green-400">
    <code>{children}</code>
  </pre>
</div>
  );
}

export default CodeBlock;