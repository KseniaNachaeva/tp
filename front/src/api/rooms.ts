import { Chat, Message } from "@/types/messenger";
import { mockChats, mockMessages } from "@/data/mockData";
import { apiClient } from "./client";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export const getRooms = async (): Promise<Chat[]> => {
  if (USE_MOCK) return JSON.parse(JSON.stringify(mockChats));
  return (await apiClient.get("/api/rooms")).data;
};

export const getRoomMessages = async (roomId: string): Promise<Message[]> => {
  if (USE_MOCK) return JSON.parse(JSON.stringify(mockMessages[roomId] ?? []));
  return (await apiClient.get(`/api/rooms/${roomId}/messages`)).data;
};

export const createRoom = async (name: string, participantIds: string[]): Promise<Chat> => {
  if (USE_MOCK) {
    return {
      id: `chat-group-${Date.now()}`,
      type: "group",
      name,
      participants: participantIds,
      unreadCount: 0,
    };
  }
  return (await apiClient.post("/api/rooms", { name, participantIds })).data;
};

export const sendMessage = async (
  roomId: string,
  content: string,
  type: string,
  replyTo?: string | null
): Promise<Message> => {
  if (USE_MOCK) throw new Error("Mock не поддерживает sendMessage через API");
  return (
    await apiClient.post(`/api/rooms/${roomId}/messages`, { content, type, replyTo })
  ).data;
};
