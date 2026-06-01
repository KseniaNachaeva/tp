import { create } from "zustand";
import { Chat, Message } from "@/types/messenger";
import { mockChats, mockMessages } from "@/data/mockData";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export interface IncomingCall {
  fromUserId: string;
  fromName: string;
  fromAvatarUrl?: string;
  callType: "audio" | "video";
  chatId: string;
}

interface ChatState {
  chats: Chat[];
  messages: Record<string, Message[]>;
  activeChatId: string | null;
  typingUsers: Record<string, string[]>;
  incomingCall: IncomingCall | null;
  isLoading: boolean;

  setChats: (chats: Chat[]) => void;
  addChat: (chat: Chat) => void;
  setActiveChatId: (id: string | null) => void;
  addMessage: (chatId: string, message: Message) => void;
  updateMessage: (chatId: string, messageId: string, updates: Partial<Message>) => void;
  deleteMessage: (chatId: string, messageId: string) => void;
  updateMessages: (chatId: string, messages: Message[]) => void;
  setMessages: (chatId: string, messages: Message[]) => void;
  markChatAsRead: (chatId: string) => void;
  setUserTyping: (chatId: string, userId: string, isTyping: boolean) => void;
  setIncomingCall: (call: IncomingCall | null) => void;
  setIsLoading: (loading: boolean) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  chats: USE_MOCK ? JSON.parse(JSON.stringify(mockChats)) : [],
  messages: USE_MOCK ? JSON.parse(JSON.stringify(mockMessages)) : {},
  activeChatId: null,
  typingUsers: {},
  incomingCall: null,
  isLoading: false,

  setChats: (chats) => set({ chats }),

  addChat: (chat) => set((s) => ({ chats: [chat, ...s.chats] })),

  setActiveChatId: (id) => set({ activeChatId: id }),

  addMessage: (chatId, message) =>
    set((s) => ({
      messages: {
        ...s.messages,
        [chatId]: [...(s.messages[chatId] ?? []), message],
      },
      chats: s.chats.map((c) =>
        c.id === chatId ? { ...c, lastMessage: message } : c
      ),
    })),

  updateMessage: (chatId, messageId, updates) =>
    set((s) => ({
      messages: {
        ...s.messages,
        [chatId]: (s.messages[chatId] ?? []).map((m) =>
          m.id === messageId ? { ...m, ...updates } : m
        ),
      },
    })),

  deleteMessage: (chatId, messageId) =>
    set((s) => ({
      messages: {
        ...s.messages,
        [chatId]: (s.messages[chatId] ?? []).filter((m) => m.id !== messageId),
      },
    })),

  updateMessages: (chatId, messages) =>
    set((s) => ({ messages: { ...s.messages, [chatId]: messages } })),

  // не перезаписывает если уже загружено:
  setMessages: (chatId, messages) =>
    set((s) => ({
      messages: { ...s.messages, [chatId]: messages },
    })),

  markChatAsRead: (chatId) =>
    set((s) => ({
      chats: s.chats.map((c) =>
        c.id === chatId ? { ...c, unreadCount: 0 } : c
      ),
      messages: {
        ...s.messages,
        [chatId]: (s.messages[chatId] ?? []).map((m) => ({ ...m, read: true })),
      },
    })),

  setUserTyping: (chatId, userId, isTyping) =>
    set((s) => {
      const current = s.typingUsers[chatId] ?? [];
      const updated = isTyping
        ? current.includes(userId) ? current : [...current, userId]
        : current.filter((id) => id !== userId);
      return { typingUsers: { ...s.typingUsers, [chatId]: updated } };
    }),

  setIncomingCall: (call) => set({ incomingCall: call }),

  setIsLoading: (loading) => set({ isLoading: loading }),
}));