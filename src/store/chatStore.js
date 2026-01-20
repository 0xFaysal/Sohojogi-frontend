import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Chat Store for managing conversations across the platform
export const useChatStore = create(
  persist(
    (set, get) => ({
      // All conversations
      conversations: [],
      
      // Currently active conversation
      activeConversation: null,
      
      // Chat modal state
      isChatOpen: false,
      
      // Unread messages count
      unreadCount: 0,

      // Open chat modal
      openChat: (conversationId = null) => {
        if (conversationId) {
          const conversation = get().conversations.find(c => c.id === conversationId);
          set({ isChatOpen: true, activeConversation: conversation || null });
          // Mark messages as read
          if (conversation) {
            get().markAsRead(conversationId);
          }
        } else {
          set({ isChatOpen: true });
        }
      },

      // Close chat modal
      closeChat: () => set({ isChatOpen: false, activeConversation: null }),

      // Set active conversation
      setActiveConversation: (conversation) => {
        set({ activeConversation: conversation });
        if (conversation) {
          get().markAsRead(conversation.id);
        }
      },

      // Start new conversation with a shop (User initiates)
      startConversationWithShop: (userId, shopId, shopName, shopAvatar) => {
        const conversations = get().conversations;
        
        // Check if conversation already exists
        const existing = conversations.find(
          c => c.participants.includes(userId) && c.participants.includes(shopId) && c.type === 'user-shop'
        );
        
        if (existing) {
          set({ activeConversation: existing, isChatOpen: true });
          return existing;
        }
        
        // Create new conversation
        const newConversation = {
          id: `conv_${Date.now()}`,
          type: 'user-shop',
          participants: [userId, shopId],
          participantDetails: {
            [userId]: { type: 'user', name: 'You', avatar: null },
            [shopId]: { type: 'shop', name: shopName, avatar: shopAvatar },
          },
          messages: [],
          createdAt: new Date().toISOString(),
          lastMessage: null,
          unreadCount: 0,
        };
        
        set({ 
          conversations: [...conversations, newConversation],
          activeConversation: newConversation,
          isChatOpen: true,
        });
        
        return newConversation;
      },

      // Shop initiating conversation with user
      shopInitiateConversation: (shopId, shopName, userId, userName) => {
        const conversations = get().conversations;
        // Check if conversation already exists
        const existing = conversations.find(
          c => c.participants.includes(shopId) && c.participants.includes(userId) && c.type === 'user-shop'
        );
        
        if (existing) {
          set({ isChatOpen: true, activeConversation: existing });
          return existing;
        }
        
        // Create new conversation
        const newConversation = {
          id: `conv_${Date.now()}`,
          type: 'user-shop',
          participants: [shopId, userId],
          participantDetails: {
            [shopId]: { type: 'shop', name: shopName, avatar: null },
            [userId]: { type: 'user', name: userName, avatar: null },
          },
          messages: [],
          createdAt: new Date().toISOString(),
          lastMessage: null,
          unreadCount: 0,
        };

        set({
            conversations: [...conversations, newConversation],
            activeConversation: newConversation,
            isChatOpen: true
        });
        return newConversation;
      },

      // Bank initiates conversation with user (Loan Offer)
      bankInitiateConversation: (bankId, bankName, userId, userName, loanOffer = null) => {
        const conversations = get().conversations;
        
        // Check if conversation already exists
        const existing = conversations.find(
          c => c.participants.includes(bankId) && c.participants.includes(userId) && c.type === 'bank-user'
        );
        
        if (existing) {
          // Add loan offer message if provided
          if (loanOffer) {
            get().sendMessage(existing.id, bankId, loanOffer.message, 'loan-offer', loanOffer);
          }
          return existing;
        }
        
        // Create new conversation with initial loan offer
        const newConversation = {
          id: `conv_${Date.now()}`,
          type: 'bank-user',
          participants: [bankId, userId],
          participantDetails: {
            [bankId]: { type: 'bank', name: bankName, avatar: null },
            [userId]: { type: 'user', name: userName, avatar: null },
          },
          messages: loanOffer ? [{
            id: `msg_${Date.now()}`,
            senderId: bankId,
            content: loanOffer.message,
            type: 'loan-offer',
            loanDetails: loanOffer,
            timestamp: new Date().toISOString(),
            read: false,
          }] : [],
          createdAt: new Date().toISOString(),
          lastMessage: loanOffer ? loanOffer.message : null,
          unreadCount: loanOffer ? 1 : 0,
        };
        
        set({ 
          conversations: [...conversations, newConversation],
          unreadCount: get().unreadCount + (loanOffer ? 1 : 0),
        });
        
        return newConversation;
      },

      // Bank initiates conversation with shop
      bankInitiateConversationWithShop: (bankId, bankName, shopId, shopName, message = null) => {
        const conversations = get().conversations;
        
        const existing = conversations.find(
          c => c.participants.includes(bankId) && c.participants.includes(shopId) && c.type === 'bank-shop'
        );
        
        if (existing) {
          if (message) {
            get().sendMessage(existing.id, bankId, message, 'text');
          }
          return existing;
        }
        
        const newConversation = {
          id: `conv_${Date.now()}`,
          type: 'bank-shop',
          participants: [bankId, shopId],
          participantDetails: {
            [bankId]: { type: 'bank', name: bankName, avatar: null },
            [shopId]: { type: 'shop', name: shopName, avatar: null },
          },
          messages: message ? [{
            id: `msg_${Date.now()}`,
            senderId: bankId,
            content: message,
            type: 'text',
            timestamp: new Date().toISOString(),
            read: false,
          }] : [],
          createdAt: new Date().toISOString(),
          lastMessage: message || null,
          unreadCount: message ? 1 : 0,
        };
        
        set({ 
          conversations: [...conversations, newConversation],
          unreadCount: get().unreadCount + (message ? 1 : 0),
        });
        
        return newConversation;
      },

      // Shop initiates conversation with customer (open existing or create new)
      shopInitiateConversation: (shopId, shopName, customerId, customerName) => {
        const conversations = get().conversations;
        
        // Check if conversation already exists
        const existing = conversations.find(
          c => c.participants.includes(shopId) && c.participants.includes(customerId) && c.type === 'user-shop'
        );
        
        if (existing) {
          set({ activeConversation: existing, isChatOpen: true });
          return existing;
        }
        
        // Create new conversation
        const newConversation = {
          id: `conv_${Date.now()}`,
          type: 'user-shop',
          participants: [shopId, customerId],
          participantDetails: {
            [shopId]: { type: 'shop', name: shopName, avatar: null },
            [customerId]: { type: 'user', name: customerName, avatar: null },
          },
          messages: [],
          createdAt: new Date().toISOString(),
          lastMessage: null,
          unreadCount: 0,
        };
        
        set({ 
          conversations: [...conversations, newConversation],
          activeConversation: newConversation,
          isChatOpen: true,
        });
        
        return newConversation;
      },

      // Shop sends message to its customer
      shopMessageCustomer: (shopId, shopName, customerId, customerName, message) => {
        const conversations = get().conversations;
        
        const existing = conversations.find(
          c => c.participants.includes(shopId) && c.participants.includes(customerId) && c.type === 'user-shop'
        );
        
        if (existing) {
          get().sendMessage(existing.id, shopId, message, 'text');
          return existing;
        }
        
        // Create new conversation
        const newConversation = {
          id: `conv_${Date.now()}`,
          type: 'user-shop',
          participants: [shopId, customerId],
          participantDetails: {
            [shopId]: { type: 'shop', name: shopName, avatar: null },
            [customerId]: { type: 'user', name: customerName, avatar: null },
          },
          messages: [{
            id: `msg_${Date.now()}`,
            senderId: shopId,
            content: message,
            type: 'text',
            timestamp: new Date().toISOString(),
            read: false,
          }],
          createdAt: new Date().toISOString(),
          lastMessage: message,
          unreadCount: 1,
        };
        
        set({ 
          conversations: [...conversations, newConversation],
          unreadCount: get().unreadCount + 1,
        });
        
        return newConversation;
      },

      // Send message in a conversation
      sendMessage: (conversationId, senderId, content, type = 'text', extraData = null) => {
        const conversations = get().conversations.map(conv => {
          if (conv.id === conversationId) {
            const newMessage = {
              id: `msg_${Date.now()}`,
              senderId,
              content,
              type,
              ...(extraData && { loanDetails: extraData }),
              timestamp: new Date().toISOString(),
              read: false,
            };
            return {
              ...conv,
              messages: [...conv.messages, newMessage],
              lastMessage: content,
              lastMessageTime: new Date().toISOString(),
            };
          }
          return conv;
        });
        
        set({ conversations });
        
        // Update active conversation if it's the one being modified
        const active = get().activeConversation;
        if (active && active.id === conversationId) {
          set({ activeConversation: conversations.find(c => c.id === conversationId) });
        }
      },

      // Mark conversation as read
      markAsRead: (conversationId) => {
        const conversations = get().conversations.map(conv => {
          if (conv.id === conversationId) {
            const unreadMessages = conv.messages.filter(m => !m.read).length;
            return {
              ...conv,
              messages: conv.messages.map(m => ({ ...m, read: true })),
              unreadCount: 0,
            };
          }
          return conv;
        });
        
        // Recalculate total unread count
        const totalUnread = conversations.reduce((acc, conv) => acc + conv.unreadCount, 0);
        
        set({ conversations, unreadCount: totalUnread });
      },

      // Get conversations for a specific user/shop/bank
      getConversationsFor: (entityId) => {
        return get().conversations.filter(c => c.participants.includes(entityId));
      },

      // Get unread count for entity
      getUnreadCountFor: (entityId) => {
        return get().conversations
          .filter(c => c.participants.includes(entityId))
          .reduce((acc, conv) => acc + conv.unreadCount, 0);
      },

      // Initialize with demo data
      initDemoData: () => {
        const demoConversations = [
          {
            id: 'conv_demo_001',
            type: 'user-shop',
            participants: ['user_001', 'shop_001'],
            participantDetails: {
              'user_001': { type: 'user', name: 'Rahim Uddin', avatar: null },
              'shop_001': { type: 'shop', name: 'Karim Grocery', avatar: null },
            },
            messages: [
              {
                id: 'msg_demo_001',
                senderId: 'user_001',
                content: 'আসসালামু আলাইকুম, আমার এই মাসের বাকি কত?',
                type: 'text',
                timestamp: '2024-12-20T10:30:00Z',
                read: true,
              },
              {
                id: 'msg_demo_002',
                senderId: 'shop_001',
                content: 'ওয়ালাইকুম আসসালাম। আপনার বাকি ৳1,500 আছে।',
                type: 'text',
                timestamp: '2024-12-20T10:32:00Z',
                read: true,
              },
              {
                id: 'msg_demo_003',
                senderId: 'user_001',
                content: 'ধন্যবাদ, আমি শনিবার পরিশোধ করব।',
                type: 'text',
                timestamp: '2024-12-20T10:35:00Z',
                read: true,
              },
            ],
            createdAt: '2024-12-20T10:30:00Z',
            lastMessage: 'ধন্যবাদ, আমি শনিবার পরিশোধ করব।',
            lastMessageTime: '2024-12-20T10:35:00Z',
            unreadCount: 0,
          },
          {
            id: 'conv_demo_002',
            type: 'bank-user',
            participants: ['bank_002', 'user_001'],
            participantDetails: {
              'bank_002': { type: 'bank', name: 'BRAC Bank', avatar: null },
              'user_001': { type: 'user', name: 'Rahim Uddin', avatar: null },
            },
            messages: [
              {
                id: 'msg_demo_004',
                senderId: 'bank_002',
                content: '🎉 Congratulations! Based on your excellent credit score (720), you are eligible for a special personal loan offer!',
                type: 'loan-offer',
                loanDetails: {
                  amount: 50000,
                  interestRate: 12,
                  tenure: 12,
                  monthlyEMI: 4440,
                  message: '🎉 Congratulations! Based on your excellent credit score (720), you are eligible for a special personal loan offer!',
                },
                timestamp: '2024-12-22T14:00:00Z',
                read: false,
              },
            ],
            createdAt: '2024-12-22T14:00:00Z',
            lastMessage: '🎉 Congratulations! Based on your excellent credit score...',
            lastMessageTime: '2024-12-22T14:00:00Z',
            unreadCount: 1,
          },
        ];
        
        set({ conversations: demoConversations, unreadCount: 1 });
      },
    }),
    {
      name: 'chat-storage',
      partialize: (state) => ({ 
        conversations: state.conversations,
        unreadCount: state.unreadCount,
      }),
    }
  )
);
