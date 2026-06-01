import { useState, useEffect, useRef } from "react";
import { Send, Paperclip, Phone, Lock, ArrowLeft, Search, X, Pin, Reply, Pencil, Trash2, Users, PhoneIncoming } from "lucide-react";
import { toast } from "sonner";
import { Chat, Message, User } from "@/types/messenger";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import EmojiPicker from "./EmojiPicker";
import MessageStatus from "./MessageStatus";
import ContactProfile from "./ContactProfile";
import GroupProfile from "./GroupProfile";
import AttachmentPreview from "./AttachmentPreview";
import { useChatStore } from "@/store/chatStore";
import { useTypingIndicator } from "@/hooks/useTypingIndicator";
import { useFileUpload, formatFileSize } from "@/hooks/useFileUpload";

interface ChatWindowProps {
  chat: Chat;
  messages: Message[];
  users: User[];
  currentUser: User;
  onBack?: () => void;
  onSendMessage: (chatId: string, msg: Message) => void;
  onUpdateMessages: (chatId: string, msgs: Message[]) => void;
  onStartCall?: (callType: "audio" | "video", userId?: string) => void;
}


const getMessageText = (msg: Message) =>
  msg.type === "file" ? `📎 ${msg.fileName}` : msg.content;

const ChatWindow = ({ chat, messages, users, currentUser, onBack, onSendMessage, onUpdateMessages, onStartCall }: ChatWindowProps) => {
  const [inputValue, setInputValue] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [editingMsg, setEditingMsg] = useState<Message | null>(null);
  const [pinnedIdx, setPinnedIdx] = useState(0);
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [activeActionId, setActiveActionId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { upload, progress: uploadProgress, isUploading, reset: resetUpload } = useFileUpload();

  // Typing indicator
  const { onTyping, stopTyping } = useTypingIndicator(chat.id, currentUser.id);
  const typingUsers = useChatStore((s) => s.typingUsers);
  const setIncomingCall = useChatStore((s) => s.setIncomingCall);

  const typingNames = (typingUsers[chat.id] ?? [])
    .filter((id) => id !== currentUser.id)
    .map((id) => users.find((u) => u.id === id)?.displayName?.split(" ")[0])
    .filter(Boolean) as string[];
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messageRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const prevMessagesLengthRef = useRef(messages.length);

  useEffect(() => {
    if (messages.length > prevMessagesLengthRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
    prevMessagesLengthRef.current = messages.length;
  }, [messages]);

  useEffect(() => {
    setProfileOpen(false);
    setPinnedIdx(0);
    setActiveActionId(null);
  }, [chat.id]);

  useEffect(() => {
    if (editingMsg) {
      setInputValue(editingMsg.content);
      inputRef.current?.focus();
    }
  }, [editingMsg]);

  const getUser = (senderId: string) => users.find((u) => u.id === senderId);

  const getSenderName = (senderId: string) => {
    if (senderId === currentUser.id) return currentUser.displayName;
    return getUser(senderId)?.displayName ?? "Система";
  };

  const getMessageById = (id: string) => messages.find((m) => m.id === id);

  const pinnedMessages = messages.filter((m) => m.pinned);

  // Get the other participant for direct chats
  const otherParticipantId = chat.type === "direct"
    ? chat.participants.find((p) => p !== currentUser.id)
    : null;
  const otherUser = otherParticipantId ? getUser(otherParticipantId) : null;

  const getStatusText = () => {
    if (chat.type === "group") return `${chat.participants.length} участников`;
    if (!otherUser) return "";
    if (otherUser.status === "online") return "в сети";
    if (otherUser.status === "away") return otherUser.lastSeen ? `был(а) ${otherUser.lastSeen}` : "отошёл";
    return otherUser.lastSeen ? `был(а) ${otherUser.lastSeen}` : "не в сети";
  };

  const getStatusColor = () => {
    if (!otherUser) return "";
    if (otherUser.status === "online") return "bg-emerald-500";
    if (otherUser.status === "away") return "bg-amber-400";
    return "bg-muted-foreground/40";
  };

  // Date grouping helper
  const getDateLabel = (timestamp: string): string | null => {
    const lower = timestamp.toLowerCase();
    if (lower === "вчера") return "Вчера";
    // If timestamp is just time like "10:32", it's today
    if (/^\d{1,2}:\d{2}$/.test(timestamp)) return "Сегодня";
    return timestamp;
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    stopTyping();

    if (editingMsg) {
      const updated = messages.map((m) =>
        m.id === editingMsg.id ? { ...m, content: inputValue.trim(), edited: true } : m
      );
      onUpdateMessages(chat.id, updated);
      setEditingMsg(null);
      setInputValue("");
      return;
    }

    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      chatId: chat.id,
      senderId: currentUser.id,
      content: inputValue.trim(),
      timestamp: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
      type: "text",
      read: false,
      status: "sent",
      replyTo: replyTo?.id,
    };
    onSendMessage(chat.id, newMsg);
    setInputValue("");
    setReplyTo(null);
  };

  const handleDelete = (msgId: string) => {
    onUpdateMessages(chat.id, messages.filter((m) => m.id !== msgId));
  };

  const handlePin = (msgId: string) => {
    const updated = messages.map((m) => (m.id === msgId ? { ...m, pinned: !m.pinned } : m));
    const newPinned = updated.filter((m) => m.pinned);
    onUpdateMessages(chat.id, updated);
    setPinnedIdx((prev) => Math.min(prev, Math.max(0, newPinned.length - 1)));
  };

  const scrollToMessage = (msgId: string) => {
    const el = messageRefs.current.get(msgId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      setHighlightedMsgId(msgId);
      setTimeout(() => setHighlightedMsgId(null), 1500);
    }
  };

  const handlePinnedBannerClick = () => {
    if (pinnedMessages.length === 0) return;
    const idx = pinnedIdx % pinnedMessages.length;
    scrollToMessage(pinnedMessages[idx].id);
    setPinnedIdx((prev) => (prev + 1) % pinnedMessages.length);
  };

  const handleEmojiSelect = (emoji: string) => {
    setInputValue((prev) => prev + emoji);
  };

  const cancelEdit = () => {
    setEditingMsg(null);
    setInputValue("");
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const currentReplyTo = replyTo;
    setReplyTo(null);

    for (const file of Array.from(files)) {
      let fileUrl: string;
      let fileSize: string;

      const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
      if (USE_MOCK) {
        fileUrl = URL.createObjectURL(file);
        fileSize = formatFileSize(file.size);
      } else {
        const result = await upload(file, chat.id);
        if (!result) continue;
        fileUrl = result.fileUrl;
        fileSize = result.fileSize;
      }

      const msg: Message = {
        id: `msg-${Date.now()}-${Math.random()}`,
        chatId: chat.id,
        senderId: currentUser.id,
        content: "",
        timestamp: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
        type: "file",
        fileName: file.name,
        fileSize,
        fileUrl,
        mimeType: file.type,
        read: false,
        status: "sent",
        replyTo: currentReplyTo?.id,
      };
      onSendMessage(chat.id, msg);
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
    resetUpload();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const filteredMessages = searchTerm
    ? messages.filter((m) => m.content.toLowerCase().includes(searchTerm.toLowerCase()))
    : messages;

  // Build messages with date separators
  let lastDateLabel: string | null = null;

  return (
    <div className="relative flex flex-1 overflow-hidden bg-background">
    <div className="flex flex-1 flex-col min-w-0">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 md:px-6 py-3">
        <div className="flex items-center gap-3">
          {onBack && (
            <button onClick={onBack} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors md:hidden">
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={() => setProfileOpen((v) => !v)}
            className="flex items-center gap-3 rounded-lg transition-colors hover:bg-secondary/50 px-1 -mx-1 py-0.5"
          >
          <div className="relative">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-sm font-medium">
              {chat.type === "group" ? <Users className="h-4 w-4 text-muted-foreground" /> : chat.name.charAt(0)}
            </div>
            {chat.type === "direct" && otherUser && (
              <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-background ${getStatusColor()}`} />
            )}
          </div>
          <div>
            <h2 className="text-sm font-semibold">{chat.name}</h2>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Lock className="h-3 w-3 text-primary flex-shrink-0" />
              {typingNames.length > 0 ? (
                <span className="text-primary animate-pulse">
                  {typingNames.join(", ")} печатает...
                </span>
              ) : (
                <span>{getStatusText()}</span>
              )}
            </div>
          </div>
          </button>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => { setSearchOpen(!searchOpen); setSearchTerm(""); }} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors">
            <Search className="h-4 w-4" />
          </button>
          {/* Test: simulate incoming call */}
          <button
            onClick={() => {
              const caller = users.find((u) => u.id !== currentUser.id);
              if (!caller) return;
              setIncomingCall({
                fromUserId: caller.id,
                fromName: caller.displayName,
                fromAvatarUrl: caller.avatarUrl,
                callType: "audio",
                chatId: chat.id,
              });
            }}
            title="[Тест] Входящий звонок"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            <PhoneIncoming className="h-4 w-4" />
          </button>
          <button
            onClick={() => onStartCall?.("audio", otherParticipantId ?? undefined)}
            disabled={!onStartCall}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors disabled:opacity-40 disabled:cursor-default"
            title="Позвонить"
          >
            <Phone className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Search bar */}
      {searchOpen && (
        <div className="flex items-center gap-2 border-b border-border px-4 py-2 bg-secondary/30">
          <Search className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Поиск по сообщениям..."
            className="bg-transparent border-0 text-sm h-8 focus-visible:ring-0"
            autoFocus
          />
          <span className="text-xs text-muted-foreground flex-shrink-0">
            {searchTerm ? `${filteredMessages.length} найдено` : ""}
          </span>
          <button onClick={() => { setSearchOpen(false); setSearchTerm(""); }} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Pinned messages bar */}
      {pinnedMessages.length > 0 && !searchOpen && (
        <button
          onClick={handlePinnedBannerClick}
          className="flex items-center gap-2 border-b border-border px-4 py-2 bg-primary/5 hover:bg-primary/10 transition-colors w-full text-left"
        >
          <Pin className="h-3.5 w-3.5 text-primary flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-medium text-primary leading-none mb-0.5">
              Закреплено {pinnedMessages.length > 1 ? `(${(pinnedIdx % pinnedMessages.length) + 1}/${pinnedMessages.length})` : ""}
            </p>
            <p className="text-xs text-foreground truncate">
              {getMessageText(pinnedMessages[pinnedIdx % pinnedMessages.length])}
            </p>
          </div>
        </button>
      )}

      {/* Messages */}
      <div
        className={`relative flex-1 overflow-y-auto px-3 sm:px-4 md:px-6 py-4 space-y-3 transition-colors ${isDragOver ? "bg-primary/5" : ""}`}
        onClick={() => setActiveActionId(null)}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {isDragOver && (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-primary bg-primary/10 backdrop-blur-sm">
            <Paperclip className="h-10 w-10 text-primary" />
            <p className="text-sm font-medium text-primary">Отпустите для прикрепления</p>
          </div>
        )}
        {filteredMessages.map((msg) => {
          const isOwn = msg.senderId === currentUser.id;
          const isSystem = msg.type === "system";
          const repliedMsg = msg.replyTo ? getMessageById(msg.replyTo) : null;
          const senderUser = getUser(msg.senderId);

          // Date separator
          const dateLabel = getDateLabel(msg.timestamp);
          let showDateSep = false;
          if (dateLabel && dateLabel !== lastDateLabel) {
            showDateSep = true;
            lastDateLabel = dateLabel;
          }

          if (isSystem || msg.type === "call") {
            return (
              <div key={msg.id}>
                {showDateSep && (
                  <div className="flex justify-center mb-3">
                    <span className="rounded-full bg-secondary px-3 py-1 text-[10px] font-medium text-muted-foreground">{dateLabel}</span>
                  </div>
                )}
                <div className="flex justify-center">
                  {msg.type === "call" ? (
                    <span className="flex items-center gap-1.5 rounded-full bg-secondary px-4 py-1.5 text-xs text-muted-foreground">
                      {msg.callCallType === "video" ? <Video className="h-3 w-3" /> : <Phone className="h-3 w-3" />}
                      {msg.callCallType === "video" ? "Видеозвонок" : "Аудиозвонок"}
                      {msg.callDuration && <span>· {msg.callDuration}</span>}
                    </span>
                  ) : (
                    <span className="rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground">{msg.content}</span>
                  )}
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id}>
              {showDateSep && (
                <div className="flex justify-center mb-3">
                  <span className="rounded-full bg-secondary px-3 py-1 text-[10px] font-medium text-muted-foreground">{dateLabel}</span>
                </div>
              )}
              <div
                ref={(el) => {
                  if (el) messageRefs.current.set(msg.id, el);
                  else messageRefs.current.delete(msg.id);
                }}
                className={`flex animate-fade-in ${isOwn ? "justify-end" : "justify-start"} group`}
                onClick={(e) => { e.stopPropagation(); setActiveActionId(activeActionId === msg.id ? null : msg.id); }}
              >
                {/* Avatar for non-own messages in group chats */}
                {chat.type === "group" && !isOwn && (
                  <div className="flex-shrink-0 mr-2 self-end">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-[10px] font-medium text-foreground overflow-hidden">
                      {senderUser?.avatarUrl
                        ? <img src={senderUser.avatarUrl} alt={senderUser.displayName} className="h-full w-full object-cover" />
                        : senderUser?.displayName?.charAt(0) ?? "?"}
                    </div>
                  </div>
                )}
                <div className="relative max-w-[85%] sm:max-w-[70%]">
                  {/* Message actions */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className={`absolute -top-9 ${isOwn ? "right-0" : "left-0"} ${activeActionId === msg.id ? "flex" : "hidden group-hover:flex"} items-center gap-0.5 bg-card border border-border rounded-lg p-0.5 shadow-sm z-10`}
                  >
                    <button onClick={() => setReplyTo(msg)} className="h-6 w-6 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-secondary" title="Ответить">
                      <Reply className="h-3 w-3" />
                    </button>
                    <button onClick={() => handlePin(msg.id)} className="h-6 w-6 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-secondary" title={msg.pinned ? "Открепить" : "Закрепить"}>
                      <Pin className={`h-3 w-3 ${msg.pinned ? "text-primary" : ""}`} />
                    </button>
                    {isOwn && (
                      <>
                        <button onClick={() => setEditingMsg(msg)} className="h-6 w-6 flex items-center justify-center rounded text-muted-foreground hover:text-foreground hover:bg-secondary" title="Редактировать">
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button onClick={() => handleDelete(msg.id)} className="h-6 w-6 flex items-center justify-center rounded text-muted-foreground hover:text-destructive hover:bg-secondary" title="Удалить">
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </>
                    )}
                  </div>

                  <div className={`rounded-2xl px-4 py-2.5 transition-all duration-300 ${isOwn ? "bg-chat-own text-foreground rounded-br-md" : "bg-chat-other text-foreground rounded-bl-md"} ${msg.pinned && highlightedMsgId !== msg.id ? "ring-1 ring-primary/30" : ""} ${highlightedMsgId === msg.id ? "ring-[3px] ring-primary shadow-[0_0_0_6px_hsl(var(--primary)/0.18)] brightness-110" : ""}`}>
                    {chat.type === "group" && !isOwn && (
                      <p className="mb-1 text-xs font-medium text-primary">{getSenderName(msg.senderId)}</p>
                    )}

                    {repliedMsg && (
                      <div className="mb-2 rounded-lg bg-secondary/50 border-l-2 border-primary px-3 py-1.5">
                        <p className="text-[10px] font-medium text-primary">{getSenderName(repliedMsg.senderId)}</p>
                        <p className="text-xs text-muted-foreground truncate">{getMessageText(repliedMsg)}</p>
                      </div>
                    )}

                    {msg.type === "file" ? (
                      <AttachmentPreview
                        fileUrl={msg.fileUrl}
                        fileName={msg.fileName}
                        fileSize={msg.fileSize}
                        mimeType={msg.mimeType}
                      />
                    ) : (
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                    )}
                    <div className="flex items-center justify-end gap-1 mt-1">
                      {msg.edited && <span className="text-[10px] text-muted-foreground italic">ред.</span>}
                      {msg.pinned && <Pin className="h-2.5 w-2.5 text-primary" />}
                      <span className={`text-[10px] ${isOwn ? "text-foreground/50" : "text-muted-foreground"}`}>{msg.timestamp}</span>
                      <MessageStatus status={msg.status} isOwn={isOwn} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Reply / Edit bar */}
      {(replyTo || editingMsg) && (
        <div className="flex items-center gap-3 border-t border-border px-4 py-2 bg-secondary/30">
          <div className="flex-1 min-w-0">
            {replyTo && (
              <div className="flex items-center gap-2">
                <Reply className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-primary">{getSenderName(replyTo.senderId)}</p>
                  <p className="text-xs text-muted-foreground truncate">{getMessageText(replyTo)}</p>
                </div>
              </div>
            )}
            {editingMsg && (
              <div className="flex items-center gap-2">
                <Pencil className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                <p className="text-xs text-muted-foreground">Редактирование сообщения</p>
              </div>
            )}
          </div>
          <button onClick={() => { setReplyTo(null); cancelEdit(); }} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Upload progress bar */}
      {isUploading && (
        <div className="flex items-center gap-3 border-t border-border px-4 py-2 bg-secondary/30">
          <p className="text-xs text-muted-foreground flex-1 truncate">Загрузка файла...</p>
          <Progress value={uploadProgress} className="w-32 h-1.5" />
          <span className="text-xs text-muted-foreground w-8 text-right">{uploadProgress}%</span>
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSend} className="border-t border-border px-3 md:px-4 py-3">
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Прикрепить файл"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors flex-shrink-0"
          >
            <Paperclip className="h-4 w-4" />
          </button>
          <EmojiPicker onSelect={handleEmojiSelect} />
          <Input
            ref={inputRef}
            value={inputValue}
            onChange={(e) => { setInputValue(e.target.value); onTyping(); }}
            placeholder="Введите сообщение..."
            className="flex-1 bg-secondary border-0 text-sm"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
    {profileOpen && chat.type === "direct" && otherUser && (
      <ContactProfile
        user={otherUser}
        messagesCount={messages.length}
        onClose={() => setProfileOpen(false)}
        onStartCall={onStartCall}
      />
    )}
    {profileOpen && chat.type === "group" && (
      <GroupProfile
        chat={chat}
        users={users}
        currentUser={currentUser}
        onClose={() => setProfileOpen(false)}
      />
    )}
    </div>
  );
};

export default ChatWindow;
