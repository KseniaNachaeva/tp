import { Lock } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";

const EmptyChat = () => {
  const { theme } = useTheme();
  const logo = theme === "dark" ? "/ghost_w.png" : "/ghost_b.png";

  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4 text-center animate-fade-in">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl overflow-hidden border border-primary/10 opacity-60">
          <img src={logo} alt="GhostChat" className="h-full w-full object-cover" />
        </div>
        <div>
          <h2 className="text-lg font-medium text-foreground/80">GhostChat</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Выберите чат для начала общения
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground/60">
          <Lock className="h-3 w-3" />
          <span>Все сообщения зашифрованы</span>
        </div>
      </div>
    </div>
  );
};

export default EmptyChat;
