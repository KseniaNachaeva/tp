import { X, Phone, Video, Mail, Clock, MessageSquare } from "lucide-react";
import { User } from "@/types/messenger";

interface ContactProfileProps {
  user: User;
  messagesCount: number;
  onClose: () => void;
  onStartCall?: (callType: "audio" | "video", userId?: string) => void;
}

const statusLabel = (user: User) => {
  if (user.status === "online") return "В сети";
  if (user.status === "away") return user.lastSeen ? `Отошёл · ${user.lastSeen}` : "Отошёл";
  return user.lastSeen ? `Был(а) ${user.lastSeen}` : "Не в сети";
};

const statusColor = (status: User["status"]) => {
  if (status === "online") return "bg-emerald-500";
  if (status === "away") return "bg-amber-400";
  return "bg-muted-foreground/40";
};

const ContactProfile = ({ user, messagesCount, onClose, onStartCall }: ContactProfileProps) => {
  return (
    <div className="absolute inset-0 z-20 flex flex-col border-l border-border bg-card animate-slide-in overflow-y-auto sm:relative sm:inset-auto sm:z-auto sm:w-72 sm:flex-shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <span className="text-sm font-medium">Профиль</span>
        <button
          onClick={onClose}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Avatar + name */}
      <div className="flex flex-col items-center gap-3 px-6 py-8 border-b border-border">
        <div className="relative">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-secondary text-2xl font-semibold text-foreground">
            {user.displayName.charAt(0)}
          </div>
          <span className={`absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-card ${statusColor(user.status)}`} />
        </div>
        <div className="text-center">
          <p className="text-base font-semibold">{user.displayName}</p>
          <p className="text-xs text-muted-foreground mt-0.5">@{user.username}</p>
          <div className="flex items-center justify-center gap-1.5 mt-1.5">
            <span className={`h-1.5 w-1.5 rounded-full ${statusColor(user.status)}`} />
            <span className="text-xs text-muted-foreground">{statusLabel(user)}</span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 mt-1">
          <button
            onClick={() => onStartCall?.("audio", user.id)}
            disabled={!onStartCall}
            className="flex flex-col items-center gap-1 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary px-4 py-2.5 transition-colors disabled:opacity-40"
          >
            <Phone className="h-4 w-4" />
            <span className="text-[10px] font-medium">Звонок</span>
          </button>
          <button
            onClick={() => onStartCall?.("video", user.id)}
            disabled={!onStartCall}
            className="flex flex-col items-center gap-1 rounded-xl bg-secondary hover:bg-secondary/80 text-foreground px-4 py-2.5 transition-colors disabled:opacity-40"
          >
            <Video className="h-4 w-4" />
            <span className="text-[10px] font-medium">Видео</span>
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="px-4 py-4 space-y-1">
        <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider px-2 mb-2">Информация</p>

        <div className="flex items-center gap-3 rounded-lg px-2 py-2.5">
          <Mail className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <div>
            <p className="text-xs text-muted-foreground">Имя пользователя</p>
            <p className="text-sm">@{user.username}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg px-2 py-2.5">
          <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <div>
            <p className="text-xs text-muted-foreground">Последняя активность</p>
            <p className="text-sm">
              {user.status === "online" ? "Сейчас в сети" : user.lastSeen ?? "Неизвестно"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg px-2 py-2.5">
          <MessageSquare className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <div>
            <p className="text-xs text-muted-foreground">Сообщений в переписке</p>
            <p className="text-sm">{messagesCount}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactProfile;
