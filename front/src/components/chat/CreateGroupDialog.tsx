import { useState } from "react";
import { Users, Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { User } from "@/types/messenger";

interface CreateGroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  users: User[];
  currentUserId: string;
  onCreate: (name: string, participantIds: string[]) => void;
}

const CreateGroupDialog = ({ open, onOpenChange, users, currentUserId, onCreate }: CreateGroupDialogProps) => {
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  const availableUsers = users.filter((u) => u.id !== currentUserId);

  const filteredUsers = availableUsers.filter((u) => {
    const q = search.toLowerCase();
    if (!q) return true;
    const normalized = q.startsWith("@") ? q.slice(1) : q;
    return u.displayName.toLowerCase().includes(q) || u.username.toLowerCase().includes(normalized);
  });

  const toggleUser = (id: string) => {
    setSelected((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]);
  };

  const handleCreate = () => {
    if (!name.trim() || selected.length === 0) return;
    onCreate(name.trim(), selected);
    setName("");
    setSelected([]);
    setSearch("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) { setName(""); setSelected([]); setSearch(""); } onOpenChange(v); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Новый групповой чат
          </DialogTitle>
          <DialogDescription>Введите название и выберите участников</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="group-name">Название</Label>
            <Input
              id="group-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Название группы..."
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label>Участники ({selected.length})</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Имя или @никнейм..."
                className="pl-9"
              />
            </div>
            <div className="max-h-48 overflow-y-auto space-y-1 rounded-md border border-border p-2">
              {filteredUsers.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted-foreground">Пользователи не найдены</p>
              ) : filteredUsers.map((user) => (
                <label
                  key={user.id}
                  className="flex items-center gap-3 rounded-md px-2 py-2 cursor-pointer hover:bg-secondary/50 transition-colors"
                >
                  <Checkbox
                    checked={selected.includes(user.id)}
                    onCheckedChange={() => toggleUser(user.id)}
                  />
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-xs font-medium text-foreground">
                    {user.displayName.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{user.displayName}</p>
                    <p className="text-xs text-muted-foreground">@{user.username}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => { setName(""); setSelected([]); setSearch(""); onOpenChange(false); }}>Отмена</Button>
          <Button onClick={handleCreate} disabled={!name.trim() || selected.length === 0}>
            Создать
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateGroupDialog;
