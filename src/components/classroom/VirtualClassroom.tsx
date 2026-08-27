import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { VideoCallPanel } from './VideoCallPanel';
import { WhiteboardCanvas } from './WhiteboardCanvas';
import { SharedCodeEditor } from './SharedCodeEditor';
import { ClassroomChat } from './ClassroomChat';
import { ClassroomFiles } from './ClassroomFiles';
import {
  Video,
  PenTool,
  Code2,
  MessageSquare,
  FileText,
  CheckCircle2,
  X,
  Star,
  ShieldCheck,
  Award,
  Sparkles,
  ArrowLeft,
  Radio,
  Users,
  Coins,
  Maximize2,
  Minimize2,
  Columns,
  Rows,
  Sliders,
  ShieldAlert,
} from 'lucide-react';

interface VirtualClassroomProps {
  sessionId: string;
  onExit: () => void;
}

export const VirtualClassroom: React.FC<VirtualClassroomProps> = ({ sessionId, onExit }) => {
  const { currentUser, users, sessions, completeLiveClass, openReportModal, showToast } = useApp();

  if (!currentUser) return null;

  const session = (sessions || []).find((s) => s.id === sessionId);
  const [workspaceTab, setWorkspaceTab] = useState<'WHITEBOARD' | 'CODE' | 'VIDEO_FOCUS'>('WHITEBOARD');
  const [sideTab, setSideTab] = useState<'CHAT' | 'FILES'>('CHAT');
  const [isEndingModalOpen, setIsEndingModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('Super helpful class! Explained concepts crystal clear.');

  // Window Resizing & Layout Controls
  const [mainWidthPercent, setMainWidthPercent] = useState<number>(70); // 50 to 100%
  const [videoHeightPx, setVideoHeightPx] = useState<number>(180); // 0 to 320px
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showResizeControls, setShowResizeControls] = useState(false);

  if (!session) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 bg-white rounded-3xl border border-slate-200 text-center shadow-lg">
        <h3 className="text-base font-bold text-slate-800">Classroom Session Not Found</h3>
        <p className="text-xs text-slate-500 mt-2">The session may have ended or expired.</p>
        <button
          onClick={onExit}
          className="mt-5 px-5 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold cursor-pointer"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const isGroupClass = session.type === 'GROUP_CLASS';
  const isTeacher = session.teacherId === currentUser.id;
  const isMutual = session.type === 'MUTUAL_EXCHANGE';

  // Find peer user for 1-on-1 fallback
  const peerId = session.teacherId === currentUser.id ? session.learnerId : session.teacherId;
  const peerUser = users.find((u) => u.id === peerId) || ({
    id: peerId || 'peer',
    name: session.teacherId === currentUser.id ? (session.learnerName || 'Student') : session.teacherName,
    avatar: session.teacherId === currentUser.id ? (session.learnerAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150') : session.teacherAvatar,
    college: 'Campus University',
    teachSkills: [],
    learnSkills: [],
    credits: 50,
    rating: 5.0,
    reviewCount: 1,
    role: 'user',
    badges: [],
    verified: true,
    totalClassesTaught: 0,
    totalClassesLearned: 0,
    totalContentPublished: 0,
    status: 'active',
  } as any);

  const handleCompleteSession = async () => {
    setIsEndingModalOpen(false);
    const res = await completeLiveClass(sessionId, rating, reviewComment);

    if (res.success) {
      onExit();
    }
  };

  const effectiveMainWidth = isSidebarCollapsed ? 100 : mainWidthPercent;
  const effectiveSidebarWidth = isSidebarCollapsed ? 0 : 100 - mainWidthPercent;

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-slate-950 text-slate-100 overflow-hidden">
      {/* Classroom Top Bar */}
      <header className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
        {/* Left: Back + Session Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onExit}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title="Leave Classroom"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0 ${
                  isGroupClass
                    ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                    : isMutual
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                }`}
              >
                {isGroupClass ? (
                  <>
                    <Radio className="w-3 h-3 text-amber-400 animate-pulse" />
                    Live Masterclass
                  </>
                ) : isMutual ? (
                  'Free Mutual Exchange (0 Cr)'
                ) : (
                  '1-on-1 Live Class (5 Cr Transfer)'
                )}
              </span>
              <span className="text-xs font-bold text-white truncate">
                {session.title || `${session.skill} Masterclass`}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 truncate">
              {isGroupClass
                ? `Instructor: ${session.teacherName} • ${session.participants?.length || session.participantIds?.length || 0} students joined`
                : `${session.teacherName} (Instructor) ↔ ${session.learnerName} (Student)`}
            </p>
          </div>
        </div>

        {/* Center: Workspace Mode Switcher */}
        <div className="hidden md:flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setWorkspaceTab('WHITEBOARD')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              workspaceTab === 'WHITEBOARD'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            Whiteboard
          </button>
          <button
            onClick={() => setWorkspaceTab('CODE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              workspaceTab === 'CODE'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Live Code IDE
          </button>
          <button
            onClick={() => setWorkspaceTab('VIDEO_FOCUS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              workspaceTab === 'VIDEO_FOCUS'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            Video Focus
          </button>
        </div>

        {/* Right: Window Resizing Controls & Complete Class */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Resize Tool Dropdown Toggle */}
          <div className="relative">
            <button
              onClick={() => setShowResizeControls(!showResizeControls)}
              className={`p-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                showResizeControls
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700'
              }`}
              title="Resize Windows & Layouts"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Resize Windows</span>
            </button>

            {/* Resizing Popover */}
            {showResizeControls && (
              <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-700 rounded-2xl p-4 shadow-2xl z-50 text-xs space-y-4 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="font-bold text-slate-200 flex items-center gap-1.5">
                    <Columns className="w-3.5 h-3.5 text-indigo-400" />
                    Resize Workspace Windows
                  </span>
                  <button
                    onClick={() => setShowResizeControls(false)}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Stage Width Resizing */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-semibold text-slate-300">
                    <span>Main Stage vs Chat Split:</span>
                    <span className="text-indigo-400 font-bold">{effectiveMainWidth}% / {100 - effectiveMainWidth}%</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={90}
                    step={5}
                    value={mainWidthPercent}
                    onChange={(e) => {
                      setMainWidthPercent(Number(e.target.value));
                      setIsSidebarCollapsed(false);
                    }}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                  <div className="flex gap-1 pt-1">
                    {[50, 65, 75, 85].map((preset) => (
                      <button
                        key={preset}
                        onClick={() => {
                          setMainWidthPercent(preset);
                          setIsSidebarCollapsed(false);
                        }}
                        className={`flex-1 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                          mainWidthPercent === preset && !isSidebarCollapsed
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                        }`}
                      >
                        {preset}%
                      </button>
                    ))}
                  </div>
                </div>

                {/* Video Panel Height Resizing */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-semibold text-slate-300">
                    <span>Bottom Video Height:</span>
                    <span className="text-indigo-400 font-bold">{videoHeightPx}px</span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={320}
                    step={20}
                    value={videoHeightPx}
                    onChange={(e) => setVideoHeightPx(Number(e.target.value))}
                    className="w-full accent-indigo-500 cursor-pointer"
                  />
                  <div className="flex gap-1 pt-1">
                    {[
                      { label: 'Compact', h: 120 },
                      { label: 'Standard', h: 180 },
                      { label: 'Large', h: 260 },
                    ].map((v) => (
                      <button
                        key={v.h}
                        onClick={() => setVideoHeightPx(v.h)}
                        className={`flex-1 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                          videoHeightPx === v.h
                            ? 'bg-indigo-600 border-indigo-500 text-white'
                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Toggle Sidebar Collapse */}
                <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
                  <span className="text-[11px] text-slate-300 font-semibold">Sidebar Visibility:</span>
                  <button
                    onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      isSidebarCollapsed
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {isSidebarCollapsed ? 'Show Sidebar' : 'Hide Sidebar (Full Stage)'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Complete Class Button */}
          {session.status === 'IN_PROGRESS' || session.status === 'SCHEDULED' ? (
            <button
              onClick={() => setIsEndingModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/30 flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isGroupClass && isTeacher ? 'Conclude Masterclass' : 'Complete Class'}</span>
            </button>
          ) : (
            <span className="text-xs font-bold text-emerald-400 bg-emerald-950/60 px-3 py-1 rounded-lg border border-emerald-800">
              ✓ Completed
            </span>
          )}

          {/* Report Live Class Button */}
          <button
            onClick={() =>
              openReportModal({
                targetType: 'LIVE_CLASS',
                classId: session.id,
                classTitle: session.title || `${session.skill} Live Class`,
                classTeacherName: session.teacherName,
                classLearnerName: session.learnerName,
                classDate: session.date,
                classTime: session.time,
                classStatus: session.status,
                reportedUserId: isTeacher ? session.learnerId : session.teacherId,
                reportedUserName: isTeacher ? session.learnerName : session.teacherName,
                targetTitle: `Live Class: ${session.title || session.skill}`,
              })
            }
            className="p-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-rose-900/40 text-slate-400 hover:text-rose-400 hover:border-rose-500/50 transition-colors cursor-pointer"
            title="Report Issue with Live Session"
          >
            <ShieldAlert className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Classroom Dynamic Resizable Layout */}
      <div className="flex-1 flex flex-col lg:flex-row gap-3 p-3 overflow-hidden">
        {/* Left / Center: Interactive Workspace + Video (Dynamically sized by mainWidthPercent) */}
        <div
          style={{ width: `${effectiveMainWidth}%` }}
          className="flex flex-col gap-3 h-full overflow-hidden transition-all duration-150"
        >
          {/* Main Stage */}
          <div className="flex-1 min-h-0 relative">
            {workspaceTab === 'WHITEBOARD' && <WhiteboardCanvas roomId={session.meetingRoomId || session.id} />}
            {workspaceTab === 'CODE' && <SharedCodeEditor />}
            {workspaceTab === 'VIDEO_FOCUS' && (
              <VideoCallPanel session={session} peerUser={peerUser} onLeave={onExit} />
            )}
          </div>

          {/* Bottom Video Strip when in Whiteboard or Code Mode (Dynamically sized by videoHeightPx) */}
          {workspaceTab !== 'VIDEO_FOCUS' && (
            <div
              style={{ height: `${videoHeightPx}px` }}
              className="shrink-0 relative rounded-2xl overflow-hidden border border-slate-800 transition-all duration-150"
            >
              <VideoCallPanel session={session} peerUser={peerUser} onLeave={onExit} />
            </div>
          )}
        </div>

        {/* Right Sidebar: Chat & Files (Dynamically sized or Collapsible) */}
        {!isSidebarCollapsed && (
          <div
            style={{ width: `${effectiveSidebarWidth}%` }}
            className="flex flex-col h-full overflow-hidden bg-slate-900 rounded-2xl border border-slate-800 p-2 transition-all duration-150"
          >
            {/* Sidebar Tab Header */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl mb-2 shrink-0">
              <button
                onClick={() => setSideTab('CHAT')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  sideTab === 'CHAT' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Live Chat
              </button>
              <button
                onClick={() => setSideTab('FILES')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  sideTab === 'FILES' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Shared Files
              </button>
            </div>

            <div className="flex-1 overflow-hidden">
              {sideTab === 'CHAT' ? (
                <ClassroomChat sessionId={session.id} peerUser={peerUser} />
              ) : (
                <ClassroomFiles sessionId={session.id} />
              )}
            </div>
          </div>
        )}
      </div>

      {/* Completion & Review Modal */}
      {isEndingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white text-slate-900 rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden p-6 space-y-4">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-xl">
                🏆
              </div>
              <h3 className="text-lg font-bold">
                {isGroupClass ? 'Conclude Live Masterclass' : 'Complete & Rate This Class'}
              </h3>
              <p className="text-xs text-slate-500">
                {isGroupClass
                  ? 'All attendees will receive verified learning credits and certified hours on their profile.'
                  : isMutual
                  ? 'Mutual skill exchange session finished with zero credits.'
                  : '5 credits in escrow will be transferred to the instructor and reflected in both Credit Wallets.'}
              </p>
            </div>

            {/* Rating Stars */}
            <div className="text-center space-y-1.5">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Session Experience Rating:
              </span>
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className="p-1 hover:scale-125 transition-transform cursor-pointer"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        rating >= star
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-slate-200 text-slate-200'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="text-xs font-bold text-amber-700">{rating} of 5 Stars</span>
            </div>

            {/* Review Comment */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Feedback & Session Notes:
              </label>
              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                rows={2}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-hidden focus:border-indigo-500"
              />
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setIsEndingModalOpen(false);
                  openReportModal({
                    targetType: 'CLASS_SUMMARY',
                    classId: session.id,
                    classTitle: session.title || `${session.skill} Live Class`,
                    classTeacherName: session.teacherName,
                    classLearnerName: session.learnerName,
                    classDate: session.date,
                    classTime: session.time,
                    classStatus: session.status,
                    reportedUserId: isTeacher ? session.learnerId : session.teacherId,
                    reportedUserName: isTeacher ? session.learnerName : session.teacherName,
                    targetTitle: `Class Session: ${session.title || session.skill}`,
                  });
                }}
                className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Report an Issue / Dispute</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsEndingModalOpen(false)}
                  className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Continue Class
                </button>
                <button
                  onClick={handleCompleteSession}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 active:scale-95 transition-all cursor-pointer"
                >
                  Confirm & Conclude
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
