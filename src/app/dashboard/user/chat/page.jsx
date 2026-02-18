"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import gsap from "gsap";
import {useGSAP} from "@gsap/react";
import {Logo} from "@/components/common/Logo";
import dummyData from "@/data/dummyData.json";
import {useChatStore} from "@/store/chatStore";

gsap.registerPlugin(useGSAP);

// Icons
const BackIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M15 19l-7-7 7-7'
        />
    </svg>
);

const SendIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M12 19l9 2-9-18-9 18 9-2zm0 0v-8'
        />
    </svg>
);

const SearchIcon = () => (
    <svg
        className='w-5 h-5'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
        />
    </svg>
);

const MenuIcon = () => (
    <svg
        className='w-6 h-6'
        fill='none'
        stroke='currentColor'
        viewBox='0 0 24 24'
    >
        <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M4 6h16M4 12h16M4 18h16'
        />
    </svg>
);

// Message Bubble Component
const MessageBubble = ({message, isOwn, senderName}) => {
    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString("bn-BD", {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-3`}>
            <div className={`max-w-[75%] ${isOwn ? "order-2" : "order-1"}`}>
                {!isOwn && (
                    <p className='text-xs text-text-secondary mb-1 px-1'>
                        {senderName}
                    </p>
                )}
                <div
                    className={`px-4 py-2.5 rounded-2xl ${
                        isOwn
                            ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-br-md"
                            : "bg-surface-alt text-text rounded-bl-md"
                    }`}
                >
                    {message.type === "loan-offer" && message.loanDetails ? (
                        <div className='space-y-2'>
                            <p className='font-medium'>{message.content}</p>
                            <div className='bg-white/10 rounded-xl p-3 mt-2'>
                                <div className='grid grid-cols-2 gap-2 text-sm'>
                                    <div>
                                        <p className='opacity-70'>Amount</p>
                                        <p className='font-bold'>
                                            ৳
                                            {message.loanDetails.amount?.toLocaleString()}
                                        </p>
                                    </div>
                                    <div>
                                        <p className='opacity-70'>Interest</p>
                                        <p className='font-bold'>
                                            {message.loanDetails.interestRate}%
                                        </p>
                                    </div>
                                    <div>
                                        <p className='opacity-70'>Tenure</p>
                                        <p className='font-bold'>
                                            {message.loanDetails.tenure} months
                                        </p>
                                    </div>
                                    <div>
                                        <p className='opacity-70'>EMI</p>
                                        <p className='font-bold'>
                                            ৳
                                            {message.loanDetails.monthlyEMI?.toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                <button className='w-full mt-3 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors'>
                                    View Offer Details
                                </button>
                            </div>
                        </div>
                    ) : (
                        <p>{message.content}</p>
                    )}
                </div>
                <p
                    className={`text-xs text-text-secondary mt-1 ${isOwn ? "text-right" : "text-left"} px-1`}
                >
                    {formatTime(message.timestamp)}
                    {isOwn && message.read && <span className='ml-1'>✓✓</span>}
                </p>
            </div>
        </div>
    );
};

// Conversation List Item
const ConversationItem = ({conversation, currentUserId, onClick, isActive}) => {
    const otherParticipantId = conversation.participants.find(
        (p) => p !== currentUserId,
    );
    const otherParticipant =
        conversation.participantDetails[otherParticipantId];

    const getTypeIcon = () => {
        switch (otherParticipant?.type) {
            case "shop":
                return "🏪";
            case "bank":
                return "🏦";
            case "user":
                return "👤";
            default:
                return "💬";
        }
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return "";
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        if (diff < 86400000) {
            return date.toLocaleTimeString("bn-BD", {
                hour: "2-digit",
                minute: "2-digit",
            });
        } else if (diff < 604800000) {
            return date.toLocaleDateString("bn-BD", {weekday: "short"});
        }
        return date.toLocaleDateString("bn-BD", {
            day: "numeric",
            month: "short",
        });
    };

    return (
        <button
            onClick={onClick}
            className={`w-full p-3 flex items-center gap-3 rounded-xl transition-all ${
                isActive
                    ? "bg-purple-500/20 border border-purple-500/30"
                    : "hover:bg-surface-alt"
            }`}
        >
            <div className='w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xl flex-shrink-0'>
                {getTypeIcon()}
            </div>
            <div className='flex-1 text-left min-w-0'>
                <div className='flex items-center justify-between'>
                    <p className='font-medium truncate'>
                        {otherParticipant?.name || "Unknown"}
                    </p>
                    <span className='text-xs text-text-secondary flex-shrink-0 ml-2'>
                        {formatTime(conversation.lastMessageTime)}
                    </span>
                </div>
                <p className='text-sm text-text-secondary truncate'>
                    {conversation.lastMessage || "No messages yet"}
                </p>
            </div>
            {conversation.unreadCount > 0 && (
                <span className='w-5 h-5 bg-purple-500 rounded-full text-xs flex items-center justify-center text-white flex-shrink-0'>
                    {conversation.unreadCount}
                </span>
            )}
        </button>
    );
};

// Fallback component for suspense
function ChatPageFallback() {
    return (
        <div className='h-screen bg-bg flex items-center justify-center'>
            <div className='text-center'>
                <div className='w-16 h-16 rounded-full bg-surface-alt flex items-center justify-center mx-auto mb-4 text-3xl'>
                    💬
                </div>
                <p className='text-text-secondary'>Loading chat...</p>
            </div>
        </div>
    );
}

function UserChatContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const shopId = searchParams.get("shop");
    const bankId = searchParams.get("bank");

    const containerRef = useRef(null);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    const [message, setMessage] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [showSidebar, setShowSidebar] = useState(true);

    const {
        conversations,
        activeConversation,
        setActiveConversation,
        sendMessage,
        getConversationsFor,
        startConversationWithShop,
        markAsRead,
        initDemoData,
    } = useChatStore();

    // Get current user
    const user = dummyData.users[0];
    const userConversations = getConversationsFor(user.id);

    // Initialize demo data
    useEffect(() => {
        if (conversations.length === 0) {
            initDemoData();
        }
    }, [conversations.length, initDemoData]);

    // Handle opening specific shop/bank conversation from URL params
    useEffect(() => {
        if (shopId) {
            const shop = dummyData.shops.find((s) => s.id === shopId);
            if (shop) {
                const conv = startConversationWithShop(
                    user.id,
                    shopId,
                    shop.shopName,
                    shop.avatar,
                );
                setActiveConversation(conv);
                // Use setTimeout to avoid setState in effect warning
                setTimeout(() => setShowSidebar(false), 0);
            }
        } else if (bankId) {
            const conv = userConversations.find((c) =>
                c.participants.includes(bankId),
            );
            if (conv) {
                setActiveConversation(conv);
                markAsRead(conv.id);
                setTimeout(() => setShowSidebar(false), 0);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [shopId, bankId]);

    // Scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({behavior: "smooth"});
    }, [activeConversation?.messages]);

    // Focus input when conversation opens
    useEffect(() => {
        if (activeConversation && inputRef.current) {
            inputRef.current.focus();
        }
    }, [activeConversation]);

    // Animation
    useGSAP(
        () => {
            gsap.fromTo(
                ".chat-element",
                {opacity: 0, y: 10},
                {opacity: 1, y: 0, duration: 0.3, stagger: 0.05},
            );
        },
        {scope: containerRef},
    );

    // Handle send message
    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!message.trim() || !activeConversation) return;

        sendMessage(activeConversation.id, user.id, message.trim(), "text");
        setMessage("");
    };

    // Handle conversation click
    const handleConversationClick = (conversation) => {
        setActiveConversation(conversation);
        markAsRead(conversation.id);
        setShowSidebar(false);
    };

    // Filter conversations by search
    const filteredConversations = userConversations.filter((conv) => {
        if (!searchQuery) return true;
        const otherParticipantId = conv.participants.find((p) => p !== user.id);
        const otherParticipant = conv.participantDetails[otherParticipantId];
        return otherParticipant?.name
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase());
    });

    const otherParticipantId = activeConversation?.participants.find(
        (p) => p !== user.id,
    );
    const otherParticipant =
        activeConversation?.participantDetails[otherParticipantId];

    return (
        <div ref={containerRef} className='h-screen bg-bg flex overflow-hidden'>
            {/* Sidebar - Conversation List */}
            <aside
                className={`${showSidebar ? "flex" : "hidden"} lg:flex flex-col w-full lg:w-80 xl:w-96 bg-surface border-r border-border h-full`}
            >
                {/* Sidebar Header */}
                <div className='p-4 border-b border-border'>
                    <div className='flex items-center justify-between mb-4'>
                        <div className='flex items-center gap-3'>
                            <Link
                                href='/dashboard/user'
                                className='p-2 hover:bg-surface-alt rounded-full transition-colors'
                            >
                                <BackIcon />
                            </Link>
                            <h1 className='text-xl font-bold'>Messages</h1>
                        </div>
                        <div className='w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold'>
                            {user.firstName[0]}
                        </div>
                    </div>

                    {/* Search */}
                    <div className='relative'>
                        <input
                            type='text'
                            placeholder='Search conversations...'
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className='w-full pl-10 pr-4 py-2.5 bg-surface-alt border border-border rounded-xl focus:outline-none focus:border-purple-500 transition-colors'
                        />
                        <div className='absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary'>
                            <SearchIcon />
                        </div>
                    </div>
                </div>

                {/* Conversation List */}
                <div className='flex-1 overflow-y-auto p-2 space-y-1'>
                    {filteredConversations.length > 0 ? (
                        filteredConversations.map((conv) => (
                            <ConversationItem
                                key={conv.id}
                                conversation={conv}
                                currentUserId={user.id}
                                onClick={() => handleConversationClick(conv)}
                                isActive={activeConversation?.id === conv.id}
                            />
                        ))
                    ) : (
                        <div className='flex flex-col items-center justify-center h-full text-center p-6'>
                            <div className='w-16 h-16 rounded-full bg-surface-alt flex items-center justify-center mb-4 text-3xl'>
                                💬
                            </div>
                            <h4 className='font-semibold mb-2'>
                                No conversations yet
                            </h4>
                            <p className='text-sm text-text-secondary'>
                                Start chatting with shops from their profile
                                page.
                            </p>
                        </div>
                    )}
                </div>
            </aside>

            {/* Main Chat Area */}
            <main
                className={`${!showSidebar ? "flex" : "hidden"} lg:flex flex-1 flex-col h-full`}
            >
                {activeConversation ? (
                    <>
                        {/* Chat Header */}
                        <div className='flex items-center gap-3 p-4 border-b border-border bg-surface'>
                            <button
                                onClick={() => {
                                    setShowSidebar(true);
                                    setActiveConversation(null);
                                }}
                                className='lg:hidden p-2 hover:bg-surface-alt rounded-full transition-colors'
                            >
                                <BackIcon />
                            </button>
                            <div className='w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xl'>
                                {otherParticipant?.type === "shop"
                                    ? "🏪"
                                    : otherParticipant?.type === "bank"
                                      ? "🏦"
                                      : "👤"}
                            </div>
                            <div className='flex-1'>
                                <p className='font-semibold'>
                                    {otherParticipant?.name}
                                </p>
                                <p className='text-xs text-text-secondary capitalize'>
                                    {otherParticipant?.type}
                                </p>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className='flex-1 overflow-y-auto p-4 bg-bg'>
                            {activeConversation.messages.length > 0 ? (
                                activeConversation.messages.map((msg) => (
                                    <MessageBubble
                                        key={msg.id}
                                        message={msg}
                                        isOwn={msg.senderId === user.id}
                                        senderName={
                                            activeConversation
                                                .participantDetails[
                                                msg.senderId
                                            ]?.name
                                        }
                                    />
                                ))
                            ) : (
                                <div className='h-full flex items-center justify-center'>
                                    <div className='text-center'>
                                        <p className='text-4xl mb-3'>👋</p>
                                        <p className='text-text-secondary'>
                                            Say hello to start the conversation!
                                        </p>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Message Input */}
                        <form
                            onSubmit={handleSendMessage}
                            className='p-4 border-t border-border bg-surface'
                        >
                            <div className='flex items-center gap-3'>
                                <input
                                    ref={inputRef}
                                    type='text'
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder='Type a message...'
                                    className='flex-1 px-4 py-3 bg-surface-alt border border-border rounded-full focus:outline-none focus:border-purple-500 transition-colors'
                                />
                                <button
                                    type='submit'
                                    disabled={!message.trim()}
                                    className='p-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity'
                                >
                                    <SendIcon />
                                </button>
                            </div>
                        </form>
                    </>
                ) : (
                    // No conversation selected (desktop view)
                    <div className='hidden lg:flex flex-1 items-center justify-center bg-bg'>
                        <div className='text-center'>
                            <div className='w-24 h-24 rounded-full bg-surface-alt flex items-center justify-center mx-auto mb-4 text-5xl'>
                                💬
                            </div>
                            <h3 className='text-xl font-semibold mb-2'>
                                Your Messages
                            </h3>
                            <p className='text-text-secondary max-w-sm'>
                                Select a conversation from the sidebar or start
                                a new chat with a shop.
                            </p>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
export default function UserChatPage() {
    return (
        <Suspense fallback={<ChatPageFallback />}>
            <UserChatContent />
        </Suspense>
    );
}
