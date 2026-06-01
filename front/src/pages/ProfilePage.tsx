import { useState, useRef } from "react";
import { ArrowLeft, Camera, Bell, Monitor, Save, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { loadProfile, saveProfile } from "@/hooks/use-profile";
import { toast } from "sonner";

const ProfilePage = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const authUser = useAuthStore((s) => s.currentUser)!;

  const saved = loadProfile(authUser.username);

  const [displayName, setDisplayName] = useState(saved.displayName ?? authUser.displayName);
  const [description, setDescription] = useState(saved.description ?? "");
  const [avatarUrl, setAvatarUrl] = useState(saved.avatarUrl ?? authUser.avatarUrl ?? "");
  const [isDirty, setIsDirty] = useState(false);

  const markDirty = () => setIsDirty(true);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setAvatarUrl(ev.target?.result as string);
      markDirty();
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleRemovePhoto = () => {
    setAvatarUrl("");
    markDirty();
  };

  const handleSave = () => {
    if (!displayName.trim()) {
      toast.error("Имя не может быть пустым");
      return;
    }
    saveProfile(authUser.username, {
      displayName: displayName.trim(),
      description,
      avatarUrl,
    });
    setIsDirty(false);
    toast.success("Профиль сохранён");
  };

  return (
    <div className="flex min-h-screen bg-background">
      <div className="mx-auto w-full max-w-lg px-4 py-8 animate-fade-in">
        {/* Header */}
        <div className="mb-8 flex items-center gap-3">
          <button
            onClick={() => navigate("/chat")}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h1 className="text-lg font-semibold">Профиль</h1>
        </div>

        {/* Avatar */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="relative group">
            <div
              className="flex h-24 w-24 items-center justify-center rounded-full bg-primary/10 border-2 border-primary/20 text-3xl font-semibold text-primary overflow-hidden cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt="Фото профиля" className="h-full w-full object-cover" />
              ) : (
                displayName.charAt(0).toUpperCase()
              )}
            </div>

            {/* Hover overlay */}
            <div
              className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera className="h-6 w-6 text-white" />
            </div>

            {/* Remove photo button */}
            {avatarUrl && (
              <button
                onClick={handleRemovePhoto}
                className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-md hover:bg-destructive/90 transition-colors"
                title="Удалить фото"
              >
                <X className="h-3 w-3" />
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse-dot" />
            <span className="text-sm text-muted-foreground">В сети</span>
          </div>
        </div>

        {/* Form */}
        <div className="space-y-6">
          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">Отображаемое имя</Label>
            <Input
              value={displayName}
              onChange={(e) => { setDisplayName(e.target.value); markDirty(); }}
              className="bg-secondary border-border"
              placeholder="Ваше имя"
            />
            <p className="text-[11px] text-muted-foreground">
              Синхронизируется с Active Directory
            </p>
          </div>

          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">Имя пользователя</Label>
            <Input
              value={authUser.username}
              disabled
              className="bg-secondary/50 border-border text-muted-foreground"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm text-muted-foreground">О себе</Label>
            <Textarea
              value={description}
              onChange={(e) => { setDescription(e.target.value); markDirty(); }}
              placeholder="Напишите несколько слов о себе..."
              className="bg-secondary border-border resize-none text-sm"
              rows={3}
              maxLength={200}
            />
            <p className="text-right text-[11px] text-muted-foreground">{description.length}/200</p>
          </div>

          <Separator className="bg-border" />

          {/* Notifications */}
          <div>
            <h2 className="mb-4 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Bell className="h-4 w-4" />
              Уведомления
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg bg-secondary p-3">
                <span className="text-sm">Звуковые уведомления</span>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between rounded-lg bg-secondary p-3">
                <span className="text-sm">Уведомления на рабочем столе</span>
                <Switch defaultChecked />
              </div>
            </div>
          </div>

          <Separator className="bg-border" />

          {/* System info */}
          <div>
            <h2 className="mb-4 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Monitor className="h-4 w-4" />
              Система
            </h2>
            <div className="space-y-2 rounded-lg bg-secondary p-3 text-xs text-muted-foreground">
              <div className="flex justify-between">
                <span>Версия клиента</span>
                <span>1.0.0-beta</span>
              </div>
              <div className="flex justify-between">
                <span>Шифрование</span>
                <span className="text-primary">AES-256-GCM</span>
              </div>
              <div className="flex justify-between">
                <span>Протокол</span>
                <span>STOMP/WebSocket</span>
              </div>
              <div className="flex justify-between">
                <span>Сервер</span>
                <span>192.168.1.100:8443</span>
              </div>
            </div>
          </div>

          <Button
            onClick={handleSave}
            disabled={!isDirty}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
          >
            <Save className="mr-2 h-4 w-4" />
            Сохранить изменения
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
