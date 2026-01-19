"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useChatStore } from "@/store/chatStore";

const ChatIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
);

// Button to initiate chat with a shop (used on shop cards/details) - redirects to messenger page
export function ChatWithShopButton({ 
    shopId, 
    shopName, 
    shopAvatar = null,
    currentUserId = 'user_001',
    variant = 'primary', // 'primary' | 'secondary' | 'icon'
    className = '',
}) {
    const router = useRouter();
    const { startConversationWithShop } = useChatStore();

    const handleClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        // Initialize conversation in store first
        startConversationWithShop(currentUserId, shopId, shopName, shopAvatar);
        // Redirect to dedicated chat page
        router.push(`/dashboard/user/chat?shop=${shopId}`);
    };

    if (variant === 'icon') {
        return (
            <button
                onClick={handleClick}
                className={`p-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 rounded-full transition-colors ${className}`}
                title={`Chat with ${shopName}`}
            >
                <ChatIcon />
            </button>
        );
    }

    if (variant === 'secondary') {
        return (
            <button
                onClick={handleClick}
                className={`flex items-center justify-center gap-2 px-4 py-2 bg-surface-alt border border-border rounded-xl hover:border-purple-500/50 transition-all ${className}`}
            >
                <ChatIcon />
                <span className="text-sm font-medium">Chat</span>
            </button>
        );
    }

    return (
        <button
            onClick={handleClick}
            className={`flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:opacity-90 transition-opacity ${className}`}
        >
            <ChatIcon />
            <span className="text-sm font-medium">Chat with Shop</span>
        </button>
    );
}

// Floating Chat Button for Support Only
export function FloatingChatButton({ 
    currentUserId = 'user_001',
    userType = 'user', // 'user' | 'shop' | 'bank'
}) {
    const [showAdminChat, setShowAdminChat] = useState(false);
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState([
        {
            id: 1,
            senderId: 'admin',
            content: 'Welcome to Sohojogi Support! How can we help you today?',
            timestamp: new Date().toISOString(),
        }
    ]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (!message.trim()) return;
        
        // Add user message
        const newMsg = {
            id: messages.length + 1,
            senderId: currentUserId,
            content: message.trim(),
            timestamp: new Date().toISOString(),
        };
        setMessages(prev => [...prev, newMsg]);
        setMessage('');
        
        // Simulate admin reply after 1 second
        setTimeout(() => {
            const replies = [
                'Thank you for reaching out! Our team will get back to you shortly.',
                'I understand your concern. Let me look into that for you.',
                'Thanks for your patience! We are working on resolving this.',
                'Is there anything else I can help you with today?',
            ];
            const randomReply = replies[Math.floor(Math.random() * replies.length)];
            setMessages(prev => [...prev, {
                id: prev.length + 1,
                senderId: 'admin',
                content: randomReply,
                timestamp: new Date().toISOString(),
            }]);
        }, 1000);
    };

    return (
        <>
            {/* Floating Button */}
            <button
                onClick={() => setShowAdminChat(!showAdminChat)}
                className="fixed bottom-20 lg:bottom-6 right-4 z-50 w-14 h-14 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center"
                title="Contact Support"
            >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
            </button>

            {/* Support Chat Modal */}
            {showAdminChat && (
                <div className="fixed bottom-36 lg:bottom-24 right-4 z-50 w-80 sm:w-96 h-[28rem] bg-surface border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-slide-up">
                    {/* Header */}
                    <div className="p-4 bg-gradient-to-r from-blue-500 to-cyan-500 text-white flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                                🎧
                            </div>
                            <div>
                                <p className="font-semibold">Support</p>
                                <p className="text-xs opacity-80">Usually replies in minutes</p>
                            </div>
                        </div>
                        <button 
                            onClick={() => setShowAdminChat(false)}
                            className="p-1 hover:bg-white/20 rounded-full transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-bg">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.senderId === currentUserId ? 'justify-end' : 'justify-start'}`}>
                                <div
                                    className={`max-w-[80%] px-4 py-2.5 rounded-2xl ${
                                        msg.senderId === currentUserId
                                            ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-br-md'
                                            : 'bg-surface-alt text-text rounded-bl-md'
                                    }`}
                                >
                                    <p className="text-sm">{msg.content}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Input */}
                    <form onSubmit={handleSendMessage} className="p-3 border-t border-border bg-surface">
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Type your message..."
                                className="flex-1 px-4 py-2 bg-surface-alt border border-border rounded-full text-sm focus:outline-none focus:border-blue-500 transition-colors"
                            />
                            <button
                                type="submit"
                                disabled={!message.trim()}
                                className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    );
}

// Message Customer Button (for shops to message their customers) - redirects to chat page
export function MessageCustomerButton({
    shopId,
    shopName,
    customerId,
    customerName,
    variant = 'icon',
    className = '',
}) {
    const router = useRouter();
    const { shopMessageCustomer } = useChatStore();

    const handleClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        // Initialize conversation in store first
        shopMessageCustomer(shopId, shopName, customerId, customerName, '');
        // Redirect to dedicated chat page
        router.push(`/dashboard/shop/chat?customer=${customerId}`);
    };

    if (variant === 'icon') {
        return (
            <button
                onClick={handleClick}
                className={`p-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-full transition-colors ${className}`}
                title={`Message ${customerName}`}
            >
                <ChatIcon />
            </button>
        );
    }

    return (
        <button
            onClick={handleClick}
            className={`flex items-center gap-2 px-3 py-1.5 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg text-sm transition-colors ${className}`}
        >
            <ChatIcon />
            <span>Message</span>
        </button>
    );
}

// Button for Bank to chat with a user - redirects to bank chat page
export function ChatWithUserButton({
    bankId,
    userId,
    userName,
    variant = 'icon',
    className = '',
}) {
    const router = useRouter();

    const handleClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        router.push(`/dashboard/bank/chat?user=${userId}`);
    };

    if (variant === 'icon') {
        return (
            <button
                onClick={handleClick}
                className={`p-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-full transition-colors ${className}`}
                title={`Chat with ${userName}`}
            >
                <ChatIcon />
            </button>
        );
    }

    return (
        <button
            onClick={handleClick}
            className={`flex items-center gap-2 px-3 py-1.5 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg text-sm transition-colors ${className}`}
        >
            <ChatIcon />
            <span>Chat</span>
        </button>
    );
}

// Link to go to messages page
export function MessagesLink({
    href,
    unreadCount = 0,
    className = '',
}) {
    const router = useRouter();

    return (
        <button
            onClick={() => router.push(href)}
            className={`relative p-2 hover:bg-surface-alt rounded-full transition-colors ${className}`}
            title="Messages"
        >
            <ChatIcon />
            {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                </span>
            )}
        </button>
    );
}
