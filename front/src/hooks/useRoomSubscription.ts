
import { useEffect } from "react";
import { stompSubscribe } from "@/lib/stompClient";
import { useChatStore } from "@/store/chatStore";
import { Message } from "@/types/messenger";

export const useRoomSubscription = (roomId: string | null) => {
  const addMessage = useChatStore((s) => s.addMessage);
  const updateMessage = useChatStore((s) => s.updateMessage);
  const setUserTyping = useChatStore((s) => s.setUserTyping);

  useEffect(() => {
    if (!roomId) return;

    const unsubMessages = stompSubscribe(
      `/topic/room.${roomId}`,
      (frame) => {
        const msg: Message = JSON.parse(frame.body);
        addMessage(roomId, msg);
      }
    );

    const unsubTyping = stompSubscribe(
      `/topic/room.${roomId}.typing`,
      (frame) => {
        const { userId, isTyping } = JSON.parse(frame.body);
        setUserTyping(roomId, userId, isTyping);
      }
    );

    const unsubRead = stompSubscribe(
      `/topic/room.${roomId}.read`,
      (frame) => {
        const { messageId } = JSON.parse(frame.body);
        updateMessage(roomId, messageId, { status: "read" });
      }
    );

    return () => {
      unsubMessages();
      unsubTyping();
      unsubRead();
    };
  }, [roomId, addMessage, updateMessage, setUserTyping]);
};