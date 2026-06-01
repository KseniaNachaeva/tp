import { Search, Users, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ThemeToggle from "@/components/ThemeToggle";
import { Chat, User as UserType } from "@/types/messenger";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/hooks/use-theme";
import { loadProfile } from "@/hooks/use-profile";

interface ChatSidebarProps {
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  currentUser: UserType;
  users: UserType[];
  onCreateGroup?: () => void;
  onNewChat?: () => void;
}

const ChatSidebar = ({
  chats, activeChatId, onSelectChat, searchQuery, onSearchChange, currentUser,
  onCreateGroup, onNewChat,
}: ChatSidebarProps) => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const logo = theme === "dark" ? "/ghost_w.png" : "/ghost_b.png";
  const savedProfile = loadProfile(currentUser.username);
  const profileName = savedProfile.displayName ?? currentUser.displayName;
  const profileAvatar = savedProfile.avatarUrl ?? currentUser.avatarUrl ?? "";

  return (
    <div className="flex h-full w-full md:w-80 flex-col border-r border-border bg-card">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <img src={logo} alt="GhostChat" className="h-6 w-6 rounded-md object-cover" />
          <span className="font-semibold text-sm">GhostChat</span>
        </div>
        <ThemeToggle />
      </div>

      {/* Search + action buttons */}
      <div className="px-3 py-2 flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Поиск по имени или @никнейму..."
            className="bg-secondary border-0 pl-9 text-sm placeholder:text-muted-foreground/60"
          />
        </div>
        {onNewChat && (
          <button
            onClick={onNewChat}
            title="Новый личный чат"
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
          >
            <UserPlus className="h-4 w-4" />
          </button>
        )}
        {onCreateGroup && (
          <button
            onClick={onCreateGroup}
            title="Создать групповой чат"
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
          >
            <Users className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Chat list */}
      <div className="flex-1 overflow-y-auto">
        {chats.map((chat) => {
          const lastMsgPreview =
            chat.lastMessage?.type === "file" ? `📎 ${chat.lastMessage.fileName}`
            : chat.lastMessage?.type === "call" ? (chat.lastMessage.callCallType === "video" ? "📹 Видеозвонок" : "📞 Аудиозвонок")
            : chat.lastMessage?.content;

          return (
            <button
              key={chat.id}
              onClick={() => onSelectChat(chat.id)}
              className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                activeChatId === chat.id
                  ? "bg-primary/10 border-l-2 border-l-primary"
                  : "hover:bg-secondary/50 border-l-2 border-l-transparent"
              }`}
            >
              <div className="relative flex-shrink-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-sm font-medium text-foreground">
                  {chat.type === "group" ? (
                    <Users className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    chat.name.charAt(0)
                  )}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium truncate">{chat.name}</span>
                  <span className="text-xs text-muted-foreground flex-shrink-0">
                    {chat.lastMessage?.timestamp}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-0.5">
                  <p className="text-xs text-muted-foreground truncate max-w-[160px]">
                    {lastMsgPreview}
                  </p>
                  {chat.unreadCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-semibold text-primary-foreground">
                      {chat.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Current user */}
      <button onClick={() => navigate("/profile")} className="w-full border-t border-border px-4 py-3 text-left hover:bg-secondary/50 transition-colors">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary overflow-hidden">
              {profileAvatar
                ? <img src={profileAvatar} alt="avatar" className="h-full w-full object-cover" />
                : profileName.charAt(0).toUpperCase()
              }
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card bg-online" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{profileName}</p>
            <p className="text-xs text-muted-foreground">@{currentUser.username}</p>
          </div>
        </div>
      </button>
    </div>
  );
};

export default ChatSidebar;
