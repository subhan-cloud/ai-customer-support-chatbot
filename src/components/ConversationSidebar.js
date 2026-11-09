function ConversationSidebar({ sessions, activeSessionId, onSelectConversation,chatTitles, onDeleteConversation }) {
  return (
    <div className="w-64 shrink-0 overflow-y-auto border-r border-gray-200 p-4">
      <h2 className="mb-4 text-lg font-bold">Chat History</h2>

      {sessions.map((session, index) => (
  <div key={session} className="mb-2 flex items-center gap-2">

    {/* Conversation button */}
    <button
      onClick={() => onSelectConversation(session)}
      className={`flex-1 rounded-lg p-3 text-left hover:bg-gray-100 ${
        session === activeSessionId ? "bg-gray-100 font-medium" : ""
      }`}
    >
      {chatTitles?.[session] || `Conversation ${index + 1}`}
    </button>

    {/* Delete button */}
    <button
      className="rounded-lg p-2 text-red-500 hover:bg-red-50"
      onClick={() => onDeleteConversation(session)}
    >
      Delete
    </button>

  </div>
))}
    </div>
  );
}

export default ConversationSidebar;