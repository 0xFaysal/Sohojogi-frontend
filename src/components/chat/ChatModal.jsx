"use client";

import { useState, useRef, useEffect } from "react";
import { useChatStore } from "@/store/chatStore";

// Icons
const CloseIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const SendIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
    </svg>
);

const BackIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
);

const ChatIcon = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
);

// Message Bubble Component
const MessageBubble = ({ message, isOwn, senderName }) => {
    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-3`}>
            <div className={`max-w-[80%] ${isOwn ? 'order-2' : 'order-1'}`}>
                {!isOwn && (
                    <p className="text-xs text-text-secondary mb-1 px-1">{senderName}</p>
                )}
                <div
                    className={`px-4 py-2 rounded-2xl ${
                        isOwn
                            ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-br-md'
                            : 'bg-surface-alt text-text rounded-bl-md'
                    }`}
                >
                    {message.type === 'loan-offer' && message.loanDetails ? (
                        <div className="space-y-2">
                            <p className="font-medium">{message.content}</p>
                            <div className="bg-white/10 rounded-xl p-3 mt-2">
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div>
                                        <p className="opacity-70">Amount</p>
                                        <p className="font-bold">৳{message.loanDetails.amount?.toLocaleString()}</p>
                                    </div>
                                    <div>
                                        <p className="opacity-70">Interest</p>
                                        <p className="font-bold">{message.loanDetails.interestRate}%</p>
                                    </div>
                                    <div>
                                        <p className="opacity-70">Tenure</p>
                                        <p className="font-bold">{message.loanDetails.tenure} months</p>
                                    </div>
                                    <div>
                                        <p className="opacity-70">EMI</p>
                                        <p className="font-bold">৳{message.loanDetails.monthlyEMI?.toLocaleString()}</p>
                                    </div>
                                </div>
                                <button className="w-full mt-3 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors">
                                    View Offer Details
                                </button>
                            </div>
                        </div>
                    ) : (
                        <p>{message.content}</p>
                    )}
                </div>
                <p className={`text-xs text-text-secondary mt-1 ${isOwn ? 'text-right' : 'text-left'} px-1`}>
                    {formatTime(message.timestamp)}
                    {isOwn && message.read && <span className="ml-1">✓✓</span>}
                </p>
            </div>
        </div>
    );
};

// Conversation List Item
const ConversationItem = ({ conversation, currentUserId, onClick, isActive }) => {
    const otherParticipantId = conversation.participants.find(p => p !== currentUserId);
    const otherParticipant = conversation.participantDetails[otherParticipantId];
    
    const getTypeIcon = () => {
        switch (otherParticipant?.type) {
            case 'shop': return '🏪';
            case 'bank': return '🏦';
            case 'user': return '👤';
            default: return '💬';
        }
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 86400000) { // Less than 24 hours
            return date.toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' });
        } else if (diff < 604800000) { // Less than 7 days
            return date.toLocaleDateString('bn-BD', { weekday: 'short' });
        }
        return date.toLocaleDateString('bn-BD', { day: 'numeric', month: 'short' });
    };

    return (
        <button
            onClick={onClick}
            className={`w-full p-3 flex items-center gap-3 rounded-xl transition-all ${
                isActive 
                    ? 'bg-purple-500/20 border border-purple-500/30' 
                    : 'hover:bg-surface-alt'
            }`}
        >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xl">
                {getTypeIcon()}
            </div>
            <div className="flex-1 text-left min-w-0">
                <div className="flex items-center justify-between">
                    <p className="font-medium truncate">{otherParticipant?.name || 'Unknown'}</p>
                    <span className="text-xs text-text-secondary">
                        {formatTime(conversation.lastMessageTime)}
                    </span>
                </div>
                <p className="text-sm text-text-secondary truncate">
                    {conversation.lastMessage || 'No messages yet'}
                </p>
            </div>
            {conversation.unreadCount > 0 && (
                <span className="w-5 h-5 bg-purple-500 rounded-full text-xs flex items-center justify-center text-white">
                    {conversation.unreadCount}
                </span>
            )}
        </button>
    );
};

// Main Chat Modal Component
export default function ChatModal({ currentUserId = 'user_001', currentUserType = 'user' }) {
    const { 
        isChatOpen, 
        closeChat, 
        activeConversation, 
        setActiveConversation,
        conversations,
        sendMessage,
        getConversationsFor,
        initDemoData,
    } = useChatStore();
    
    const [message, setMessage] = useState('');
    const [showConversationList, setShowConversationList] = useState(true);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    // Initialize demo data on first load
    useEffect(() => {
        if (conversations.length === 0) {
            initDemoData();
        }
    }, [conversations.length, initDemoData]);

    // Filter conversations for current user
    const userConversations = getConversationsFor(currentUserId);

    // Scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [activeConversation?.messages]);

    // Focus input when conversation opens
    useEffect(() => {
        if (activeConversation && inputRef.current) {
            inputRef.current.focus();
        }
    }, [activeConversation]);

    // Handle send message
    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!message.trim() || !activeConversation) return;
        
        sendMessage(activeConversation.id, currentUserId, message.trim(), 'text');
        setMessage('');
    };

    // Handle conversation click
    const handleConversationClick = (conversation) => {
        setActiveConversation(conversation);
        setShowConversationList(false);
    };

    // Handle back button
    const handleBack = () => {
        setShowConversationList(true);
        setActiveConversation(null);
    };

    if (!isChatOpen) return null;

    const otherParticipantId = activeConversation?.participants.find(p => p !== currentUserId);
    const otherParticipant = activeConversation?.participantDetails[otherParticipantId];

    return (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center">
            {/* Backdrop */}
            <div 
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={closeChat}
            />
            
            {/* Chat Window */}
            <div className="relative w-full sm:w-[420px] h-[85vh] sm:h-[600px] bg-surface rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-border animate-slide-up">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-border bg-surface">
                    {activeConversation && !showConversationList ? (
                        <>
                            <button 
                                onClick={handleBack}
                                className="p-2 hover:bg-surface-alt rounded-full transition-colors"
                            >
                                <BackIcon />
                            </button>
                            <div className="flex-1 ml-2">
                                <p className="font-semibold">{otherParticipant?.name}</p>
                                <p className="text-xs text-text-secondary capitalize">{otherParticipant?.type}</p>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="flex items-center gap-2">
                                <ChatIcon />
                                <h3 className="font-semibold">Messages</h3>
                            </div>
                        </>
                    )}
                    <button 
                        onClick={closeChat}
                        className="p-2 hover:bg-surface-alt rounded-full transition-colors"
                    >
                        <CloseIcon />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-hidden">
                    {showConversationList || !activeConversation ? (
                        // Conversation List
                        <div className="h-full overflow-y-auto p-3 space-y-2">
                            {userConversations.length > 0 ? (
                                userConversations.map((conv) => (
                                    <ConversationItem
                                        key={conv.id}
                                        conversation={conv}
                                        currentUserId={currentUserId}
                                        onClick={() => handleConversationClick(conv)}
                                        isActive={activeConversation?.id === conv.id}
                                    />
                                ))
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center p-6">
                                    <div className="w-20 h-20 rounded-full bg-surface-alt flex items-center justify-center mb-4">
                                        <ChatIcon />
                                    </div>
                                    <h4 className="font-semibold mb-2">No conversations yet</h4>
                                    <p className="text-sm text-text-secondary">
                                        Start chatting with shops from their profile page or wait for loan offers from banks.
                                    </p>
                                </div>
                            )}
                        </div>
                    ) : (
                        // Chat Messages
                        <div className="h-full flex flex-col">
                            <div className="flex-1 overflow-y-auto p-4">
                                {activeConversation.messages.length > 0 ? (
                                    activeConversation.messages.map((msg) => (
                                        <MessageBubble
                                            key={msg.id}
                                            message={msg}
                                            isOwn={msg.senderId === currentUserId}
                                            senderName={activeConversation.participantDetails[msg.senderId]?.name}
                                        />
                                    ))
                                ) : (
                                    <div className="h-full flex items-center justify-center">
                                        <p className="text-text-secondary text-sm">
                                            Send a message to start the conversation
                                        </p>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>
                            
                            {/* Message Input */}
                            <form onSubmit={handleSendMessage} className="p-3 border-t border-border">
                                <div className="flex items-center gap-2">
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder="Type a message..."
                                        className="flex-1 px-4 py-3 bg-surface-alt border border-border rounded-full focus:outline-none focus:border-purple-500 transition-colors"
                                    />
                                    <button
                                        type="submit"
                                        disabled={!message.trim()}
                                        className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
                                    >
                                        <SendIcon />
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
                @keyframes slide-up {
                    from {
                        opacity: 0;
                        transform: translateY(100px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                .animate-slide-up {
                    animation: slide-up 0.3s ease-out;
                }
            `}</style>
        </div>
    );
}
