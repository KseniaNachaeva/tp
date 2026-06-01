import { useState } from "react";
import { Search, MessageSquare } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { User, Chat } from "@/types/messenger";

interface NewChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  users: User[];
  currentUserId: string;
  existingChats: Chat[];
  onSelectUser: (userId: string) => void;
}

const statusColors: Record<string, string> = {
  online: "bg-online",
  away: "bg-yellow-400",
  offline: "bg-offline",
};

const statusLabels: Record<string, string> = {
  online: "В сети",
  away: "Отошёл",
  offline: "Не в сети",
};

const NewChatDialog = ({ open, onOpenChange, users, currentUserId, existingChats, onSelectUser }: NewChatDialogProps) => {
  const [search, setSearch] = useState("");

  const availableUsers = users.filter((u) => u.id !== currentUserId);

  const filtered = availableUsers.filter((u) => {
    const q = search.toLowerCase();
    if (!q) return true;
    const normalized = q.startsWith("@") ? q.slice(1) : q;
    return (
      u.displayName.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(normalized)
    );
  });

  const handleSelect = (userId: string) => {
    onSelectUser(userId);
    setSearch("");
    onOpenChange(false);
  };

  const getExistingChat = (userId: string) =>
    existingChats.find(
      (c) => c.type === "direct" && c.participants.includes(userId) && c.participants.includes(currentUserId)
    );

  return (
    <Dialog open={open} onOpenChange={(v) => { setSearch(""); onOpenChange(v); }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            Новый чат
          </DialogTitle>
          <DialogDescription>
            Найдите пользователя по имени или @никнейму
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Имя или @никнейм..."
            className="pl-9"
            autoFocus
          />
        </div>

        <div className="max-h-80 overflow-y-auto rounded-md border border-border divide-y divide-border">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 gap-2 text-center px-6">
              <Search className="h-8 w-8 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">Пользователи не найдены</p>
            </div>
          ) : (
            filtered.map((user) => {
              const existing = getExistingChat(user.id);
              return (
                <button
                  key={user.id}
                  onClick={() => handleSelect(user.id)}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-secondary/50 transition-colors"
                >
                  <div className="relative flex-shrink-0">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      {user.displayName.charAt(0)}
                    </div>
                    <span className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-card ${statusColors[user.status]}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{user.displayName}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-muted-foreground">@{user.username}</span>
                      <span className="text-xs text-muted-foreground/60">·</span>
                      <span className="text-xs text-muted-foreground/70">{statusLabels[user.status]}</span>
                    </div>
                  </div>
                  {existing && (
                    <span className="text-[10px] text-muted-foreground bg-secondary px-2 py-0.5 rounded-full flex-shrink-0">
                      открыть
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NewChatDialog;
