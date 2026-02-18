"use client";

import { useState, useRef, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/authStore";
import { useChatStore } from "@/store/chatStore";
import socketClient from "@/services/socket";

// ──────── Theme configs per role ────────
const THEMES = {
    user: {
        gradient: "from-purple-500 to-pink-500",
        accent: "purple",
        bg: "bg-purple-500/20",
        border: "border-purple-500/30",
        text: "text-purple-400",
        btn: "bg-gradient-to-r from-purple-500 to-pink-500",
        icon: "👤",
        backLink: "/dashboard/user",
    },
    shop: {
        gradient: "from-blue-500 to-cyan-500",
        accent: "blue",
        bg: "bg-blue-500/20",
        border: "border-blue-500/30",
        text: "text-blue-400",
        btn: "bg-gradient-to-r from-blue-500 to-cyan-500",
        icon: "🏪",
        backLink: "/dashboard/shop",
    },
    bank: {
        gradient: "from-green-500 to-emerald-500",
        accent: "green",
        bg: "bg-green-500/20",
        border: "border-green-500/30",
        text: "text-green-400",
        btn: "bg-gradient-to-r from-green-500 to-emerald-500",
        icon: "🏦",
        backLink: "/dashboard/bank",
    },
    admin: {
        gradient: "from-red-500 to-orange-500",
        accent: "red",
        bg: "bg-red-500/20",
        border: "border-red-500/30",
        text: "text-red-400",
        btn: "bg-gradient-to-r from-red-500 to-orange-500",
        icon: "🛡️",
        backLink: "/dashboard/admin",
    },
};

const ENTITY_ICONS = {
    USER: "👤",
    SHOP: "🏪",
    BANK: "🏦",
    ADMIN: "🛡️",
};

// ──────── SVG Icons ────────
const BackIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
);

const SendIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
    </svg>
);

const SearchIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

