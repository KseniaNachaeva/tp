import { X, Users } from "lucide-react";
import { Chat, User } from "@/types/messenger";

interface GroupProfileProps {
  chat: Chat;
  users: User[];
  currentUser: User;
  onClose: () => void;
}

const statusColor = (status: User["status"]) => {
  if (status === "online") return "bg-emerald-500";
  if (status === "away") return "bg-amber-400";
  return "bg-muted-foreground/40";
};

const statusLabel = (user: User) => {
  if (user.status === "online") return "В сети";
  if (user.status === "away") return user.lastSeen ? `Отошёл · ${user.lastSeen}` : "Отошёл";
  return user.lastSeen ? `Был(а) ${user.lastSeen}` : "Не в сети";
};

const GroupProfile = ({ chat, users, currentUser, onClose }: GroupProfileProps) => {
  const getParticipant = (id: string): User | undefined => {
    if (id === currentUser.id) return currentUser;
    return users.find((u) => u.id === id);
  };

  const participants = chat.participants
    .map(getParticipant)
    .filter((u): u is User => u !== undefined);

  const onlineCount = participants.filter((u) => u.status === "online").length;

  return (
    <div className="absolute inset-0 z-20 flex flex-col border-l border-border bg-card animate-slide-in overflow-y-auto sm:relative sm:inset-auto sm:z-auto sm:w-72 sm:flex-shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <span className="text-sm font-medium">Информация о группе</span>
        <button
          onClick={onClose}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Group avatar + name */}
      <div className="flex flex-col items-center gap-3 px-6 py-8 border-b border-border">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-secondary">
          <Users className="h-8 w-8 text-muted-foreground" />
        </div>
        <div className="text-center">
          <p className="text-base font-semibold">{chat.name}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {participants.length} участников · {onlineCount} в сети
          </p>
        </div>
      </div>

      {/* Members list */}
      <div className="px-4 py-4">
        <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider px-2 mb-3">
          Участники
        </p>
        <div className="space-y-1">
          {participants.map((user) => {
            const isCurrentUser = user.id === currentUser.id;
            return (
              <div
                key={user.id}
                className="flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-secondary/50 transition-colors"
              >
                <div className="relative flex-shrink-0">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-sm font-medium text-foreground overflow-hidden">
                    {user.avatarUrl
                      ? <img src={user.avatarUrl} alt={user.displayName} className="h-full w-full object-cover" />
                      : user.displayName.charAt(0)}
                  </div>
                  <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card ${statusColor(user.status)}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {user.displayName}
                    {isCurrentUser && (
                      <span className="ml-1.5 text-[10px] font-normal text-muted-foreground">(вы)</span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{statusLabel(user)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default GroupProfile;
