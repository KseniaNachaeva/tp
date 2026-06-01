import { useState, useRef, useCallback } from "react";
import { stompSend, stompSubscribe } from "@/lib/stompClient";
import { toast } from "sonner";

const buildIceServers = (): RTCIceServer[] => {
  const servers: RTCIceServer[] = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ];
  const coturnUrl = import.meta.env.VITE_COTURN_URL;
  if (coturnUrl) {
    servers.push({
      urls: coturnUrl,
      username: import.meta.env.VITE_COTURN_USERNAME ?? "",
      credential: import.meta.env.VITE_COTURN_CREDENTIAL ?? "",
    });
  }
  return servers;
};

const ICE_SERVERS = buildIceServers();

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export type CallState = "idle" | "calling" | "active" | "ended";

export interface UseP2PCallReturn {
  callState: CallState;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  isMuted: boolean;
  isVideoOff: boolean;
  startCall: (callType: "audio" | "video", targetUserId: string) => Promise<void>;
  acceptCall: (offer: RTCSessionDescriptionInit, callType: "audio" | "video") => Promise<RTCSessionDescriptionInit | null>;
  hangUp: () => void;
  toggleMute: () => void;
  toggleVideo: () => void;
  addIceCandidate: (candidate: RTCIceCandidateInit) => Promise<void>;
}

