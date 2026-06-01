import { Phone, Video, PhoneIncoming, PhoneOutgoing, PhoneMissed, PhoneCall } from "lucide-react";
import { CallRecord, User, CallDirection, CallStatus } from "@/types/messenger";

interface CallsDetailViewProps {
  calls: CallRecord[];
  selectedCallId: string | null;
  users: User[];
  currentUser: User;
  onStartCall: (userId: string, callType: "audio" | "video") => void;
}

const directionIcon = (direction: CallDirection, status: CallStatus) => {
  if (status === "missed" || status === "declined") {
    return <PhoneMissed className="h-4 w-4 text-destructive" />;
  }
  if (direction === "incoming") {
    return <PhoneIncoming className="h-4 w-4 text-emerald-500" />;
  }
  return <PhoneOutgoing className="h-4 w-4 text-primary" />;
};

const statusLabel = (direction: CallDirection, status: CallStatus) => {
  if (status === "missed") return "Пропущен";
  if (status === "declined") return "Отклонён";
  return direction === "incoming" ? "Входящий" : "Исходящий";
};

const statusColor = (status: CallStatus) => {
  if (status === "missed" || status === "declined") return "text-destructive";
  return "text-muted-foreground";
};

const CallsDetailView = ({ calls, selectedCallId, users, onStartCall }: CallsDetailViewProps) => {
  const selectedCall = calls.find((c) => c.id === selectedCallId);
  const participant = selectedCall ? users.find((u) => u.id === selectedCall.participantId) : null;

  if (!selectedCall || !participant) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-background text-center px-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
          <PhoneCall className="h-7 w-7 text-muted-foreground" />
        </div>
        <div>
          <p className="text-sm font-medium">История звонков</p>
          <p className="text-xs text-muted-foreground mt-1">Выберите звонок из списка, чтобы просмотреть детали</p>
        </div>
      </div>
    );
  }

  const contactCalls = calls.filter((c) => c.participantId === participant.id);

  const statusDot =
    participant.status === "online" ? "bg-emerald-500"
    : participant.status === "away" ? "bg-amber-400"
    : "bg-muted-foreground/40";

  return (
    <div className="flex flex-1 flex-col bg-background">
      {/* Contact header */}
      <div className="flex flex-col items-center gap-3 border-b border-border px-6 py-8">
        <div className="relative">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-secondary text-2xl font-semibold text-foreground">
            {participant.displayName.charAt(0)}
          </div>
          <span className={`absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-2 border-background ${statusDot}`} />
        </div>
        <div className="text-center">
          <p className="text-base font-semibold">{participant.displayName}</p>
          <p className="text-xs text-muted-foreground">@{participant.username}</p>
        </div>

        {/* Call action buttons */}
        <div className="flex items-center gap-3 mt-1">
          <button
            onClick={() => onStartCall(participant.id, "audio")}
            className="flex items-center gap-2 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary px-4 py-2 text-sm font-medium transition-colors"
          >
            <Phone className="h-4 w-4" />
            Позвонить
          </button>
          <button
            onClick={() => onStartCall(participant.id, "video")}
            className="flex items-center gap-2 rounded-xl bg-secondary hover:bg-secondary/80 text-foreground px-4 py-2 text-sm font-medium transition-colors"
          >
            <Video className="h-4 w-4" />
            Видео
          </button>
        </div>
      </div>

      {/* Call details — the selected call */}
      <div className="border-b border-border px-6 py-4">
        <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-3">Этот звонок</p>
        <div className="flex items-center gap-3 rounded-xl bg-secondary/50 px-4 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-card">
            {directionIcon(selectedCall.direction, selectedCall.status)}
          </div>
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-medium ${selectedCall.status === "missed" || selectedCall.status === "declined" ? "text-destructive" : "text-foreground"}`}>
              {statusLabel(selectedCall.direction, selectedCall.status)}
              {selectedCall.callType === "video" && (
                <span className="ml-1.5 text-[10px] font-normal text-muted-foreground">(видео)</span>
              )}
            </p>
            <p className={`text-xs ${statusColor(selectedCall.status)}`}>
              {selectedCall.timestamp}
              {selectedCall.duration && ` · ${selectedCall.duration}`}
            </p>
          </div>
        </div>
      </div>

      {/* All calls with this contact */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-3">
          Все звонки с {participant.displayName.split(" ")[0]}
        </p>
        <div className="flex flex-col gap-1">
          {contactCalls.map((call) => (
            <div key={call.id} className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-secondary/50 transition-colors">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary flex-shrink-0">
                {directionIcon(call.direction, call.status)}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-medium ${call.status === "missed" || call.status === "declined" ? "text-destructive" : "text-foreground"}`}>
                  {statusLabel(call.direction, call.status)}
                  {call.callType === "video" && <Video className="inline h-2.5 w-2.5 ml-1 text-muted-foreground" />}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-[10px] text-muted-foreground">{call.timestamp}</p>
                {call.duration && <p className="text-[10px] text-muted-foreground">{call.duration}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CallsDetailView;
