import { useState, useEffect, useCallback, useMemo } from "react";
import { mockUsers } from "@/data/mockData";
import { useChatStore } from "@/store/chatStore";
import { useAuthStore } from "@/store/authStore";
import ChatSidebar from "@/components/chat/ChatSidebar";
import ChatWindow from "@/components/chat/ChatWindow";
import EmptyChat from "@/components/chat/EmptyChat";
import CallWindow from "@/components/calls/CallWindow";
import GroupCallWindow from "@/components/calls/GroupCallWindow";
import IncomingCallDialog from "@/components/calls/IncomingCallDialog";
import CreateGroupDialog from "@/components/chat/CreateGroupDialog";
import NewChatDialog from "@/components/chat/NewChatDialog";
import { useIsMobile } from "@/hooks/use-mobile";
import { loadProfile } from "@/hooks/use-profile";
import { toast } from "sonner";
import { Chat, Message } from "@/types/messenger";
import { getStompClient, disconnectStomp, stompSend } from "@/lib/stompClient";
import { useRoomSubscription } from "@/hooks/useRoomSubscription";
import { getRooms, getRoomMessages } from "@/api/rooms"; // ← добавить

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

const ChatPage = () => {
  const authUser = useAuthStore((s) => s.currentUser);
  const savedProfile = loadProfile(authUser?.username ?? "");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [activeCall, setActiveCall] = useState<{
    chatId: string;
    userId?: string;
    callType: "audio" | "video";
  } | null>(null);
  const isMobile = useIsMobile();

  const chats = useChatStore((s) => s.chats);
  const messages = useChatStore((s) => s.messages);
  const activeChatId = useChatStore((s) => s.activeChatId);
  const incomingCall = useChatStore((s) => s.incomingCall);
  const isLoading = useChatStore((s) => s.isLoading); // ← добавить
  const storeAddMessage = useChatStore((s) => s.addMessage);
  const storeUpdateMessage = useChatStore((s) => s.updateMessage);
  const storeUpdateMessages = useChatStore((s) => s.updateMessages);
  const storeSetMessages = useChatStore((s) => s.setMessages); // ← добавить
  const storeAddChat = useChatStore((s) => s.addChat);
  const storeSetChats = useChatStore((s) => s.setChats); // ← добавить
  const storeSetActiveChatId = useChatStore((s) => s.setActiveChatId);
  const storeMarkChatAsRead = useChatStore((s) => s.markChatAsRead);
  const storeSetIncomingCall = useChatStore((s) => s.setIncomingCall);
  const storeSetIsLoading = useChatStore((s) => s.setIsLoading); // ← добавить

  const enrichedCurrentUser = {
    ...authUser!,
    displayName: savedProfile.displayName ?? authUser!.displayName,
    avatarUrl: savedProfile.avatarUrl ?? authUser!.avatarUrl,
  };
  const currentUser = enrichedCurrentUser;

  const activeChat = chats.find((c) => c.id === activeChatId);
  const activeMessages = activeChatId ? (messages[activeChatId] ?? []) : [];

  const filteredChats = useMemo(() => chats.filter((chat) => {
    const q = searchQuery.toLowerCase();
    if (!q) return true;
    if (chat.name.toLowerCase().includes(q)) return true;
    const normalized = q.startsWith("@") ? q.slice(1) : q;
    return chat.participants.some((pid) => {
      const u = mockUsers.find((x) => x.id === pid);
      return u && u.username.toLowerCase().includes(normalized);
    });
  }), [chats, searchQuery]);

  // STOMP подключение
  useEffect(() => {
    getStompClient();
    return () => {
      disconnectStomp();
    };
  }, []);

  // Загрузка списка комнат при старте ← добавить
  useEffect(() => {
    if (USE_MOCK) return;
    storeSetIsLoading(true);
    getRooms()
      .then((rooms) => storeSetChats(rooms))
      .catch(() => toast.error("Не удалось загрузить список чатов"))
      .finally(() => storeSetIsLoading(false));
  }, [storeSetChats, storeSetIsLoading]);

  // Подписка на активную комнату
  useRoomSubscription(activeChatId);

  // Симуляция входящего сообщения (только в mock-режиме)
  useEffect(() => {
    if (!USE_MOCK) return;
    const timer = setTimeout(() => {
      const newMsg: Message = {
        id: `msg-auto-${Date.now()}`,
        chatId: "chat-2",
        senderId: "2",
        content: "Обновление завершено",
        timestamp: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
        type: "text",
        read: false,
        status: "delivered",
      };
      useChatStore.getState().addMessage("chat-2", newMsg);
      toast("Новое сообщение", { description: "Анна Петрова: Обновление завершено", duration: 4000 });
    }, 8000);
    return () => clearTimeout(timer);
  }, []);

  const handleSendMessage = useCallback((chatId: string, msg: Message) => {
    if (USE_MOCK) {
      storeAddMessage(chatId, msg);
      setTimeout(() => storeUpdateMessage(chatId, msg.id, { status: "delivered" }), 1000);
      setTimeout(() => storeUpdateMessage(chatId, msg.id, { status: "read" }), 2500);
      return;
    }
    stompSend(`/app/rooms/${chatId}/messages`, {
      content: msg.content,
      type: msg.type,
      replyTo: msg.replyTo ?? null,
    });
  }, [storeAddMessage, storeUpdateMessage]);

  const handleUpdateMessages = useCallback((chatId: string, updatedMessages: Message[]) => {
    storeUpdateMessages(chatId, updatedMessages);
  }, [storeUpdateMessages]);

  // Изменить handleSelectChat — добавить загрузку сообщений ← изменить
  const handleSelectChat = useCallback(async (id: string) => {
    storeSetActiveChatId(id);
    storeMarkChatAsRead(id);

    if (USE_MOCK) return;

    // Уведомляем бекенд что сообщения прочитаны:
    stompSend(`/app/rooms/${id}/read`, {});

    // Загружаем сообщения только если ещё не загружены:
    const alreadyLoaded = useChatStore.getState().messages[id];
    if (alreadyLoaded?.length) return;

    try {
      const msgs = await getRoomMessages(id);
      storeSetMessages(id, msgs);
    } catch {
      toast.error("Не удалось загрузить сообщения");
    }
  }, [storeSetActiveChatId, storeMarkChatAsRead, storeSetMessages]);

  const handleBack = () => storeSetActiveChatId(null);

  const handleStartCall = useCallback((callType: "audio" | "video", userId?: string) => {
    const chatId = useChatStore.getState().activeChatId;
    if (!chatId) return;
    setActiveCall({ chatId, userId, callType });
  }, []);

  const handleEndCall = useCallback((duration: string) => {
    if (!activeCall) return;
    const callMsg: Message = {
      id: `msg-call-${Date.now()}`,
      chatId: activeCall.chatId,
      senderId: currentUser.id,
      content: "",
      timestamp: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
      type: "call",
      callDuration: duration !== "00:00" ? duration : undefined,
      callCallType: activeCall.callType,
      read: true,
    };
    storeAddMessage(activeCall.chatId, callMsg);
    setActiveCall(null);
  }, [activeCall, storeAddMessage]);

  const handleAcceptCall = useCallback((callType: "audio" | "video") => {
    if (!incomingCall) return;
    setActiveCall({ chatId: incomingCall.chatId, userId: incomingCall.fromUserId, callType });
    storeSetIncomingCall(null);
  }, [incomingCall, storeSetIncomingCall]);

  const handleDeclineCall = useCallback(() => {
    storeSetIncomingCall(null);
  }, [storeSetIncomingCall]);

  const handleCreateGroup = useCallback((name: string, participantIds: string[]) => {
    const chatId = `chat-group-${Date.now()}`;
    const systemMsg: Message = {
      id: `msg-sys-${Date.now()}`,
      chatId,
      senderId: "system",
      content: "Групповой чат создан",
      timestamp: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
      type: "system",
      read: true,
    };
    const newChat: Chat = {
      id: chatId,
      type: "group",
      name,
      participants: [currentUser.id, ...participantIds],
      unreadCount: 0,
      lastMessage: systemMsg,
    };
    storeAddChat(newChat);
    storeAddMessage(chatId, systemMsg);
    storeSetActiveChatId(chatId);
    toast("Групповой чат создан", { description: name });
  }, [storeAddChat, storeAddMessage, storeSetActiveChatId]);

  const handleSelectUserForChat = useCallback((userId: string) => {
    const existing = chats.find(
      (c) => c.type === "direct" &&
        c.participants.includes(userId) &&
        c.participants.includes(currentUser.id)
    );
    if (existing) { handleSelectChat(existing.id); return; }

    const user = mockUsers.find((u) => u.id === userId);
    if (!user) return;
    const chatId = `chat-direct-${Date.now()}`;
    const newChat: Chat = {
      id: chatId,
      type: "direct",
      name: user.displayName,
      participants: [currentUser.id, userId],
      unreadCount: 0,
    };
    storeAddChat(newChat);
    storeSetActiveChatId(chatId);
  }, [chats, handleSelectChat, storeAddChat, storeSetActiveChatId]);

  const activeCallName = activeCall?.userId
    ? (mockUsers.find((u) => u.id === activeCall.userId)?.displayName ?? "Неизвестный")
    : (chats.find((c) => c.id === activeCall?.chatId)?.name ?? "Звонок");

  const activeCallAvatarUrl = activeCall?.userId
    ? mockUsers.find((u) => u.id === activeCall.userId)?.avatarUrl
    : undefined;

  const activeCallChat = activeCall ? chats.find((c) => c.id === activeCall.chatId) : null;
  const isGroupCall = activeCallChat?.type === "group";
  const groupCallParticipants = isGroupCall
    ? (activeCallChat?.participants ?? [])
        .map((id) => (id === currentUser.id ? enrichedCurrentUser : mockUsers.find((u) => u.id === id)))
        .filter((u): u is typeof enrichedCurrentUser => !!u)
    : [];

  const callWindowNode = activeCall && (
    isGroupCall ? (
      <GroupCallWindow
        roomId={activeCall.chatId}
        chatName={activeCallChat?.name ?? "Групповой звонок"}
        participants={groupCallParticipants}
        currentUser={enrichedCurrentUser}
        initialCallType={activeCall.callType}
        onEnd={handleEndCall}
      />
    ) : (
      <CallWindow
        name={activeCallName}
        avatarUrl={activeCallAvatarUrl}
        targetUserId={activeCall.userId}
        initialCallType={activeCall.callType}
        onEnd={handleEndCall}
      />
    )
  );

  const dialogs = (
    <>
      <NewChatDialog
        open={showNewChat}
        onOpenChange={setShowNewChat}
        users={mockUsers}
        currentUserId={currentUser.id}
        existingChats={chats}
        onSelectUser={handleSelectUserForChat}
      />
      <CreateGroupDialog
        open={showCreateGroup}
        onOpenChange={setShowCreateGroup}
        users={mockUsers}
        currentUserId={currentUser.id}
        onCreate={handleCreateGroup}
      />
      <IncomingCallDialog onAccept={handleAcceptCall} onDecline={handleDeclineCall} />
    </>
  );

  // Экран загрузки пока комнаты не получены ← добавить
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Загрузка чатов...</p>
        </div>
      </div>
    );
  }

  if (isMobile) {
    if (activeChatId && activeChat) {
      return (
        <div className="flex h-screen bg-background">
          <ChatWindow
            chat={activeChat}
            messages={activeMessages}
            users={mockUsers}
            currentUser={enrichedCurrentUser}
            onBack={handleBack}
            onSendMessage={handleSendMessage}
            onUpdateMessages={handleUpdateMessages}
            onStartCall={handleStartCall}
          />
          {callWindowNode}
          {dialogs}
        </div>
      );
    }
    return (
      <div className="flex h-screen bg-background">
        <div className="w-full">
          <ChatSidebar
            chats={filteredChats}
            activeChatId={activeChatId}
            onSelectChat={handleSelectChat}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            currentUser={enrichedCurrentUser}
            users={mockUsers}
            onNewChat={() => setShowNewChat(true)}
            onCreateGroup={() => setShowCreateGroup(true)}
          />
          {dialogs}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <ChatSidebar
        chats={filteredChats}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        currentUser={enrichedCurrentUser}
        users={mockUsers}
        onNewChat={() => setShowNewChat(true)}
        onCreateGroup={() => setShowCreateGroup(true)}
      />

      {activeChat ? (
        <ChatWindow
          chat={activeChat}
          messages={activeMessages}
          users={mockUsers}
          currentUser={enrichedCurrentUser}
          onSendMessage={handleSendMessage}
          onUpdateMessages={handleUpdateMessages}
          onStartCall={handleStartCall}
        />
      ) : (
        <EmptyChat />
      )}

      {callWindowNode}
      {dialogs}
    </div>
  );
};

export default ChatPage;