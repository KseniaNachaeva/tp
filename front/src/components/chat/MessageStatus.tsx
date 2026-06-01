import { Check, CheckCheck } from "lucide-react";

interface MessageStatusProps {
  status?: "sent" | "delivered" | "read";
  isOwn: boolean;
}

const MessageStatus = ({ status, isOwn }: MessageStatusProps) => {
  if (!isOwn || !status) return null;

  return (
    <span className="inline-flex ml-1">
      {status === "sent" && <Check className="h-3 w-3 text-muted-foreground" />}
      {status === "delivered" && <CheckCheck className="h-3 w-3 text-muted-foreground" />}
      {status === "read" && <CheckCheck className="h-3 w-3 text-primary" />}
    </span>
  );
};

export default MessageStatus;
