import { useEffect, useRef, useCallback, useMemo, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { PhoneOff, LogOut, Mic, MicOff, Video, VideoOff, Volume2 } from "lucide-react";
import { LocalVideoTrack, RemoteTrack, Track } from "livekit-client";
import { User } from "@/types/messenger";
import { useGroupCall, RemoteParticipantInfo } from "@/hooks/useGroupCall";

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

interface GroupCallWindowProps {
  roomId: string;
  chatName: string;
  participants: User[];
  currentUser: User;
  initialCallType: "audio" | "video";
  onEnd: (duration: string) => void;
}

const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
};

const gridCols = (total: number, isMobile: boolean): number => {
  if (total <= 1) return 1;
  if (isMobile) return total <= 2 ? 1 : 2;
  if (total <= 4) return 2;
  return 3;
};

// Тайл удалённого участника — сам прикрепляет трек к video-элементу
const RemoteVideoTile = ({ participant }: { participant: RemoteParticipantInfo }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Прикрепляем видео-трек когда он появляется
  useEffect(() => {
    const track = participant.videoTrack;
    if (!videoRef.current || !track) return;
    track.attach(videoRef.current);
    return () => { track.detach(); };
  }, [participant.videoTrack]);

  // Аудио-трек прикрепляем вне DOM (LiveKit создаёт audio-элемент сам)
  useEffect(() => {
    const track = participant.audioTrack;
    if (!track) return;
    const audioEl = (track as RemoteTrack).attach() as HTMLAudioElement;
    document.body.appendChild(audioEl);
    return () => {
      track.detach();
      audioEl.remove();
    };
  }, [participant.audioTrack]);

  const showVideo = !!participant.videoTrack && !participant.isCameraOff;

  return (
    <div className="relative rounded-2xl overflow-hidden bg-zinc-800 flex items-center justify-center min-h-0">
      {showVideo ? (
        <video ref={videoRef} autoPlay playsInline className="h-full w-full object-cover" />
      ) : (
        <div className="flex flex-col items-center gap-2 sm:gap-3 select-none">
          <div className="flex h-10 w-10 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-zinc-700 text-lg sm:text-2xl font-semibold text-white">
            {participant.displayName.charAt(0)}
          </div>
          <p className="text-xs sm:text-sm font-medium text-zinc-200 text-center px-1 truncate max-w-full">
            {participant.displayName}
          </p>
        </div>
      )}
      <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-black/50 px-2 py-0.5 backdrop-blur-sm">
        {participant.isMuted && <MicOff className="h-3 w-3 text-red-400" />}
        <span className="text-[11px] text-white/90">{participant.displayName.split(" ")[0]}</span>
      </div>
      <div className="absolute top-2 right-2 rounded-md bg-black/50 px-2 py-0.5 backdrop-blur-sm">
        <span className="text-[10px] text-emerald-400">в сети</span>
      </div>
    </div>
  );
};

// Тайл для mock-участника (нет реального трека)
const MockParticipantTile = ({ user }: { user: User }) => (
  <div className="relative rounded-2xl overflow-hidden bg-zinc-800 flex items-center justify-center min-h-0">
    <div className="flex flex-col items-center gap-2 sm:gap-3 select-none">
      <div className="flex h-10 w-10 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-zinc-700 text-lg sm:text-2xl font-semibold text-white overflow-hidden">
        {user.avatarUrl
          ? <img src={user.avatarUrl} alt={user.displayName} className="h-full w-full object-cover" />
          : user.displayName.charAt(0)}
      </div>
      <p className="text-xs sm:text-sm font-medium text-zinc-200 text-center px-1 truncate max-w-full">
        {user.displayName}
      </p>
    </div>
    <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-black/50 px-2 py-0.5 backdrop-blur-sm">
      <span className="text-[11px] text-white/90">{user.displayName.split(" ")[0]}</span>
    </div>
    <div className="absolute top-2 right-2 rounded-md bg-black/50 px-2 py-0.5 backdrop-blur-sm">
      <span className="text-[10px] text-zinc-400">ожидание...</span>
    </div>
  </div>
);

