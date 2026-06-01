import { useState, useRef, useCallback } from "react";
import {
  Room,
  RoomEvent,
  RemoteParticipant,
  RemoteTrack,
  RemoteTrackPublication,
  LocalVideoTrack,
  LocalAudioTrack,
  Track,
  createLocalVideoTrack,
  createLocalAudioTrack,
} from "livekit-client";
import { apiClient } from "@/api/client";
import { toast } from "sonner";

const LIVEKIT_URL = import.meta.env.VITE_LIVEKIT_URL ?? "ws://localhost:7880";
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

export type GroupCallState = "idle" | "connecting" | "connected" | "disconnected";

export interface RemoteParticipantInfo {
  identity: string;
  displayName: string;
  videoTrack: RemoteTrack | null;
  audioTrack: RemoteTrack | null;
  isMuted: boolean;
  isCameraOff: boolean;
}

export interface UseGroupCallReturn {
  callState: GroupCallState;
  localVideoTrack: LocalVideoTrack | null;
  localAudioTrack: LocalAudioTrack | null;
  remoteParticipants: RemoteParticipantInfo[];
  isMuted: boolean;
  isVideoOff: boolean;
  joinRoom: (roomId: string, callType: "audio" | "video") => Promise<void>;
  leaveRoom: () => Promise<void>;
  toggleMute: () => void;
  toggleVideo: () => Promise<void>;
}

