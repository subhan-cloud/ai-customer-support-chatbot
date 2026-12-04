import { useState, useEffect, useRef } from "react";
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
  Search,
  PanelLeftClose,
  User,
  X,
} from "lucide-react";

function ConversationSidebar({ sessions, activeSessionId, onSelectConversation,
  lockedSessions, chatTitles, onDeleteConversation, onNewChat, onRenameConversation, pinnedSessions,
  onTogglePin, onConversationLocked, onShowToast, onConversationUnlocked, onCloseSidebar }) {
  const router = useRouter();
  const [openMenu, setOpenMenu] = useState(null);
  const [editingSession, setEditingSession] = useState(null);
  const [renameText, setRenameText] = useState("");
  const [lockingSession, setLockingSession] = useState(null);
  const [showPinSetup, setShowPinSetup] = useState(false);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [showLockedChats, setShowLockedChats] = useState(false);
  const [unlockSession, setUnlockSession] = useState(null);
  const [showUnlockConfirm, setShowUnlockConfirm] = useState(false);
  const [unlockingSession, setUnlockingSession] = useState(null);
  const [showSearch, setShowSearch] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [showSignupModal, setShowSignupModal] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [signupError, setSignupError] = useState("");
  const [signupSuccess, setSignupSuccess] = useState("");
  const accountMenuRef = useRef(null);
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loggedInCustomer, setLoggedInCustomer] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [customerProfile, setCustomerProfile] = useState(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editedFullName, setEditedFullName] = useState("");
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  async function handleLogin() {
    setLoginError("");

    if (!loginEmail.trim() || !loginPassword) {
      setLoginError("Please enter your email and password.");
      return;
    }

    setIsLoggingIn(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setLoginError(data.message || "Login failed. Please try again.");
        return;
      }

      setLoggedInCustomer(data.customer);
      setShowLoginModal(false);
      setLoginEmail("");
      setLoginPassword("");
      setLoginError("");

    } catch (error) {
      console.error("Login error:", error);
      setLoginError("Something went wrong. Please try again.");
    } finally {
      setIsLoggingIn(false);
    }

    // Login API will be connected next.
  }

  async function handleLogout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed.");
      }

      setLoggedInCustomer(null);
      setShowAccountMenu(false);

      // Show your existing success toast here if desired.
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  async function handleOpenProfile() {
    setShowAccountMenu(false);
    setShowProfileModal(true);
    setIsLoadingProfile(true);
    setProfileError("");

    try {
      const response = await fetch("/api/customer/profile");

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load profile.");
      }

      setCustomerProfile(data.customer);
      setEditedFullName(data.customer.fullName);
      setIsEditingProfile(false);
    } catch (error) {
      setProfileError(error.message);
    } finally {
      setIsLoadingProfile(false);
    }
  }

  async function handleSaveProfile() {
    if (!editedFullName.trim()) {
      setProfileError("Full name is required.");
      return;
    }

    setIsSavingProfile(true);
    setProfileError("");

    try {
      const response = await fetch("/api/customer/profile/update", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: editedFullName,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile.");
      }

      setCustomerProfile((previous) => ({
        ...previous,
        ...data.customer,
      }));

      setLoggedInCustomer(data.customer);
      setIsEditingProfile(false);

      // Show your existing success toast here if desired.
    } catch (error) {
      setProfileError(error.message);
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handleSignup() {
    if (isSigningUp) return;
    setSignupError("");

    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      setSignupError("Please fill in all fields.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      setSignupError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setSignupError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setSignupError("Passwords do not match.");
      return;
    }

    setIsSigningUp(true);
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName,
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setSignupError(data.message || "Signup failed.");
        return;
      }

      setSignupSuccess(data.message);
      setSignupError("");

    } catch (error) {
      console.error("Signup error:", error);
      setSignupError("Unable to connect. Please try again.");
    } finally {
      setIsSigningUp(false);
    }
  }

  useEffect(() => {
    async function checkCustomerSession() {
      try {
        const response = await fetch("/api/auth/me");

        if (!response.ok) return;

        const data = await response.json();

        setLoggedInCustomer(data.customer);
      } catch (error) {
        console.error("Customer session check error:", error);
      } finally {
        setIsCheckingSession(false);
      }
    }

    checkCustomerSession();
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target)
      ) {
        setShowAccountMenu(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const pinnedConversations = sessions.filter((session) => {
    const title = chatTitles?.[session] || "New Chat";

    return (
      pinnedSessions.includes(session) &&
      !lockedSessions.includes(session) &&
      title.toLowerCase().includes(searchText.toLowerCase())
    );
  });

  const recentConversations = sessions.filter((session) => {
    const title = chatTitles?.[session] || "New Chat";

    return (
      !pinnedSessions.includes(session) &&
      !lockedSessions.includes(session) &&
      title.toLowerCase().includes(searchText.toLowerCase())
    );
  });

  async function handlePermanentUnlock() {
    try {
      const response = await fetch(
        "/api/conversation/unlock-permanent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            sessionId: unlockingSession,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to unlock chat");
      }

      onConversationUnlocked(unlockingSession);

      setShowUnlockConfirm(false);
      setUnlockingSession(null);

      onShowToast("Conversation unlocked successfully!", "success");
    } catch (error) {
      console.error("Permanent unlock error:", error);
      onShowToast("Could not unlock conversation.", "error");
    }
  }

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col bg-[#f9f9f9] p-3">
      <div className="mb-6 flex items-center justify-between px-2">
        {!isCollapsed && (
          <h2 className="text-xl font-bold text-gray-800">
            AI Support
          </h2>
        )}

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setShowSearch(!showSearch)}
            className="rounded-lg p-2 text-gray-600 hover:bg-gray-200"
            title="Search conversations"
          >
            <Search size={19} />
          </button>

          <button
            onClick={onCloseSidebar}
            className="rounded-lg p-2 text-gray-600 hover:bg-gray-200"
            title="Toggle sidebar"
          >
            <PanelLeftClose size={19} />
          </button>
        </div>
      </div>
      {showSearch && !isCollapsed && (
        <div className="mb-3 px-1">
          <input
            type="text"
            autoFocus
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search conversations..."
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-gray-500"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const matchingSessions = [
                  ...pinnedConversations,
                  ...recentConversations,
                ];

                const selectedSession = matchingSessions[0];

                if (selectedSession) {
                  onSelectConversation(selectedSession);
                  setSearchText("");
                  setShowSearch(false);
                }
              }
            }}
          />
        </div>
      )}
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
          Projects
        </h3>

        <div className="mb-4">
          <button
            onClick={() => setShowLockedChats(!showLockedChats)}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-200"
          >
            <Lock size={18} />
            <span>Locked Chats</span>
            <span className="ml-auto text-xs text-gray-400">
              {lockedSessions.length}
            </span>
          </button>

          {showLockedChats && (
            <div className="ml-5 mt-1 space-y-1">
              {lockedSessions.map((session, index) => (
                <div
                  key={session}
                  className="group relative mb-1 flex items-center rounded-lg hover:bg-gray-200"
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
                      className="min-w-0 flex-1 truncate px-3 py-2.5 text-left text-sm text-gray-600"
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

                      <button
                        onClick={() => {
                          setUnlockingSession(session);
                          setShowUnlockConfirm(true);
                          setOpenMenu(null);
                        }}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-gray-100"
                      >
                        <Lock size={16} />
                        Unlock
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
          )}
        </div>

        {pinnedConversations.length > 0 && (
          <>
            <h3 className="mb-3 px-3 text-xs font-semibold text-gray-500">
              Pinned
            </h3>

            {pinnedConversations.map((session) => (
              <div
                key={session}
                className="mb-1 flex items-center justify-between rounded-lg px-3 py-2.5 hover:bg-gray-200"
              >
                <button
                  onClick={() => {
                    onSelectConversation(session);
                    setSearchText("");
                    setShowSearch(false);
                  }}
                  className="min-w-0 flex-1 truncate text-left text-sm text-gray-800"
                >
                  {chatTitles?.[session] || "Untitled conversation"}
                </button>

                <button
                  onClick={() => onTogglePin(session)}
                  className="rounded-md px-2 py-1 text-xs text-gray-600 hover:bg-gray-300"
                >
                  Unpin
                </button>
              </div>
            ))}
          </>
        )}

        <h3 className="mb-3 mt-6 px-3 text-xs font-semibold text-gray-500">
          Recent
        </h3>

        {recentConversations.map((session, index) => (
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
                onClick={() => {
                  onSelectConversation(session);
                  setSearchText("");
                  setShowSearch(false);
                }}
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

                <button
                  onClick={() => {
                    onTogglePin(session);
                    setOpenMenu(null);
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-gray-100"
                >
                  <Pin size={16} />
                  {pinnedSessions.includes(session) ? "Unpin" : "Pin"}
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

                {/* <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-gray-100">
                  <Share2 size={16} />
                  Share
                </button> */}

                {/* <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-gray-100">
                  <Lock size={16} />
                  Lock
                </button> */}

                <button
                  onClick={() => {
                    setLockingSession(session);
                    setOpenMenu(null);
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-gray-100"
                >
                  <Lock size={16} />
                  Lock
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

      <div
        ref={accountMenuRef}
        className="relative border-t border-gray-200 pt-3"
      >
        <button
          onClick={() => setShowAccountMenu(!showAccountMenu)}
          className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-gray-200"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200 text-gray-700">
            <User size={20} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-gray-800">
              {isCheckingSession
                ? "Checking account..."
                : loggedInCustomer
                  ? loggedInCustomer.fullName
                  : "Guest User"}
            </p>
            <p className="truncate text-xs text-gray-500">
              {isCheckingSession
                ? "Please wait..."
                : loggedInCustomer
                  ? loggedInCustomer.email
                  : "Free Plan"}
            </p>
          </div>

          <MoreHorizontal size={19} className="text-gray-500" />
        </button>

        {showAccountMenu && (
          <div className="absolute bottom-full left-0 z-50 mb-2 w-full rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
            <div className="px-3 py-2">
              <p className="text-sm font-semibold text-gray-800">
                {loggedInCustomer
                  ? `Welcome, ${loggedInCustomer.fullName}`
                  : "Welcome to AI Support"}
              </p>

              <p className="text-xs text-gray-500">
                {loggedInCustomer
                  ? loggedInCustomer.email
                  : "Sign in to access your account"}
              </p>
            </div>

            <div className="my-1 border-t border-gray-200" />
            {loggedInCustomer ? (
              <>
                <button
                  onClick={handleOpenProfile}
                  className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-100"
                >
                  My Profile
                </button>

                <button
                  onClick={handleLogout}
                  className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    setShowAccountMenu(false);
                    setShowLoginModal(true);
                  }}
                  className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-100"
                >
                  Log in
                </button>

                <button
                  onClick={() => {
                    setShowAccountMenu(false);
                    setShowSignupModal(true);
                  }}
                  className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-100"
                >
                  Sign up
                </button>
              </>
            )}
          </div>
        )}
      </div>
      {lockingSession && !showPinSetup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
                <Lock size={20} className="text-gray-700" />
              </div>

              <h2 className="text-lg font-semibold text-gray-900">
                Lock this chat?
              </h2>
            </div>

            <p className="mb-6 text-sm text-gray-600">
              This chat will be hidden from recent chats and search. Find it anytime in Projects → Locked chats.
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setLockingSession(null)}
                className="rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  setLockingSession(lockingSession);
                  setShowPinSetup(true);
                  setPin("");
                  setConfirmPin("");
                  setPinError("");
                }}
                className="rounded-lg bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-800"
              >
                Lock chat
              </button>
            </div>
          </div>
        </div>
      )}

      {showUnlockConfirm && unlockingSession && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
                <Lock size={20} className="text-gray-700" />
              </div>

              <h2 className="text-lg font-semibold text-gray-900">
                Unlock this chat?
              </h2>
            </div>

            <p className="mb-6 text-sm text-gray-600">
              This chat will be removed from Locked Chats and shown in the Recent
              section of the sidebar.
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowUnlockConfirm(false);
                  setUnlockingSession(null);
                }}
                className="rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={handlePermanentUnlock}
                className="rounded-lg bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-800"
              >
                Unlock chat
              </button>
            </div>
          </div>
        </div>
      )}

      {showPinSetup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
                <Lock size={20} className="text-gray-700" />
              </div>

              <h2 className="text-lg font-semibold text-gray-900">
                Set a PIN
              </h2>
            </div>

            <p className="mb-5 text-sm text-gray-600">
              Create a 4–6 digit PIN to protect this conversation.
            </p>

            <div className="space-y-3">
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter PIN"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-600"
              />

              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
                placeholder="Confirm PIN"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-600"
              />
            </div>

            {pinError && (
              <p className="mt-3 text-sm text-red-600">
                {pinError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowPinSetup(false);
                  setLockingSession(null);
                  setPin("");
                  setConfirmPin("");
                  setPinError("");
                }}
                className="rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={async () => {
                  if (!/^\d{4,6}$/.test(pin)) {
                    setPinError("PIN must contain 4 to 6 digits");
                    return;
                  }

                  if (pin !== confirmPin) {
                    setPinError("PINs do not match");
                    return;
                  }

                  try {
                    const response = await fetch("/api/conversation/lock", {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                      },
                      body: JSON.stringify({
                        sessionId: lockingSession,
                        pin,
                      }),
                    });

                    const data = await response.json();

                    if (!response.ok) {
                      setPinError(data.error || "Failed to lock conversation");
                      return;
                    }

                    onConversationLocked(lockingSession);

                    setShowPinSetup(false);
                    setLockingSession(null);
                    setPin("");
                    setConfirmPin("");
                    setPinError("");

                    onShowToast(
                      "Conversation locked successfully! Your conversation is now protected with a PIN.",
                      "success"
                    );

                  } catch (error) {
                    console.error("Lock conversation error:", error);
                    setPinError("Something went wrong. Please try again.");
                  }
                }}
                className="rounded-lg bg-gray-900 px-4 py-2 text-sm text-white hover:bg-gray-800"
              >
                Set PIN
              </button>
            </div>
          </div>
        </div>
      )}

      {showSignupModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">

            <button
              onClick={() => setShowSignupModal(false)}
              className="absolute right-4 top-4 rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              title="Close"
            >
              <X size={20} />
            </button>

            <div className="mb-7 text-center">
              <h2 className="text-2xl font-semibold text-gray-900">
                Create your account
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Sign up to get started with AI Support
              </p>
            </div>

            {signupError && (
              <p className="mb-4 text-sm text-red-600">
                {signupError}
              </p>
            )}
            {signupSuccess && (
              <p className="mb-4 text-sm text-green-600">
                {signupSuccess}
              </p>
            )}
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Full name"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-700"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />

              <input
                type="email"
                placeholder="Email address"
                autoComplete="off"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-700"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <input
                type="password"
                placeholder="Password"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-700"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <input
                type="password"
                placeholder="Confirm password"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-700"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              <button
                onClick={handleSignup}
                disabled={isSigningUp}
                className="w-full rounded-xl bg-gray-900 py-3 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSigningUp ? "Creating account..." : "Create account"}
              </button>
            </div>

            <p className="mt-6 text-center text-sm text-gray-500">
              Already have an account?{" "}
              <button
                className="font-medium text-gray-900 hover:underline"
                onClick={() => {
                  setShowSignupModal(false);
                  setShowLoginModal(true);
                  setSignupError("");
                }}
              >
                Log in
              </button>
            </p>

          </div>
        </div>
      )}

      {showLoginModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">

            <button
              onClick={() => setShowLoginModal(false)}
              className="absolute right-4 top-4 rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              title="Close"
            >
              <X size={20} />
            </button>

            <div className="mb-7 text-center">
              <h2 className="text-2xl font-semibold text-gray-900">
                Welcome back
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Log in to your AI Support account
              </p>
            </div>

            {loginError && (
              <p className="mb-4 text-sm text-red-600">
                {loginError}
              </p>
            )}
            <div className="space-y-4">
              <input
                type="email"
                placeholder="Email address"
                autoComplete="off"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-900"
              />
              <input
                type="password"
                placeholder="Password"
                autoComplete="new-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-gray-900"
              />
            </div>
            <button
              onClick={handleLogin}
              className="mt-5 w-full rounded-xl bg-gray-900 py-3 text-sm font-medium text-white hover:bg-gray-800"
            >
              Log in
            </button>

            <p className="mt-6 text-center text-sm text-gray-500">
              Don't have an account?{" "}
              <button className="font-medium text-gray-900 hover:underline"
                onClick={() => {
                  setShowLoginModal(false);
                  setShowSignupModal(true);
                  setLoginError("");
                }}
              >
                Sign up
              </button>
            </p>

          </div>
        </div>
      )}

      {showProfileModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
            <button
              onClick={() => setShowProfileModal(false)}
              className="absolute right-4 top-4 rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              title="Close"
            >
              <X size={20} />
            </button>

            <div className="mb-7 text-center">
              <h2 className="text-2xl font-semibold text-gray-900">
                My Profile
              </h2>

              {!isEditingProfile && !isLoadingProfile && customerProfile && (
                <button
                  onClick={() => {
                    setEditedFullName(customerProfile.fullName);
                    setIsEditingProfile(true);
                    setProfileError("");
                  }}
                  className="mt-3 text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  Edit Profile
                </button>
              )}

              <p className="mt-2 text-sm text-gray-500">
                Manage your customer account information
              </p>
            </div>

            {isLoadingProfile && (
              <p className="py-6 text-center text-sm text-gray-500">
                Loading your profile...
              </p>
            )}

            {profileError && (
              <p className="py-4 text-center text-sm text-red-600">
                {profileError}
              </p>
            )}

            {!isLoadingProfile && customerProfile && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-600">
                    Full Name
                  </label>

                  {isEditingProfile ? (
                    <input
                      type="text"
                      value={editedFullName}
                      onChange={(e) => setEditedFullName(e.target.value)}
                      className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-800 outline-none focus:border-blue-500"
                      placeholder="Enter your full name"
                    />
                  ) : (
                    <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800">
                      {customerProfile.fullName}
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-600">
                    Email Address
                  </label>
                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800">
                    {customerProfile.email}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-600">
                    Customer ID
                  </label>
                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-xs text-gray-600 break-all">
                    {customerProfile.id}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-600">
                    Member Since
                  </label>
                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800">
                    {new Date(customerProfile.createdAt).toLocaleDateString()}
                  </div>
                </div>

                {isEditingProfile && (
                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={handleSaveProfile}
                      disabled={isSavingProfile}
                      className="flex-1 rounded-xl bg-gray-900 px-4 py-3 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
                    >
                      {isSavingProfile ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      onClick={() => {
                        setIsEditingProfile(false);
                        setEditedFullName(customerProfile.fullName);
                        setProfileError("");
                      }}
                      disabled={isSavingProfile}
                      className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

    </aside>
  );
}

export default ConversationSidebar;