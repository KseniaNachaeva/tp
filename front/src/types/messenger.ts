export interface User {
  id: string;
  username: string;
  displayName: string;
  avatar?: string;
  avatarUrl?: string;
  description?: string;
  status: "online" | "offline" | "away";
  lastSeen?: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  timestamp: string;
  type: "text" | "file" | "system" | "call";
  fileName?: string;
  fileSize?: string;
  fileUrl?: string;
  mimeType?: string;
  callDuration?: string;
  callCallType?: "audio" | "video";
  read: boolean;
  status?: "sent" | "delivered" | "read";
  replyTo?: string;
  pinned?: boolean;
  edited?: boolean;
}

export interface Chat {
  id: string;
  type: "direct" | "group";
  name: string;
  participants: string[];
  lastMessage?: Message;
  unreadCount: number;
  avatar?: string;
}

export type CallDirection = "incoming" | "outgoing";
export type CallStatus = "answered" | "missed" | "declined";

export interface CallRecord {
  id: string;
  participantId: string;
  direction: CallDirection;
  status: CallStatus;
  timestamp: string;
  duration?: string;
  callType: "audio" | "video";
}