export const useGroupCall = (): UseGroupCallReturn => {
  const [callState, setCallState] = useState<GroupCallState>("idle");
  const [localVideoTrack, setLocalVideoTrack] = useState<LocalVideoTrack | null>(null);
  const [localAudioTrack, setLocalAudioTrack] = useState<LocalAudioTrack | null>(null);
  const [remoteParticipants, setRemoteParticipants] = useState<RemoteParticipantInfo[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  // Refs для доступа к актуальным значениям из колбэков без зависимостей
  const roomRef = useRef<Room | null>(null);
  const localVideoTrackRef = useRef<LocalVideoTrack | null>(null);
  const localAudioTrackRef = useRef<LocalAudioTrack | null>(null);
  const isMutedRef = useRef(false);
  const isVideoOffRef = useRef(false);

  const cleanup = useCallback(async () => {
    localVideoTrackRef.current?.stop();
    localAudioTrackRef.current?.stop();
    localVideoTrackRef.current = null;
    localAudioTrackRef.current = null;
    setLocalVideoTrack(null);
    setLocalAudioTrack(null);
    setRemoteParticipants([]);

    if (roomRef.current) {
      await roomRef.current.disconnect();
      roomRef.current = null;
    }
  }, []);

  const joinRoom = useCallback(async (roomId: string, callType: "audio" | "video") => {
    setCallState("connecting");

    try {
      // Создаём локальные треки — работает без бекенда
      const audioTrack = await createLocalAudioTrack();
      localAudioTrackRef.current = audioTrack;
      setLocalAudioTrack(audioTrack);
      setIsMuted(false);
      isMutedRef.current = false;

      if (callType === "video") {
        const videoTrack = await createLocalVideoTrack();
        localVideoTrackRef.current = videoTrack;
        setLocalVideoTrack(videoTrack);
        setIsVideoOff(false);
        isVideoOffRef.current = false;
      } else {
        setIsVideoOff(true);
        isVideoOffRef.current = true;
      }

      // В mock-режиме — останавливаемся здесь, соединения нет
      if (USE_MOCK) {
        setCallState("connected");
        return;
      }

      // Запрашиваем LiveKit-токен у бекенда
      const { data } = await apiClient.post<{ token: string }>(
        `/api/rooms/${roomId}/livekit-token`
      );

      const room = new Room();
      roomRef.current = room;

      // Участник подключился
      room.on(RoomEvent.ParticipantConnected, (participant: RemoteParticipant) => {
        setRemoteParticipants((prev) => {
          if (prev.find((p) => p.identity === participant.identity)) return prev;
          return [
            ...prev,
            {
              identity: participant.identity,
              displayName: participant.name ?? participant.identity,
              videoTrack: null,
              audioTrack: null,
              isMuted: !participant.isMicrophoneEnabled,
              isCameraOff: !participant.isCameraEnabled,
            },
          ];
        });
      });

      // Участник отключился
      room.on(RoomEvent.ParticipantDisconnected, (participant: RemoteParticipant) => {
        setRemoteParticipants((prev) =>
          prev.filter((p) => p.identity !== participant.identity)
        );
      });

      // Получили трек от участника → прикрепляем к его тайлу
      room.on(
        RoomEvent.TrackSubscribed,
        (track: RemoteTrack, _pub: RemoteTrackPublication, participant: RemoteParticipant) => {
          setRemoteParticipants((prev) => {
            const existing = prev.find((p) => p.identity === participant.identity);
            const updated: RemoteParticipantInfo = {
              identity: participant.identity,
              displayName: participant.name ?? participant.identity,
              videoTrack:
                track.kind === Track.Kind.Video ? track : (existing?.videoTrack ?? null),
              audioTrack:
                track.kind === Track.Kind.Audio ? track : (existing?.audioTrack ?? null),
              isMuted: !participant.isMicrophoneEnabled,
              isCameraOff: !participant.isCameraEnabled,
            };
            if (existing) return prev.map((p) => (p.identity === participant.identity ? updated : p));
            return [...prev, updated];
          });
        }
      );

      // Трек участника отписан
      room.on(
        RoomEvent.TrackUnsubscribed,
        (track: RemoteTrack, _pub: RemoteTrackPublication, participant: RemoteParticipant) => {
          setRemoteParticipants((prev) =>
            prev.map((p) =>
              p.identity === participant.identity
                ? {
                    ...p,
                    videoTrack: track.kind === Track.Kind.Video ? null : p.videoTrack,
                    audioTrack: track.kind === Track.Kind.Audio ? null : p.audioTrack,
                  }
                : p
            )
          );
        }
      );

      // Комната разорвала соединение
      room.on(RoomEvent.Disconnected, () => {
        setCallState("disconnected");
        setRemoteParticipants([]);
        setTimeout(() => setCallState("idle"), 300);
      });

      // Подключаемся
      await room.connect(LIVEKIT_URL, data.token);

      // Добавляем участников, которые уже были в комнате
      room.remoteParticipants.forEach((participant) => {
        setRemoteParticipants((prev) => {
          if (prev.find((p) => p.identity === participant.identity)) return prev;
          return [
            ...prev,
            {
              identity: participant.identity,
              displayName: participant.name ?? participant.identity,
              videoTrack: null,
              audioTrack: null,
              isMuted: !participant.isMicrophoneEnabled,
              isCameraOff: !participant.isCameraEnabled,
            },
          ];
        });
      });

      // Публикуем свои треки
      await room.localParticipant.publishTrack(audioTrack);
      if (localVideoTrackRef.current) {
        await room.localParticipant.publishTrack(localVideoTrackRef.current);
      }

      setCallState("connected");
    } catch (err) {
      toast.error("Не удалось подключиться к групповому звонку", {
        description: err instanceof Error ? err.message : undefined,
      });
      await cleanup();
      setCallState("idle");
    }
  }, [cleanup]);

  const leaveRoom = useCallback(async () => {
    await cleanup();
    setCallState("disconnected");
    setTimeout(() => setCallState("idle"), 300);
  }, [cleanup]);

  const toggleMute = useCallback(() => {
    const newMuted = !isMutedRef.current;
    isMutedRef.current = newMuted;
    setIsMuted(newMuted);

    if (localAudioTrackRef.current) {
      if (newMuted) localAudioTrackRef.current.mute();
      else localAudioTrackRef.current.unmute();
    }

    if (!USE_MOCK && roomRef.current) {
      roomRef.current.localParticipant.setMicrophoneEnabled(!newMuted);
    }
  }, []);

  const toggleVideo = useCallback(async () => {
    const newOff = !isVideoOffRef.current;
    isVideoOffRef.current = newOff;
    setIsVideoOff(newOff);

    if (newOff) {
      localVideoTrackRef.current?.stop();
      localVideoTrackRef.current = null;
      setLocalVideoTrack(null);
      if (!USE_MOCK && roomRef.current) {
        await roomRef.current.localParticipant.setCameraEnabled(false);
      }
    } else {
      try {
        const videoTrack = await createLocalVideoTrack();
        localVideoTrackRef.current = videoTrack;
        setLocalVideoTrack(videoTrack);
        if (!USE_MOCK && roomRef.current) {
          await roomRef.current.localParticipant.publishTrack(videoTrack);
        }
      } catch {
        toast.error("Не удалось включить камеру");
        isVideoOffRef.current = true;
        setIsVideoOff(true);
      }
    }
  }, []);

  return {
    callState,
    localVideoTrack,
    localAudioTrack,
    remoteParticipants,
    isMuted,
    isVideoOff,
    joinRoom,
    leaveRoom,
    toggleMute,
    toggleVideo,
  };
};
