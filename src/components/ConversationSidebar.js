"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  FileText,
  MoreHorizontal,
  Pin,
  Pencil,
  Share2,
  Lock,
  Folder,
  Archive,
  Trash2,
} from "lucide-react";

function ConversationSidebar({ sessions, activeSessionId, onSelectConversation, chatTitles, onDeleteConversation, onNewChat, onRenameConversation }) {
  const router = useRouter();
  const [openMenu, setOpenMenu] = useState(null);
  const [editingSession, setEditingSession] = useState(null);
  const [renameText, setRenameText] = useState("");

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col bg-[#f9f9f9] p-3">
      <div className="mb-6 px-2">
        <h2 className="text-xl font-bold text-gray-800">
          AI Support
        </h2>
      </div>

      <div className="space-y-2">
        <button
          onClick={onNewChat}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-800 hover:bg-gray-200"
        >
          <Plus size={20} />
          New Chat
        </button>

        <button
          onClick={() => router.push("/documents")}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-800 hover:bg-gray-200"
        >
          <FileText size={20} />
          Documents
        </button>
      </div>

      <div className="mt-8 min-h-0 flex-1 overflow-y-auto">
        <h3 className="mb-3 px-3 text-xs font-semibold text-gray-500">
          Recent
        </h3>

        {sessions.map((session, index) => (
          <div
            key={session}
            className={`group relative mb-1 flex items-center rounded-lg ${session === activeSessionId
                ? "bg-gray-200"
                : "hover:bg-gray-200"
              }`}
          >
            
{editingSession === session ? (
  
<div className="flex min-w-0 flex-1 items-center gap-1">
  <input
    autoFocus
    value={renameText}
    onChange={(e) => setRenameText(e.target.value)}
    className="min-w-0 flex-1 rounded-md border border-gray-400 bg-white px-2 py-2 text-sm outline-none"
  />

  <button
    onClick={() => {
      const newTitle = renameText.trim();

      if (!newTitle) return;

      onRenameConversation(session, newTitle);
      setEditingSession(null);
      setRenameText("");
    }}
    className="rounded-md px-2 py-1 text-xs text-green-700 hover:bg-green-100"
  >
    Save
  </button>

  <button
    onClick={() => {
      setEditingSession(null);
      setRenameText("");
    }}
    className="rounded-md px-2 py-1 text-xs text-red-600 hover:bg-red-100"
  >
    Cancel
  </button>
</div>

) : (
  <button
    onClick={() => onSelectConversation(session)}
    className="min-w-0 flex-1 truncate px-3 py-2.5 text-left text-sm text-gray-800"
  >
    {chatTitles?.[session] || `Conversation ${index + 1}`}
  </button>
)}


            <button
              onClick={() =>
                setOpenMenu(openMenu === session ? null : session)
              }
              className="mr-2 rounded-md p-1.5 text-gray-600 hover:bg-gray-300"
              title="More options"
            >
              <MoreHorizontal size={18} />
            </button>

            {openMenu === session && (
              <div className="absolute right-2 top-10 z-50 w-48 rounded-xl border border-gray-200 bg-white p-1 shadow-lg">

                <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-gray-100">
                  <Pin size={16} />
                  Pin
                </button>

                <button
  onClick={() => {
    setEditingSession(session);
    setRenameText(chatTitles?.[session] || "");
    setOpenMenu(null);
  }}
  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-gray-100"
>
  <Pencil size={16} />
  Rename
</button>

                <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-gray-100">
                  <Share2 size={16} />
                  Share
                </button>

                <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-gray-100">
                  <Lock size={16} />
                  Lock
                </button>

                <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-gray-100">
                  <Folder size={16} />
                  Move to project
                </button>

                <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-gray-100">
                  <Archive size={16} />
                  Archive
                </button>

                <div className="my-1 border-t border-gray-200" />

                <button
                  onClick={() => {
                    setOpenMenu(null);
                    onDeleteConversation(session);
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={16} />
                  Delete
                </button>

              </div>
            )}

          </div>
        ))}
      </div>

      <div className="border-t border-gray-200 pt-3">
        <div className="flex items-center gap-3 rounded-lg p-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-300 font-semibold text-gray-700">
            A
          </div>

          <div>
            <p className="text-sm font-medium text-gray-800">Admin</p>
            <p className="text-xs text-gray-500">Customer Support</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default ConversationSidebar;