// ──────── Message Bubble ────────
function MessageBubble({ message, isOwn, theme }) {
    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-3`}>
            <div className={`max-w-[75%] ${isOwn ? "order-2" : "order-1"}`}>
                <div
                    className={`px-4 py-2.5 rounded-2xl ${
                        isOwn
                            ? `${theme.btn} text-white rounded-br-md`
                            : "bg-surface-alt text-text rounded-bl-md"
                    }`}
                >
                    {message.attachments && message.message_type === "IMAGE" ? (
                        <div>
                            <img
                                src={message.attachments[0]?.url}
                                alt="attachment"
                                className="max-w-full rounded-lg mb-1"
                            />
                            {message.message_content && (
                                <p className="text-sm mt-1">{message.message_content}</p>
                            )}
                        </div>
                    ) : message.attachments && message.message_type === "FILE" ? (
                        <div className="flex items-center gap-2">
                            <span className="text-2xl">📎</span>
                            <div>
                                <p className="font-medium text-sm">
                                    {message.attachments[0]?.name || "File"}
                                </p>
                                <p className="text-xs opacity-70">
                                    {message.message_content}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <p className="whitespace-pre-wrap break-words">
                            {message.message_content}
                        </p>
                    )}
                </div>
                <p
                    className={`text-xs text-text-secondary mt-1 ${
                        isOwn ? "text-right" : "text-left"
                    } px-1`}
                >
                    {formatTime(message.created_at)}
                    {isOwn && message.is_read && (
                        <span className="ml-1 text-blue-400">✓✓</span>
                    )}
                    {isOwn && !message.is_read && (
                        <span className="ml-1">✓</span>
                    )}
                </p>
            </div>
        </div>
    );
}

// ──────── Conversation List Item ────────
function ConversationItem({ conversation, onClick, isActive, theme }) {
    const formatTime = (timestamp) => {
        if (!timestamp) return "";
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        if (diff < 86400000) {
            return date.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
            });
        } else if (diff < 604800000) {
            return date.toLocaleDateString("en-US", { weekday: "short" });
        }
        return date.toLocaleDateString("en-US", {
            day: "numeric",
            month: "short",
        });
    };

    const icon = ENTITY_ICONS[conversation.participant?.type] || "💬";

    return (
        <button
            onClick={onClick}
            className={`w-full p-3 flex items-center gap-3 rounded-xl transition-all ${
                isActive
                    ? `${theme.bg} border ${theme.border}`
                    : "hover:bg-surface-alt"
            }`}
        >
            <div
                className={`w-12 h-12 rounded-full bg-gradient-to-br ${theme.gradient} flex items-center justify-center text-xl flex-shrink-0 relative`}
            >
                {conversation.participant?.avatar ? (
                    <img
                        src={conversation.participant.avatar}
                        alt=""
                        className="w-full h-full rounded-full object-cover"
                    />
                ) : (
                    icon
                )}
                {conversation.participant?.is_online && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-surface rounded-full" />
                )}
            </div>
            <div className="flex-1 text-left min-w-0">
                <div className="flex items-center justify-between">
                    <p className="font-medium truncate">
                        {conversation.participant?.name || "Unknown"}
                    </p>
                    <span className="text-xs text-text-secondary flex-shrink-0 ml-2">
                        {formatTime(conversation.last_message_at)}
                    </span>
                </div>
                <div className="flex items-center gap-1">
                    <span className="text-xs text-text-secondary/60 capitalize">
                        {conversation.participant?.type?.toLowerCase()}
                    </span>
                    <span className="text-text-secondary/40">·</span>
                    <p className="text-sm text-text-secondary truncate flex-1">
                        {conversation.last_message || "No messages yet"}
                    </p>
                </div>
            </div>
            {(conversation.unread_count || 0) > 0 && (
                <span
                    className={`w-5 h-5 ${theme.btn} rounded-full text-xs flex items-center justify-center text-white flex-shrink-0`}
                >
                    {conversation.unread_count}
                </span>
            )}
        </button>
    );
}

// ──────── Typing Indicator ────────
function TypingIndicator() {
    return (
        <div className="flex justify-start mb-3">
            <div className="bg-surface-alt rounded-2xl rounded-bl-md px-4 py-3">
                <div className="flex gap-1">
                    <span className="w-2 h-2 bg-text-secondary/50 rounded-full animate-bounce [animation-delay:0ms]" />
                    <span className="w-2 h-2 bg-text-secondary/50 rounded-full animate-bounce [animation-delay:150ms]" />
                    <span className="w-2 h-2 bg-text-secondary/50 rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
            </div>
        </div>
    );
}

// ──────── Main Chat Page Component ────────
function ChatPageContent({ role }) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const theme = THEMES[role] || THEMES.user;
    const user = useAuthStore((s) => s.user);

    const {
        conversations,
        activeConversation,
        messages,
        totalUnread,
        loading,
        messagesLoading,
        typingUsers,
        error,
        fetchConversations,
        startConversation,
        setActiveConversation,
        sendMessage,
        sendTyping,
        loadMoreMessages,
        initSocketListeners,
        cleanupSocketListeners,
        msgPagination,
    } = useChatStore();

    const messagesEndRef = useRef(null);
    const messagesContainerRef = useRef(null);
    const inputRef = useRef(null);
    const typingTimeoutRef = useRef(null);

    const [messageText, setMessageText] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [showSidebar, setShowSidebar] = useState(true);
    const [filterType, setFilterType] = useState("");
    const [initialized, setInitialized] = useState(false);

    // ──── Initialize ────
    useEffect(() => {
        if (!user || initialized) return;

        // Connect socket
        const getCookie = (name) => {
            if (typeof document === "undefined") return null;
            const match = document.cookie.match(
                new RegExp("(?:^|; )" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "=([^;]*)"),
            );
            return match ? decodeURIComponent(match[1]) : null;
        };

        const token = getCookie("auth_token");
        if (token) {
            socketClient.connect(token, role.toUpperCase());
        }

        // Init socket event listeners
        initSocketListeners();

        // Fetch conversations
        fetchConversations();

        setInitialized(true);

        return () => {
            cleanupSocketListeners();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    // ──── Handle URL params (e.g. ?target_type=SHOP&target_id=xxx) ────
    useEffect(() => {
        const targetType = searchParams.get("target_type");
        const targetId = searchParams.get("target_id");

        if (targetType && targetId) {
            startConversation(targetType.toUpperCase(), targetId).then(
                (conv) => {
                    if (conv) setShowSidebar(false);
                },
            );
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams]);

    // ──── Scroll to bottom on new messages ────
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    // ──── Focus input ────
    useEffect(() => {
        if (activeConversation && inputRef.current) {
            inputRef.current.focus();
        }
    }, [activeConversation]);

    // ──── Filter conversations ────
    const filteredConversations = conversations.filter((conv) => {
        if (filterType && conv.participant?.type !== filterType) return false;
        if (searchQuery) {
            return conv.participant?.name
                ?.toLowerCase()
                .includes(searchQuery.toLowerCase());
        }
        return true;
    });

    // ──── Handlers ────
    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!messageText.trim() || !activeConversation) return;

        const text = messageText.trim();
        setMessageText("");
        await sendMessage(activeConversation.id, text);

        // Clear typing indicator
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
            sendTyping(activeConversation.id, false);
        }
    };

    const handleTyping = useCallback(
        (e) => {
            setMessageText(e.target.value);
            if (!activeConversation) return;

            // Send typing start
            sendTyping(activeConversation.id, true);

            // Clear previous timeout
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }

            // Send typing stop after 2s of inactivity
            typingTimeoutRef.current = setTimeout(() => {
                sendTyping(activeConversation.id, false);
            }, 2000);
        },
        [activeConversation, sendTyping],
    );

    const handleConversationClick = (conv) => {
        setActiveConversation({
            id: conv.id,
            participant: conv.participant,
        });
        setShowSidebar(false);
    };

    const handleScroll = (e) => {
        // Load more when scrolled to top
        if (e.target.scrollTop === 0 && msgPagination.page < msgPagination.totalPages) {
            loadMoreMessages();
        }
    };

    const handleFilterChange = (type) => {
        setFilterType(type === filterType ? "" : type);
        fetchConversations({ filterType: type === filterType ? "" : type });
    };

    const isTyping = activeConversation && typingUsers[activeConversation.id];

    const currentUserId = user?.id;
    const currentUserType = role.toUpperCase();

    return (
        <div className="h-screen bg-bg flex overflow-hidden">
            {/* ═══ Sidebar ═══ */}
            <aside
                className={`${showSidebar ? "flex" : "hidden"} lg:flex flex-col w-full lg:w-80 xl:w-96 bg-surface border-r border-border h-full`}
            >
                {/* Header */}
                <div className="p-4 border-b border-border">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <Link
                                href={theme.backLink}
                                className="p-2 hover:bg-surface-alt rounded-full transition-colors"
                            >
                                <BackIcon />
                            </Link>
                            <h1 className="text-xl font-bold">Messages</h1>
                            {totalUnread > 0 && (
                                <span
                                    className={`${theme.btn} text-white text-xs px-2 py-0.5 rounded-full`}
                                >
                                    {totalUnread}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Search */}
                    <div className="relative mb-3">
                        <input
                            type="text"
                            placeholder="Search conversations..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className={`w-full pl-10 pr-4 py-2.5 bg-surface-alt border border-border rounded-xl focus:outline-none focus:${theme.border} transition-colors`}
                        />
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
                            <SearchIcon />
                        </div>
                    </div>

                    {/* Filter tabs */}
                    <div className="flex gap-1.5 overflow-x-auto pb-1">
                        {["USER", "SHOP", "BANK", "ADMIN"]
                            .filter((t) => t !== currentUserType)
                            .map((type) => (
                                <button
                                    key={type}
                                    onClick={() => handleFilterChange(type)}
                                    className={`px-3 py-1.5 text-xs rounded-full whitespace-nowrap transition-colors ${
                                        filterType === type
                                            ? `${theme.btn} text-white`
                                            : "bg-surface-alt text-text-secondary hover:bg-surface-alt/80"
                                    }`}
                                >
                                    {ENTITY_ICONS[type]} {type.charAt(0) + type.slice(1).toLowerCase()}s
                                </button>
                            ))}
                    </div>
                </div>

                {/* Conversation List */}
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {loading ? (
                        <div className="flex items-center justify-center h-32">
                            <div className="w-8 h-8 border-2 border-text-secondary/30 border-t-text rounded-full animate-spin" />
                        </div>
                    ) : filteredConversations.length > 0 ? (
                        filteredConversations.map((conv) => (
                            <ConversationItem
                                key={conv.id}
                                conversation={conv}
                                onClick={() => handleConversationClick(conv)}
                                isActive={activeConversation?.id === conv.id}
                                theme={theme}
                            />
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center p-6">
                            <div className="w-16 h-16 rounded-full bg-surface-alt flex items-center justify-center mb-4 text-3xl">
                                💬
                            </div>
                            <h4 className="font-semibold mb-2">
                                No conversations yet
                            </h4>
                            <p className="text-sm text-text-secondary">
                                {role === "user"
                                    ? "Start chatting with shops from their profile page."
                                    : role === "shop"
                                      ? "Start chatting with your customers."
                                      : role === "bank"
                                        ? "Start chatting with users or shops."
                                        : "Start chatting with users, shops, or banks."}
                            </p>
                        </div>
                    )}
                </div>
            </aside>

            {/* ═══ Chat Area ═══ */}
            <main
                className={`${!showSidebar ? "flex" : "hidden"} lg:flex flex-1 flex-col h-full`}
            >
                {activeConversation ? (
                    <>
                        {/* Chat Header */}
                        <div className="flex items-center gap-3 p-4 border-b border-border bg-surface">
                            <button
                                onClick={() => {
                                    setShowSidebar(true);
                                    setActiveConversation(null);
                                }}
                                className="lg:hidden p-2 hover:bg-surface-alt rounded-full transition-colors"
                            >
                                <BackIcon />
                            </button>
                            <div
                                className={`w-10 h-10 rounded-full bg-gradient-to-br ${theme.gradient} flex items-center justify-center text-xl relative`}
                            >
                                {activeConversation.participant?.avatar ? (
                                    <img
                                        src={activeConversation.participant.avatar}
                                        alt=""
                                        className="w-full h-full rounded-full object-cover"
                                    />
                                ) : (
                                    ENTITY_ICONS[
                                        activeConversation.participant?.type
                                    ] || "💬"
                                )}
                                {activeConversation.participant?.is_online && (
                                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-surface rounded-full" />
                                )}
                            </div>
                            <div className="flex-1">
                                <p className="font-semibold">
                                    {activeConversation.participant?.name}
                                </p>
                                <p className="text-xs text-text-secondary capitalize">
                                    {activeConversation.participant?.type?.toLowerCase()}
                                    {activeConversation.participant?.is_online && (
                                        <span className="text-green-400 ml-1">• Online</span>
                                    )}
                                </p>
                            </div>
                        </div>

                        {/* Messages */}
                        <div
                            ref={messagesContainerRef}
                            onScroll={handleScroll}
                            className="flex-1 overflow-y-auto p-4 bg-bg"
                        >
                            {/* Load more indicator */}
                            {msgPagination.page < msgPagination.totalPages && (
                                <div className="text-center mb-4">
                                    <button
                                        onClick={loadMoreMessages}
                                        className="text-xs text-text-secondary hover:text-text transition-colors"
                                    >
                                        Load older messages...
                                    </button>
                                </div>
                            )}

                            {messagesLoading && messages.length === 0 ? (
                                <div className="flex items-center justify-center h-full">
                                    <div className="w-8 h-8 border-2 border-text-secondary/30 border-t-text rounded-full animate-spin" />
                                </div>
                            ) : messages.length > 0 ? (
                                messages.map((msg) => (
                                    <MessageBubble
                                        key={msg.id}
                                        message={msg}
                                        isOwn={
                                            msg.sender_type === currentUserType &&
                                            msg.sender_id === currentUserId
                                        }
                                        theme={theme}
                                    />
                                ))
                            ) : (
                                <div className="h-full flex items-center justify-center">
                                    <div className="text-center">
                                        <p className="text-4xl mb-3">👋</p>
                                        <p className="text-text-secondary">
                                            Say hello to start the conversation!
                                        </p>
                                    </div>
                                </div>
                            )}

                            {isTyping && <TypingIndicator />}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <form
                            onSubmit={handleSendMessage}
                            className="p-4 border-t border-border bg-surface"
                        >
                            <div className="flex items-center gap-3">
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={messageText}
                                    onChange={handleTyping}
                                    placeholder="Type a message..."
                                    className={`flex-1 px-4 py-3 bg-surface-alt border border-border rounded-full focus:outline-none focus:${theme.border} transition-colors`}
                                />
                                <button
                                    type="submit"
                                    disabled={!messageText.trim()}
                                    className={`p-3 ${theme.btn} text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity`}
                                >
                                    <SendIcon />
                                </button>
                            </div>
                        </form>

                        {/* Error toast */}
                        {error && (
                            <div className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-red-500/90 text-white px-4 py-2 rounded-lg text-sm shadow-lg">
                                {error}
                            </div>
                        )}
                    </>
                ) : (
                    <div className="hidden lg:flex flex-1 items-center justify-center bg-bg">
                        <div className="text-center">
                            <div
                                className={`w-24 h-24 rounded-full bg-gradient-to-br ${theme.gradient} flex items-center justify-center mx-auto mb-4 text-5xl opacity-20`}
                            >
                                💬
                            </div>
                            <h3 className="text-xl font-semibold mb-2">
                                Your Messages
                            </h3>
                            <p className="text-text-secondary max-w-sm">
                                Select a conversation from the sidebar to start
                                messaging.
                            </p>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

// ──────── Fallback ────────
function ChatFallback() {
    return (
        <div className="h-screen bg-bg flex items-center justify-center">
            <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-surface-alt flex items-center justify-center mx-auto mb-4">
                    <div className="w-8 h-8 border-2 border-text-secondary/30 border-t-text rounded-full animate-spin" />
                </div>
                <p className="text-text-secondary">Loading chat...</p>
            </div>
        </div>
    );
}

// ──────── Exported Page Component ────────
export default function ChatPage({ role }) {
    return (
        <Suspense fallback={<ChatFallback />}>
            <ChatPageContent role={role} />
        </Suspense>
    );
}