const GroupCallWindow = ({
  roomId,
  chatName,
  participants,
  currentUser,
  initialCallType,
  onEnd,
}: GroupCallWindowProps) => {
  const isMobile = useIsMobile();
  const [seconds, setSeconds] = useState(0);
  const secondsRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);

  const {
    callState,
    localVideoTrack,
    remoteParticipants,
    isMuted,
    isVideoOff,
    joinRoom,
    leaveRoom,
    toggleMute,
    toggleVideo,
  } = useGroupCall();

  // Подключаемся при монтировании
  useEffect(() => {
    joinRoom(roomId, initialCallType);
    timerRef.current = setInterval(() => {
      secondsRef.current += 1;
      setSeconds(secondsRef.current);
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Прикрепляем локальный видео-трек к элементу
  useEffect(() => {
    if (!localVideoRef.current || !localVideoTrack) return;
    (localVideoTrack as LocalVideoTrack).attach(localVideoRef.current);
    return () => { (localVideoTrack as LocalVideoTrack).detach(); };
  }, [localVideoTrack]);

  const handleEnd = useCallback(async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    await leaveRoom();
    onEnd(secondsRef.current > 0 ? formatTime(secondsRef.current) : "00:00");
  }, [leaveRoom, onEnd]);

  // В mock-режиме показываем props-участников как плейсхолдеры
  // В реальном режиме — remoteParticipants из хука с настоящим видео
  const remoteTiles = USE_MOCK
    ? participants.filter((p) => p.id !== currentUser.id)
    : null;

  const totalTiles = 1 + (USE_MOCK ? (remoteTiles?.length ?? 0) : remoteParticipants.length);
  const cols = useMemo(() => gridCols(totalTiles, isMobile), [totalTiles, isMobile]);
  const rows = Math.ceil(totalTiles / cols);

  const connectionLabel =
    callState === "connecting" ? "Подключение..." :
    callState === "connected" ? formatTime(seconds) :
    callState === "disconnected" ? "Отключено" : "";

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-zinc-900 text-white animate-fade-in">
      {/* Заголовок */}
      <div className="flex items-center justify-between px-6 py-3 bg-zinc-900/80 backdrop-blur-sm border-b border-white/10">
        <div>
          <p className="text-sm font-semibold">{chatName}</p>
          <p className="text-xs text-zinc-400 tabular-nums">{connectionLabel}</p>
        </div>
        <p className="text-xs text-zinc-400">{totalTiles} участников</p>
      </div>

      {/* Сетка тайлов */}
      <div
        className="flex-1 p-2 sm:p-3 min-h-0"
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
          gap: isMobile ? "6px" : "10px",
        }}
      >
        {/* Тайл текущего пользователя */}
        <div className="relative rounded-2xl overflow-hidden bg-zinc-800 flex items-center justify-center min-h-0">
          {localVideoTrack && !isVideoOff ? (
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 sm:gap-3 select-none">
              <div className="flex h-10 w-10 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-zinc-700 text-lg sm:text-2xl font-semibold text-white overflow-hidden">
                {currentUser.avatarUrl
                  ? <img src={currentUser.avatarUrl} alt={currentUser.displayName} className="h-full w-full object-cover" />
                  : currentUser.displayName.charAt(0)}
              </div>
              <p className="text-xs sm:text-sm font-medium text-zinc-200 text-center px-1">
                {currentUser.displayName}
                <span className="ml-1 text-[10px] text-zinc-400">(вы)</span>
              </p>
            </div>
          )}
          <div className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-md bg-black/50 px-2 py-0.5 backdrop-blur-sm">
            {isMuted && <MicOff className="h-3 w-3 text-red-400" />}
            <span className="text-[11px] text-white/90">Вы</span>
          </div>
        </div>

        {/* Тайлы удалённых участников */}
        {USE_MOCK
          ? remoteTiles?.map((user) => <MockParticipantTile key={user.id} user={user} />)
          : remoteParticipants.map((p) => <RemoteVideoTile key={p.identity} participant={p} />)}
      </div>

      {/* Панель управления */}
      <div className="flex items-center justify-center gap-3 sm:gap-5 py-4 sm:py-6 bg-zinc-900 border-t border-white/10">
        <button
          onClick={toggleMute}
          title={isMuted ? "Включить микрофон" : "Выключить микрофон"}
          className={`flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 transition-colors ${
            isMuted
              ? "bg-red-500/20 border-red-500/50 text-red-400"
              : "bg-zinc-700 border-zinc-600 text-white hover:bg-zinc-600"
          }`}
        >
          {isMuted ? <MicOff className="h-5 w-5 sm:h-6 sm:w-6" /> : <Mic className="h-5 w-5 sm:h-6 sm:w-6" />}
        </button>

        <button
          onClick={toggleVideo}
          title={isVideoOff ? "Включить камеру" : "Выключить камеру"}
          className={`flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 transition-colors ${
            isVideoOff
              ? "bg-red-500/20 border-red-500/50 text-red-400"
              : "bg-zinc-700 border-zinc-600 text-white hover:bg-zinc-600"
          }`}
        >
          {isVideoOff ? <VideoOff className="h-5 w-5 sm:h-6 sm:w-6" /> : <Video className="h-5 w-5 sm:h-6 sm:w-6" />}
        </button>

        {/* Выйти — только текущий пользователь покидает звонок */}
        <div className="flex flex-col items-center gap-1">
          <button
            onClick={handleEnd}
            title="Выйти из звонка"
            className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-amber-500 text-white shadow-xl hover:bg-amber-600 transition-colors"
          >
            <LogOut className="h-6 w-6 sm:h-7 sm:w-7" />
          </button>
          <span className="text-[10px] text-zinc-400">Выйти</span>
        </div>

        {/* Завершить для всех — требует бекенд */}
        <div className="flex flex-col items-center gap-1">
          <button
            disabled
            title="Завершить для всех — будет доступно после подключения бекенда"
            className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-zinc-700 border-2 border-zinc-600 text-zinc-500 cursor-not-allowed"
          >
            <PhoneOff className="h-6 w-6 sm:h-7 sm:w-7" />
          </button>
          <span className="text-[10px] text-zinc-600">Для всех</span>
        </div>

        <button
          title="Динамик (управление через систему)"
          className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 bg-zinc-700 border-zinc-600 text-white hover:bg-zinc-600 transition-colors"
        >
          <Volume2 className="h-5 w-5 sm:h-6 sm:w-6" />
        </button>
      </div>
    </div>
  );
};

export default GroupCallWindow;