export const useP2PCall = (currentUserId?: string): UseP2PCallReturn => {
  const [callState, setCallState] = useState<CallState>("idle");
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const unsubscribeSignalingRef = useRef<(() => void) | null>(null);
  const targetUserIdRef = useRef<string>("unknown");

  const cleanup = useCallback(() => {
    pcRef.current?.close();
    pcRef.current = null;
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    setLocalStream(null);
    setRemoteStream(null);
    // Отписываемся от сигнального канала:
    unsubscribeSignalingRef.current?.();
    unsubscribeSignalingRef.current = null;
  }, []);

  const createPC = useCallback((targetUserId: string): RTCPeerConnection => {
    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

    // Получаем удалённый стрим:
    pc.ontrack = (e) => {
      if (e.streams[0]) setRemoteStream(e.streams[0]);
    };

    // Отправляем ICE кандидатов собеседнику:
    pc.onicecandidate = (e) => {
      if (!e.candidate) return;
      if (USE_MOCK) {
        console.log("[P2P] ICE candidate (mock):", e.candidate.type);
        return;
      }
      stompSend("/app/call/ice", {
        candidate: e.candidate,
        targetUserId,
      });
    };

    // Логируем смену состояния ICE:
    pc.oniceconnectionstatechange = () => {
      console.log("[P2P] ICE state:", pc.iceConnectionState);
      if (pc.iceConnectionState === "connected") {
        setCallState("active");
      }
      if (
        pc.iceConnectionState === "failed" ||
        pc.iceConnectionState === "disconnected"
      ) {
        toast.error("Соединение прервано");
        cleanup();
        setCallState("ended");
        setTimeout(() => setCallState("idle"), 300);
      }
    };

    pcRef.current = pc;
    return pc;
  }, [cleanup]);

  // Подписка на сигнальные сообщения от собеседника:
  const subscribeToSignaling = useCallback((targetUserId: string) => {
    if (USE_MOCK || !currentUserId) return;

    // Слушаем answer от собеседника (когда мы звоним):
    const unsubAnswer = stompSubscribe(
      `/topic/call.${currentUserId}.answer`,
      async (frame) => {
        const { answer } = JSON.parse(frame.body);
        if (!pcRef.current) return;
        await pcRef.current.setRemoteDescription(
          new RTCSessionDescription(answer)
        );
        console.log("[P2P] Remote answer установлен");
      }
    );

    // Слушаем ICE кандидатов от собеседника:
    const unsubIce = stompSubscribe(
      `/topic/call.${currentUserId}.ice`,
      async (frame) => {
        const { candidate } = JSON.parse(frame.body);
        if (!pcRef.current || !candidate) return;
        await pcRef.current.addIceCandidate(
          new RTCIceCandidate(candidate)
        );
        console.log("[P2P] ICE candidate добавлен от", targetUserId);
      }
    );

    // Слушаем завершение звонка собеседником:
    const unsubHangup = stompSubscribe(
      `/topic/call.${currentUserId}.hangup`,
      () => {
        toast("Собеседник завершил звонок");
        cleanup();
        setCallState("ended");
        setTimeout(() => setCallState("idle"), 300);
      }
    );

    unsubscribeSignalingRef.current = () => {
      unsubAnswer();
      unsubIce();
      unsubHangup();
    };
  }, [currentUserId, cleanup]);

  const startCall = useCallback(async (
    callType: "audio" | "video",
    targetUserId: string,
  ) => {
    targetUserIdRef.current = targetUserId;
    setCallState("calling");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: callType === "video",
      });
      localStreamRef.current = stream;
      setLocalStream(stream);
      setIsVideoOff(stream.getVideoTracks().length === 0);

      const pc = createPC(targetUserId);
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      if (USE_MOCK) {
        console.log("[P2P] Mock режим — offer создан:", offer.type);
        setCallState("active");
        return;
      }

      // Подписываемся на ответ до отправки offer:
      subscribeToSignaling(targetUserId);

      // Отправляем offer собеседнику:
      stompSend("/app/call/offer", {
        offer,
        targetUserId,
        callType,
      });

      console.log("[P2P] Offer отправлен пользователю:", targetUserId);
      // callState станет "active" в oniceconnectionstatechange → "connected"

    } catch (err) {
      console.error("[P2P] startCall error:", err);
      handleMediaError(err);
      cleanup();
      setCallState("idle");
    }
  }, [createPC, subscribeToSignaling, cleanup]);

  const acceptCall = useCallback(async (
    offer: RTCSessionDescriptionInit,
    callType: "audio" | "video",
    targetUserId = "unknown",
  ): Promise<RTCSessionDescriptionInit | null> => {
    targetUserIdRef.current = targetUserId;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: callType === "video",
      });
      localStreamRef.current = stream;
      setLocalStream(stream);

      const pc = createPC(targetUserId);
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      if (USE_MOCK) {
        console.log("[P2P] Mock режим — answer создан:", answer.type);
        setCallState("active");
        return answer;
      }

      // Подписываемся на ICE от звонящего:
      subscribeToSignaling(targetUserId);

      // Отправляем answer звонящему:
      stompSend("/app/call/answer", {
        answer,
        targetUserId,
      });

      console.log("[P2P] Answer отправлен пользователю:", targetUserId);
      return answer;

    } catch (err) {
      console.error("[P2P] acceptCall error:", err);
      handleMediaError(err);
      return null;
    }
  }, [createPC, subscribeToSignaling]);

  const hangUp = useCallback(() => {
    if (!USE_MOCK) {
      stompSend("/app/call/hangup", {
        targetUserId: targetUserIdRef.current,
      });
    }
    cleanup();
    setCallState("ended");
    setTimeout(() => setCallState("idle"), 300);
  }, [cleanup]);

  const toggleMute = useCallback(() => {
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setIsMuted(!track.enabled);
  }, []);

  const toggleVideo = useCallback(async () => {
    const existingTrack = localStreamRef.current?.getVideoTracks()[0];

    if (existingTrack) {
      existingTrack.stop();
      localStreamRef.current?.removeTrack(existingTrack);
      setLocalStream(
        localStreamRef.current
          ? new MediaStream(localStreamRef.current.getTracks())
          : null
      );
      setIsVideoOff(true);
    } else {
      try {
        const videoStream = await navigator.mediaDevices.getUserMedia({ video: true });
        const videoTrack = videoStream.getVideoTracks()[0];
        if (localStreamRef.current) {
          localStreamRef.current.addTrack(videoTrack);
          setLocalStream(new MediaStream(localStreamRef.current.getTracks()));
        }
        setIsVideoOff(false);

        if (!USE_MOCK && pcRef.current) {
          // Renegotiation — добавляем трек в соединение:
          pcRef.current.addTrack(videoTrack, localStreamRef.current!);
          const offer = await pcRef.current.createOffer();
          await pcRef.current.setLocalDescription(offer);
          stompSend("/app/call/renegotiate", { offer });
        }
      } catch (err) {
        console.error("[P2P] Failed to get video track:", err);
        toast.error("Не удалось включить камеру");
      }
    }
  }, []);

  // Добавить ICE кандидата вручную (вызывается из STOMP подписки):
  const addIceCandidate = useCallback(async (candidate: RTCIceCandidateInit) => {
    if (!pcRef.current) {
      console.warn("[P2P] addIceCandidate: нет активного соединения");
      return;
    }
    await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
  }, []);

  return {
    callState,
    localStream,
    remoteStream,
    isMuted,
    isVideoOff,
    startCall,
    acceptCall,
    hangUp,
    toggleMute,
    toggleVideo,
    addIceCandidate,
  };
};

// Утилита обработки ошибок медиа:
const handleMediaError = (err: unknown): void => {
  if (!(err instanceof DOMException)) {
    toast.error("Ошибка при подключении к звонку");
    return;
  }
  switch (err.name) {
    case "NotAllowedError":
      toast.error("Нет доступа к камере/микрофону", {
        description: "Разрешите доступ в настройках браузера",
      });
      break;
    case "NotFoundError":
      toast.error("Камера или микрофон не найдены");
      break;
    case "NotReadableError":
      toast.error("Устройство занято другим приложением");
      break;
    default:
      toast.error(`Ошибка медиа: ${err.message}`);
  }
};