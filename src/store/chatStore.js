import { create } from "zustand";
import api from "@/services/api";
import socketClient from "@/services/socket";

/**
 * Chat Store — Real API + Socket.io
 * ==================================
 * Manages conversations, messages, unread counts.
 * All data flows through the backend API.
 * Real-time updates via Socket.io events.
 */
export const useChatStore = create((set, get) => ({
    // State
    conversations: [],
    activeConversation: null, // { id, participant }
    messages: [], // messages for active conversation
    totalUnread: 0,
    loading: false,
    messagesLoading: false,
    error: null,
    pagination: { page: 1, totalPages: 1, total: 0 },
    msgPagination: { page: 1, totalPages: 1, total: 0 },
    isChatOpen: false,
    typingUsers: {}, // { conversationId: { sender_type, sender_id, timeout } }

    // ──────── Socket.io Setup ────────

    /**
     * Initialize socket listeners for chat events.
     * Call once when the dashboard mounts.
     */
    initSocketListeners: () => {
        // New message received
        const handleNewMessage = (data) => {
            const { conversation_id, message } = data;
            const state = get();

            // If this conversation is active, append message
            if (state.activeConversation?.id === conversation_id) {
                set({ messages: [...state.messages, message] });
                // Mark as read since user is viewing
                api.get(
                    `/chat/conversations/${conversation_id}/messages?limit=1`,
                );
            }

            // Update conversation list
            set({
                conversations: state.conversations.map((c) =>
                    c.id === conversation_id
                        ? {
                              ...c,
                              last_message: message.message_content,
                              last_message_type: message.message_type,
                              last_message_at: message.created_at,
                              unread_count:
                                  state.activeConversation?.id ===
                                  conversation_id
                                      ? 0
                                      : (c.unread_count || 0) + 1,
                          }
                        : c,
                ),
            });

            // Update total unread
            if (state.activeConversation?.id !== conversation_id) {
                set({ totalUnread: state.totalUnread + 1 });
            }
        };

        // Typing indicator
        const handleTyping = (data) => {
            const { conversation_id, sender_type, sender_id, is_typing } =
                data;
            const key = conversation_id;
            const state = get();

            if (is_typing) {
                if (state.typingUsers[key]?.timeout) {
                    clearTimeout(state.typingUsers[key].timeout);
                }
                const timeout = setTimeout(() => {
                    const s = get();
                    const updated = { ...s.typingUsers };
                    delete updated[key];
                    set({ typingUsers: updated });
                }, 3000);

                set({
                    typingUsers: {
                        ...state.typingUsers,
                        [key]: { sender_type, sender_id, timeout },
                    },
                });
            } else {
                const updated = { ...state.typingUsers };
                if (updated[key]?.timeout) clearTimeout(updated[key].timeout);
                delete updated[key];
                set({ typingUsers: updated });
            }
        };

        socketClient.on("new_message", handleNewMessage);
        socketClient.on("typing", handleTyping);

        // Store refs for cleanup
        set({
            _socketHandlers: { handleNewMessage, handleTyping },
        });
    },

    /**
     * Clean up socket listeners
     */
    cleanupSocketListeners: () => {
        const handlers = get()._socketHandlers;
        if (handlers) {
            socketClient.off("new_message", handlers.handleNewMessage);
            socketClient.off("typing", handlers.handleTyping);
        }
    },

    // ──────── API Actions ────────

    /**
     * Fetch all conversations for current user
     */
    fetchConversations: async (filters = {}) => {
        set({ loading: true, error: null });
        const query = new URLSearchParams();
        if (filters.filterType) query.set("filterType", filters.filterType);
        if (filters.hasUnread) query.set("hasUnread", "true");
        query.set("page", String(filters.page || 1));
        query.set("limit", String(filters.limit || 30));

        const { data, error } = await api.get(
            `/chat/conversations?${query.toString()}`,
        );

        if (error) {
            set({ loading: false, error });
            return;
        }

        set({
            conversations: data?.data?.conversations || [],
            totalUnread: data?.data?.total_unread || 0,
            pagination: data?.data?.pagination || {
                page: 1,
                totalPages: 1,
                total: 0,
            },
            loading: false,
        });
    },

    /**
     * Start or get conversation with a target
     * @param {string} targetType - USER | SHOP | BANK | ADMIN
     * @param {string} targetId - UUID
     * @returns {object|null} conversation
     */
    startConversation: async (targetType, targetId) => {
        set({ loading: true, error: null });
        const { data, error } = await api.post("/chat/conversations", {
            target_type: targetType,
            target_id: targetId,
        });

        if (error) {
            set({ loading: false, error });
            return null;
        }

        const conv = data?.data;
        if (conv) {
            // Refresh conversations list
            await get().fetchConversations();

            // Set as active
            const activeConv = {
                id: conv.conversation_id,
                participant: conv.participant,
            };
            set({ activeConversation: activeConv, loading: false });

            // Fetch messages
            await get().fetchMessages(conv.conversation_id);
            return activeConv;
        }

        set({ loading: false });
        return null;
    },

    /**
     * Fetch messages for a conversation
     */
    fetchMessages: async (conversationId, page = 1) => {
        set({ messagesLoading: true });
        const { data, error } = await api.get(
            `/chat/conversations/${conversationId}/messages?page=${page}&limit=50`,
        );

        if (error) {
            set({ messagesLoading: false, error });
            return;
        }

        const msgs = data?.data?.messages || [];
        const pagination = data?.data?.pagination || {
            page: 1,
            totalPages: 1,
            total: 0,
        };

        if (page === 1) {
            set({
                messages: msgs,
                msgPagination: pagination,
                messagesLoading: false,
            });
        } else {
            // Prepend older messages
            set({
                messages: [...msgs, ...get().messages],
                msgPagination: pagination,
                messagesLoading: false,
            });
        }

        // Update unread count for this conversation in the list
        set({
            conversations: get().conversations.map((c) =>
                c.id === conversationId ? { ...c, unread_count: 0 } : c,
            ),
            totalUnread: Math.max(
                0,
                get().totalUnread -
                    (get().conversations.find((c) => c.id === conversationId)
                        ?.unread_count || 0),
            ),
        });
    },

    /**
     * Send a message
     */
    sendMessage: async (conversationId, content, type = "TEXT") => {
        const { data, error } = await api.post(
            `/chat/conversations/${conversationId}/messages`,
            { content, type },
        );

        if (error) {
            set({ error });
            return null;
        }

        const msg = data?.data;
        if (msg) {
            // Add to messages
            set({ messages: [...get().messages, msg] });

            // Update conversation in list
            set({
                conversations: get().conversations.map((c) =>
                    c.id === conversationId
                        ? {
                              ...c,
                              last_message: msg.message_content,
                              last_message_type: msg.message_type,
                              last_message_at: msg.created_at,
                          }
                        : c,
                ),
            });
        }

        return msg;
    },

    /**
     * Send typing indicator
     */
    sendTyping: (conversationId, isTyping) => {
        api.post(`/chat/conversations/${conversationId}/typing`, {
            is_typing: isTyping,
        });
    },

    /**
     * Set active conversation and load its messages
     */
    setActiveConversation: async (conversation) => {
        if (!conversation) {
            set({ activeConversation: null, messages: [] });
            return;
        }

        set({ activeConversation: conversation });
        await get().fetchMessages(conversation.id);
    },

    /**
     * Load older messages (pagination)
     */
    loadMoreMessages: async () => {
        const { activeConversation, msgPagination } = get();
        if (
            !activeConversation ||
            msgPagination.page >= msgPagination.totalPages
        )
            return;
        await get().fetchMessages(
            activeConversation.id,
            msgPagination.page + 1,
        );
    },

    // ──────── UI Actions ────────

    openChat: () => set({ isChatOpen: true }),
    closeChat: () =>
        set({ isChatOpen: false, activeConversation: null, messages: [] }),

    clearError: () => set({ error: null }),
}));
