import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Video as VideoIcon,
  VideoOff,
  Monitor,
  Maximize2,
  Minimize2,
  Users,
  Volume2,
  Radio,
  PhoneOff,
  Sparkles,
  Hand,
  Crown,
  LayoutGrid,
  ScreenShare,
  VolumeX,
} from 'lucide-react';
import { User, Session } from '../../types';
import { useApp } from '../../context/AppContext';

interface VideoCallPanelProps {
  session: Session;
  peerUser: User;
  onLeave: () => void;
}

export const VideoCallPanel: React.FC<VideoCallPanelProps> = ({
  session,
  peerUser,
  onLeave,
}) => {
  const { currentUser, showToast } = useApp();

  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [layoutMode, setLayoutMode] = useState<'SPOTLIGHT' | 'GRID'>('SPOTLIGHT');
  const [networkQuality] = useState('Excellent (HD 1080p)');
  const [latency] = useState(24);

  const containerRef = useRef<HTMLDivElement>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);

  const isGroupClass = session.type === 'GROUP_CLASS';
  const isHost = session.teacherId === currentUser.id;

  // Toggle Fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleToggleHandRaise = () => {
    const newState = !isHandRaised;
    setIsHandRaised(newState);

    if (newState) {
      showToast({
        type: 'info',
        title: '✋ Hand Raised',
        message: 'The instructor has been notified that you have a question.',
      });
    }
  };

  const handleMuteAll = () => {
    showToast({
      type: 'info',
      title: '🔇 All Students Muted',
      message: 'You have muted all attendee microphones.',
    });
  };

  // Simulate local camera stream if available
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (isVideoOn && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: false })
        .then((s) => {
          stream = s;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = s;
          }
        })
        .catch(() => {
          // Camera permission fallback gracefully
        });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isVideoOn]);

  const participantsList = session.participants || [];
  const roomCount = isGroupClass
    ? Math.max(1, (session.participantIds?.length || 0) + 1)
    : 2;

  return (
    <div
      ref={containerRef}
      className={`bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 flex flex-col justify-between relative shadow-xl transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : 'h-full min-h-[340px]'
      }`}
    >
      {/* Top Overlay Bar */}
      <div className="p-3 bg-gradient-to-b from-black/80 to-transparent z-10 flex items-center justify-between text-white text-xs">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2.5 py-0.5 rounded-full font-bold text-[11px]">
            <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
            {isGroupClass ? 'LIVE Masterclass WebRTC' : 'LIVE 1-on-1 WebRTC'}
          </span>
          <span className="text-slate-400 font-medium hidden sm:inline">
            {networkQuality} • {latency}ms
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isGroupClass && (
            <button
              onClick={() => setLayoutMode(layoutMode === 'SPOTLIGHT' ? 'GRID' : 'SPOTLIGHT')}
              className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-slate-300 text-[11px] font-semibold flex items-center gap-1"
            >
              <LayoutGrid className="w-3 h-3" />
              {layoutMode === 'SPOTLIGHT' ? 'Grid View' : 'Spotlight'}
            </button>
          )}

          <span className="bg-white/10 px-2.5 py-0.5 rounded-md font-semibold text-slate-300 text-[11px] flex items-center gap-1">
            <Users className="w-3 h-3" />
            {roomCount} in Room
          </span>

          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Video Feeds Stage */}
      {isGroupClass ? (
        // GROUP CLASS MULTI-PARTICIPANT STAGE
        <div className="flex-1 flex flex-col p-2 gap-2 overflow-hidden">
          {layoutMode === 'SPOTLIGHT' ? (
            <div className="flex-1 flex flex-col md:flex-row gap-2 min-h-0">
              {/* Instructor Spotlight Feed */}
              <div className="flex-1 bg-slate-900 rounded-xl relative overflow-hidden flex items-center justify-center border border-slate-800 shadow-inner">
                <img
                  src={session.teacherAvatar}
                  alt={session.teacherName}
                  className="w-full h-full object-cover blur-xs scale-105 opacity-20 absolute inset-0"
                />

                <div className="relative z-10 text-center space-y-2">
                  <div className="relative inline-block">
                    <img
                      src={session.teacherAvatar}
                      alt={session.teacherName}
                      className="w-20 h-20 rounded-2xl object-cover border-2 border-indigo-500 shadow-xl mx-auto"
                    />
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-indigo-600 rounded-full border-2 border-slate-900 flex items-center justify-center">
                      <Crown className="w-3.5 h-3.5 text-amber-300" />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white flex items-center justify-center gap-1">
                      <span>{session.teacherName}</span>
                      <span className="bg-indigo-600/80 text-white text-[9px] font-bold px-1.5 py-0.2 rounded-sm">
                        Instructor
                      </span>
                    </p>
                    <p className="text-[11px] text-indigo-300 font-medium">Broadcasting Live Masterclass</p>
                  </div>
                </div>

                {/* Instructor Tag */}
                <div className="absolute bottom-2 left-2 z-10 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] font-semibold text-white flex items-center gap-1.5">
                  <Crown className="w-3 h-3 text-amber-400" />
                  <span>{session.teacherName.split(' ')[0]} (Host)</span>
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                </div>
              </div>

              {/* Participants Strip Sidebar */}
              <div className="w-full md:w-48 flex md:flex-col gap-2 overflow-x-auto md:overflow-y-auto shrink-0 max-h-48 md:max-h-full">
                {/* Local user tile */}
                <div className="w-36 md:w-full h-24 bg-slate-900 rounded-xl relative overflow-hidden border border-slate-800 shrink-0 flex items-center justify-center">
                  {isVideoOn ? (
                    <video
                      ref={localVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover mirror scale-x-[-1]"
                    />
                  ) : (
                    <div className="text-center">
                      <img
                        src={currentUser.avatar}
                        alt={currentUser.name}
                        className="w-8 h-8 rounded-full object-cover border border-slate-700 mx-auto"
                      />
                      <p className="text-[10px] text-slate-400 mt-1">You</p>
                    </div>
                  )}
                  <div className="absolute bottom-1 left-1 bg-black/70 px-1.5 py-0.5 rounded-sm text-[9px] text-white flex items-center gap-1">
                    <span>You</span>
                    {isHandRaised && <Hand className="w-2.5 h-2.5 text-amber-400" />}
                  </div>
                </div>

                {/* Other students */}
                {participantsList
                  .filter((p) => p.id !== currentUser.id && p.id !== session.teacherId)
                  .map((p) => (
                    <div
                      key={p.id}
                      className="w-36 md:w-full h-24 bg-slate-900 rounded-xl relative overflow-hidden border border-slate-800 shrink-0 flex items-center justify-center p-2"
                    >
                      <div className="text-center">
                        <img
                          src={p.avatar}
                          alt={p.name}
                          className="w-8 h-8 rounded-full object-cover border border-slate-700 mx-auto"
                        />
                        <p className="text-[10px] text-slate-300 font-medium truncate max-w-[100px] mt-1">
                          {p.name.split(' ')[0]}
                        </p>
                      </div>
                      <div className="absolute bottom-1 left-1 bg-black/70 px-1.5 py-0.5 rounded-sm text-[9px] text-slate-300 flex items-center gap-1">
                        <span className="truncate max-w-[70px]">{p.name.split(' ')[0]}</span>
                        {p.handRaised && <Hand className="w-2.5 h-2.5 text-amber-400 animate-bounce" />}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ) : (
            // Full Grid View
            <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 overflow-y-auto min-h-0">
              {/* Host tile */}
              <div className="bg-slate-900 rounded-xl relative overflow-hidden border-2 border-indigo-500/80 flex items-center justify-center p-3">
                <div className="text-center">
                  <img
                    src={session.teacherAvatar}
                    alt={session.teacherName}
                    className="w-12 h-12 rounded-xl object-cover border border-indigo-400 mx-auto"
                  />
                  <p className="text-xs font-bold text-white mt-1.5">{session.teacherName}</p>
                  <span className="text-[9px] bg-indigo-600 text-white px-1.5 py-0.2 rounded-sm font-bold">
                    Host Instructor
                  </span>
                </div>
              </div>

              {/* Local User tile */}
              <div className="bg-slate-900 rounded-xl relative overflow-hidden border border-slate-800 flex items-center justify-center">
                {isVideoOn ? (
                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover mirror scale-x-[-1]"
                  />
                ) : (
                  <div className="text-center">
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-700 mx-auto"
                    />
                    <p className="text-xs font-bold text-white mt-1.5">You</p>
                  </div>
                )}
                <div className="absolute bottom-2 left-2 bg-black/70 px-2 py-0.5 rounded-md text-[10px] text-white flex items-center gap-1">
                  <span>You</span>
                  {isHandRaised && <Hand className="w-3 h-3 text-amber-400" />}
                </div>
              </div>

              {/* Other Attendees */}
              {participantsList
                .filter((p) => p.id !== currentUser.id)
                .map((p) => (
                  <div
                    key={p.id}
                    className="bg-slate-900 rounded-xl relative overflow-hidden border border-slate-800 flex items-center justify-center p-3"
                  >
                    <div className="text-center">
                      <img
                        src={p.avatar}
                        alt={p.name}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-700 mx-auto"
                      />
                      <p className="text-xs font-bold text-white mt-1.5 truncate max-w-[120px]">{p.name}</p>
                      <p className="text-[10px] text-slate-400">{p.college || 'Student'}</p>
                    </div>
                    {p.handRaised && (
                      <div className="absolute top-2 right-2 bg-amber-500/20 border border-amber-400/40 px-1.5 py-0.5 rounded-md text-[10px] text-amber-300 font-bold flex items-center gap-1">
                        <Hand className="w-3 h-3 text-amber-400" />
                        Hand
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}
        </div>
      ) : (
        // 1-ON-1 STAGE
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 p-2 relative">
          {/* Remote Peer Video Feed */}
          <div className="bg-slate-900 rounded-xl relative overflow-hidden flex items-center justify-center border border-slate-800">
            <img
              src={peerUser.avatar}
              alt={peerUser.name}
              className="w-full h-full object-cover blur-xs scale-105 opacity-30 absolute inset-0"
            />

            <div className="relative z-10 text-center space-y-2">
              <div className="relative inline-block">
                <img
                  src={peerUser.avatar}
                  alt={peerUser.name}
                  className="w-20 h-20 rounded-2xl object-cover border-2 border-indigo-400 shadow-lg mx-auto"
                />
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-slate-900 flex items-center justify-center">
                  <Volume2 className="w-3 h-3 text-white" />
                </div>
              </div>
              <div>
                <p className="text-sm font-bold text-white">{peerUser.name}</p>
                <p className="text-[10px] text-indigo-300">{peerUser.college}</p>
              </div>
            </div>

            <div className="absolute bottom-2 left-2 z-10 bg-black/60 backdrop-blur-md px-2 py-1 rounded-md text-[11px] font-semibold text-white flex items-center gap-1.5">
              <span>{peerUser.name.split(' ')[0]} (Peer)</span>
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            </div>
          </div>

          {/* Local User Video Feed */}
          <div className="bg-slate-900 rounded-xl relative overflow-hidden flex items-center justify-center border border-slate-800">
            {isVideoOn ? (
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover mirror scale-x-[-1]"
              />
            ) : (
              <div className="text-center space-y-2">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-16 h-16 rounded-2xl object-cover border border-slate-700 mx-auto"
                />
                <p className="text-xs text-slate-400 font-medium">Camera Off</p>
              </div>
            )}

            <div className="absolute bottom-2 left-2 z-10 bg-black/60 backdrop-blur-md px-2 py-1 rounded-md text-[11px] font-semibold text-white flex items-center gap-1.5">
              <span>You ({currentUser.name.split(' ')[0]})</span>
              {!isMicOn && <MicOff className="w-3 h-3 text-rose-400" />}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Floating Control Bar */}
      <div className="p-3 bg-gradient-to-t from-black/90 via-black/70 to-transparent z-10 flex items-center justify-center gap-2 sm:gap-3">
        {/* Toggle Mic */}
        <button
          onClick={() => setIsMicOn(!isMicOn)}
          className={`p-3 rounded-full transition-all cursor-pointer ${
            isMicOn
              ? 'bg-slate-800 hover:bg-slate-700 text-white'
              : 'bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/30'
          }`}
          title={isMicOn ? 'Mute Microphone' : 'Unmute Microphone'}
        >
          {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
        </button>

        {/* Toggle Video */}
        <button
          onClick={() => setIsVideoOn(!isVideoOn)}
          className={`p-3 rounded-full transition-all cursor-pointer ${
            isVideoOn
              ? 'bg-slate-800 hover:bg-slate-700 text-white'
              : 'bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/30'
          }`}
          title={isVideoOn ? 'Turn Off Camera' : 'Turn On Camera'}
        >
          {isVideoOn ? <VideoIcon className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
        </button>

        {/* Screen Share */}
        <button
          onClick={() => setIsScreenSharing(!isScreenSharing)}
          className={`p-3 rounded-full transition-all cursor-pointer ${
            isScreenSharing
              ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/30'
              : 'bg-slate-800 hover:bg-slate-700 text-white'
          }`}
          title="Share Screen"
        >
          <Monitor className="w-4 h-4" />
        </button>

        {/* Hand Raise (for Group Classes) */}
        {isGroupClass && !isHost && (
          <button
            onClick={handleToggleHandRaise}
            className={`p-3 rounded-full transition-all cursor-pointer ${
              isHandRaised
                ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/30 animate-pulse'
                : 'bg-slate-800 hover:bg-slate-700 text-white'
            }`}
            title={isHandRaised ? 'Lower Hand' : 'Raise Hand to Ask Question'}
          >
            <Hand className="w-4 h-4" />
          </button>
        )}

        {/* Host controls: Mute all */}
        {isGroupClass && isHost && (
          <button
            onClick={handleMuteAll}
            className="p-3 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
            title="Mute All Attendee Microphones"
          >
            <VolumeX className="w-4 h-4" />
          </button>
        )}

        {/* Leave / Exit */}
        <button
          onClick={onLeave}
          className="p-3 rounded-full bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-600/30 transition-all cursor-pointer"
          title="Leave Class"
        >
          <PhoneOff className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
