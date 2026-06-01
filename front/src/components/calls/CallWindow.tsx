import { useEffect, useRef, useState, useCallback } from "react";
import { PhoneOff, Mic, MicOff, Video, VideoOff, Volume2, VolumeX, GripHorizontal } from "lucide-react";
import { useP2PCall } from "@/hooks/useP2PCall";

interface CallWindowProps {
  name: string;
  avatarUrl?: string;
  targetUserId?: string;
  initialCallType: "audio" | "video";
  onEnd: (duration: string) => void;
}

const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
};

const CallWindow = ({ name, avatarUrl, targetUserId = "unknown", initialCallType, onEnd }: CallWindowProps) => {
  const { callState, localStream, remoteStream, isMuted, isVideoOff, startCall, hangUp, toggleMute, toggleVideo } = useP2PCall();
  const [speakerOff, setSpeakerOff] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const secondsRef = useRef(0);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  // PIP drag & resize
  const [pip, setPip] = useState({ x: window.innerWidth - 164, y: window.innerHeight - 202, w: 144, h: 96 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const resizeRef = useRef<{ startX: number; startY: number; origW: number; origH: number } | null>(null);

  const onDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: pip.x, origY: pip.y };

    const onMove = (ev: MouseEvent) => {
      if (!dragRef.current) return;
      const x = Math.max(0, Math.min(window.innerWidth - pip.w, dragRef.current.origX + ev.clientX - dragRef.current.startX));
      const y = Math.max(0, Math.min(window.innerHeight - pip.h, dragRef.current.origY + ev.clientY - dragRef.current.startY));
      setPip((p) => ({ ...p, x, y }));
    };
    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }, [pip]);

  const onTouchDragStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    dragRef.current = { startX: touch.clientX, startY: touch.clientY, origX: pip.x, origY: pip.y };

    const onMove = (ev: TouchEvent) => {
      if (!dragRef.current) return;
      const t = ev.touches[0];
      const x = Math.max(0, Math.min(window.innerWidth - pip.w, dragRef.current.origX + t.clientX - dragRef.current.startX));
      const y = Math.max(0, Math.min(window.innerHeight - pip.h, dragRef.current.origY + t.clientY - dragRef.current.startY));
      setPip((p) => ({ ...p, x, y }));
    };
    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onUp);
    };
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onUp);
  }, [pip]);

  const onResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    resizeRef.current = { startX: e.clientX, startY: e.clientY, origW: pip.w, origH: pip.h };

    const onMove = (ev: MouseEvent) => {
      if (!resizeRef.current) return;
      const w = Math.max(120, Math.min(480, resizeRef.current.origW + ev.clientX - resizeRef.current.startX));
      const h = Math.max(80, Math.min(360, resizeRef.current.origH + ev.clientY - resizeRef.current.startY));
      setPip((p) => ({ ...p, w, h }));
    };
    const onUp = () => {
      resizeRef.current = null;
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }, [pip]);

  // Start call on mount
  useEffect(() => {
    startCall(initialCallType, targetUserId);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Attach local stream
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  // Attach remote stream
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  // Duration timer
  useEffect(() => {
    if (callState !== "active") return;
    const interval = setInterval(() => {
      secondsRef.current += 1;
      setSeconds(secondsRef.current);
    }, 1000);
    return () => clearInterval(interval);
  }, [callState]);

  const handleEnd = () => {
    hangUp();
    onEnd(secondsRef.current > 0 ? formatTime(secondsRef.current) : "00:00");
  };

  const showLocalVideo = localStream !== null && !isVideoOff && localStream.getVideoTracks().length > 0;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-zinc-900 text-white animate-fade-in">
      {/* Main area — remote video or avatar */}
      <div className="flex-1 relative flex items-center justify-center overflow-hidden">
        {remoteStream ? (
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-4 select-none">
            <div className={`flex h-24 w-24 sm:h-32 sm:w-32 items-center justify-center rounded-full bg-zinc-700 text-4xl sm:text-5xl font-semibold text-white overflow-hidden ${callState === "calling" ? "animate-pulse" : ""}`}>
              {avatarUrl
                ? <img src={avatarUrl} alt={name} className="h-full w-full object-cover" />
                : name.charAt(0)}
            </div>
            <div className="text-center">
              <p className="text-xl sm:text-2xl font-semibold">{name}</p>
              <p className={`mt-1 text-sm tabular-nums ${callState === "calling" ? "text-zinc-400 animate-pulse" : "text-emerald-400"}`}>
                {callState === "calling" ? "Соединение..." : formatTime(seconds)}
              </p>
            </div>
          </div>
        )}

        {/* PIP — draggable & resizable local video */}
        {showLocalVideo && (
          <div
            onMouseDown={onDragStart}
            onTouchStart={onTouchDragStart}
            style={{ left: pip.x, top: pip.y, width: pip.w, height: pip.h }}
            className="fixed z-10 rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl cursor-grab active:cursor-grabbing select-none touch-none"
          >
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover pointer-events-none"
            />
            {/* Resize handle */}
            <div
              onMouseDown={onResizeStart}
              className="absolute bottom-0 right-0 p-1 cursor-se-resize text-white/50 hover:text-white/90 transition-colors"
              title="Изменить размер"
            >
              <GripHorizontal className="h-3.5 w-3.5 rotate-45" />
            </div>
          </div>
        )}

        {/* Duration overlay when remote stream is active */}
        {remoteStream && callState === "active" && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full bg-black/50 px-4 py-1.5 text-sm tabular-nums backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            {formatTime(seconds)}
          </div>
        )}
      </div>

      {/* Controls bar */}
      <div className="flex items-center justify-center gap-3 sm:gap-5 py-5 sm:py-8 bg-zinc-900">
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

        <button
          onClick={handleEnd}
          title="Завершить вызов"
          className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-red-500 text-white shadow-xl hover:bg-red-600 transition-colors"
        >
          <PhoneOff className="h-6 w-6 sm:h-7 sm:w-7" />
        </button>

        <button
          onClick={() => setSpeakerOff((v) => !v)}
          title={speakerOff ? "Включить звук" : "Выключить звук"}
          className={`flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full border-2 transition-colors ${
            speakerOff
              ? "bg-red-500/20 border-red-500/50 text-red-400"
              : "bg-zinc-700 border-zinc-600 text-white hover:bg-zinc-600"
          }`}
        >
          {speakerOff ? <VolumeX className="h-5 w-5 sm:h-6 sm:w-6" /> : <Volume2 className="h-5 w-5 sm:h-6 sm:w-6" />}
        </button>
      </div>
    </div>
  );
};

export default CallWindow;
