import { Phone, PhoneOff, Video } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useChatStore } from "@/store/chatStore";

interface IncomingCallDialogProps {
  onAccept: (callType: "audio" | "video") => void;
  onDecline: () => void;
}

const IncomingCallDialog = ({ onAccept, onDecline }: IncomingCallDialogProps) => {
  const incomingCall = useChatStore((s) => s.incomingCall);

  if (!incomingCall) return null;

  return (
    <Dialog open onOpenChange={onDecline}>
      <DialogContent
        className="sm:max-w-xs text-center"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={onDecline}
      >
        {/* Avatar */}
        <div className="flex flex-col items-center gap-4 pt-2">
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/20 text-3xl font-semibold text-primary overflow-hidden animate-pulse">
              {incomingCall.fromAvatarUrl
                ? <img src={incomingCall.fromAvatarUrl} alt={incomingCall.fromName} className="h-full w-full object-cover" />
                : incomingCall.fromName.charAt(0)}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full border-2 border-card bg-emerald-500" />
          </div>

          <div>
            <p className="text-base font-semibold">{incomingCall.fromName}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {incomingCall.callType === "video" ? "Входящий видеозвонок" : "Входящий аудиозвонок"}
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-center gap-4 pb-2">
          {/* Decline */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              onClick={onDecline}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-lg hover:bg-destructive/90 transition-colors"
            >
              <PhoneOff className="h-6 w-6" />
            </button>
            <span className="text-[10px] text-muted-foreground">Отклонить</span>
          </div>

          {/* Accept audio */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              onClick={() => onAccept("audio")}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg hover:bg-emerald-600 transition-colors"
            >
              <Phone className="h-6 w-6" />
            </button>
            <span className="text-[10px] text-muted-foreground">Аудио</span>
          </div>

          {/* Accept video */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              onClick={() => onAccept("video")}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-colors"
            >
              <Video className="h-6 w-6" />
            </button>
            <span className="text-[10px] text-muted-foreground">Видео</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default IncomingCallDialog;
