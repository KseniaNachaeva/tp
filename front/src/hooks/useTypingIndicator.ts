
import { useRef, useCallback } from "react";
import { useChatStore } from "@/store/chatStore";
import { stompSend } from "@/lib/stompClient";

const STOP_DELAY_MS = 300;

export const useTypingIndicator = (chatId: string, currentUserId: string) => {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTypingRef = useRef(false);
  const setUserTyping = useChatStore((s) => s.setUserTyping);

  const onTyping = useCallback(() => {
    // Локально:
    setUserTyping(chatId, currentUserId, true);

    // Отправляем на сервер только при изменении статуса:
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      stompSend(`/app/rooms/${chatId}/typing`, {
        userId: currentUserId,
        isTyping: true,
      });
    }

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      isTypingRef.current = false;
      setUserTyping(chatId, currentUserId, false);
      stompSend(`/app/rooms/${chatId}/typing`, {
        userId: currentUserId,
        isTyping: false,
      });
    }, STOP_DELAY_MS);
  }, [chatId, currentUserId, setUserTyping]);

  const stopTyping = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    isTypingRef.current = false;
    setUserTyping(chatId, currentUserId, false);
    stompSend(`/app/rooms/${chatId}/typing`, {
      userId: currentUserId,
      isTyping: false,
    });
  }, [chatId, currentUserId, setUserTyping]);

  return { onTyping, stopTyping };
};
