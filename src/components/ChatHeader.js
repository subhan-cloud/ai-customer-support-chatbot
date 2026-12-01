import React from "react";
import Image from "next/image";
import { PanelLeftOpen } from "lucide-react";


function ChatHeader({ onNewChat, isSidebarOpen, onOpenSidebar }) {
  return (
    <header className="flex w-full items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
      {!isSidebarOpen && (
  <button
    onClick={onOpenSidebar}
    className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
    title="Open sidebar"
  >
    <PanelLeftOpen size={20} />
  </button>
)}
      {/* Chatbot image with online dot */}
      <div className="relative shrink-0">
        <Image
          src="/bot.png"
          alt="Chat gpt logo"
          className="h-11 w-11 rounded-full object-cover"
          width={44}
          height={44}
        />
        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
      </div>

      {/* Name and status */}
      <div className="min-w-0">
        <h1 className="truncate text-base font-semibold text-slate-900">
          AI Customer Support
        </h1>
        <p className="text-sm text-green-600">Online</p>
      </div>
      
      {/* <button
        onClick={onNewChat}
        className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
      >
        + New Chat
      </button> */}
      
    </header>
  );
}

export default ChatHeader;