"use client";

import { useRouter } from "next/navigation";
import { useChatStore } from "@/store/chatStore";

const ChatIcon = () => (
    <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
    >
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
        />
    </svg>
);

/**
 * Button to initiate chat with a specific entity.
 * Navigates to the caller's chat page with target_type and target_id params.
 */
export function ChatWithEntityButton({
    targetType,
    targetId,
    targetName = "",
    callerRole = "user", // user | shop | bank | admin
    variant = "primary", // primary | secondary | icon
    className = "",
}) {
    const router = useRouter();

    const handleClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        router.push(
            `/dashboard/${callerRole}/chat?target_type=${targetType}&target_id=${targetId}`,
        );
    };

    if (variant === "icon") {
        const colorMap = {
            user: "bg-purple-500/20 hover:bg-purple-500/30 text-purple-400",
            shop: "bg-blue-500/20 hover:bg-blue-500/30 text-blue-400",
            bank: "bg-green-500/20 hover:bg-green-500/30 text-green-400",
            admin: "bg-red-500/20 hover:bg-red-500/30 text-red-400",
        };
        return (
            <button
                onClick={handleClick}
                className={`p-2 ${colorMap[callerRole] || colorMap.user} rounded-full transition-colors ${className}`}
                title={`Chat with ${targetName}`}
            >
                <ChatIcon />
            </button>
        );
    }

    if (variant === "secondary") {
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

    const gradientMap = {
        user: "from-purple-500 to-pink-500",
        shop: "from-blue-500 to-cyan-500",
        bank: "from-green-500 to-emerald-500",
        admin: "from-red-500 to-orange-500",
    };

    return (
        <button
            onClick={handleClick}
            className={`flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r ${gradientMap[callerRole] || gradientMap.user} text-white rounded-xl hover:opacity-90 transition-opacity ${className}`}
        >
            <ChatIcon />
            <span className="text-sm font-medium">
                Chat with {targetType.charAt(0) + targetType.slice(1).toLowerCase()}
            </span>
        </button>
    );
}

// Convenience wrappers

export function ChatWithShopButton({
    shopId,
    shopName,
    variant = "primary",
    className = "",
}) {
    return (
        <ChatWithEntityButton
            targetType="SHOP"
            targetId={shopId}
            targetName={shopName}
            callerRole="user"
            variant={variant}
            className={className}
        />
    );
}

export function MessageCustomerButton({
    customerId,
    customerName,
    variant = "icon",
    className = "",
}) {
    return (
        <ChatWithEntityButton
            targetType="USER"
            targetId={customerId}
            targetName={customerName}
            callerRole="shop"
            variant={variant}
            className={className}
        />
    );
}

export function ChatWithUserButton({
    userId,
    userName,
    variant = "icon",
    className = "",
}) {
    return (
        <ChatWithEntityButton
            targetType="USER"
            targetId={userId}
            targetName={userName}
            callerRole="bank"
            variant={variant}
            className={className}
        />
    );
}

/**
 * Link/button to navigate to the messages page.
 * Shows unread badge.
 */
export function MessagesLink({
    href,
    unreadCount = 0,
    className = "",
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
                    {unreadCount > 9 ? "9+" : unreadCount}
                </span>
            )}
        </button>
    );
}

/**
 * Floating support chat button.
 * Redirects to admin chat for quick support.
 */
export function FloatingChatButton({
    callerRole = "user",
    adminId = null,
}) {
    const router = useRouter();

    const handleClick = () => {
        if (adminId) {
            router.push(
                `/dashboard/${callerRole}/chat?target_type=ADMIN&target_id=${adminId}`,
            );
        } else {
            router.push(`/dashboard/${callerRole}/chat`);
        }
    };

    return (
        <button
            onClick={handleClick}
            className="fixed bottom-20 lg:bottom-6 right-4 z-50 w-14 h-14 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center justify-center"
            title="Contact Support"
        >
            <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z"
                />
            </svg>
        </button>
    );
}
