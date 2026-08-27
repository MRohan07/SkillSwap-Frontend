import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Video,
  Calendar,
  Clock,
  CheckCircle2,
  Sparkles,
  ArrowRightLeft,
  User,
  ShieldCheck,
  Star,
  PlusCircle,
  Clock3,
  XCircle,
  Check,
  X,
  Radio,
  Users,
  Coins,
  ArrowRight,
  Filter,
  Play,
  Layers,
  BookOpen,
  Info,
  ShieldAlert,
} from 'lucide-react';
import { Session } from '../../types';
import { getSessionTimeWindow } from '../../utils/sessionTiming';
import { CoverArtwork } from '../common/CoverArtwork';
import { UserAvatar } from '../common/UserAvatar';

interface ClassesScheduleViewProps {
  onEnterClassroom: (sessionId: string) => void;
  onOpenPeers: () => void;
}

export const ClassesScheduleView: React.FC<ClassesScheduleViewProps> = ({
  onEnterClassroom,
  onOpenPeers,
}) => {
  const {
    currentUser,
    sessions,
    joinGroupLiveClass,
    setHostGroupClassModalOpen,
    setWalletModalOpen,
    acceptSessionRequest,
    declineSessionRequest,
    cancelSessionRequest,
    openReportModal,
    showToast,
  } = useApp();

  if (!currentUser) return null;

  // Top mode: GROUP_CLASSES vs ONE_ON_ONE
  const [mainView, setMainView] = useState<'GROUP_CLASSES' | 'ONE_ON_ONE'>('GROUP_CLASSES');
  
  // Group Class sub-filter
  const [groupFilter, setGroupFilter] = useState<'ALL' | 'ENROLLED' | 'HOSTED'>('ALL');

  // 1-on-1 sub-filter
  const [oneOnOneFilter, setOneOnOneFilter] = useState<'PENDING' | 'UPCOMING' | 'COMPLETED' | 'ALL'>('PENDING');
  
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);

  // Group Classes
  const groupClasses = sessions.filter((s) => s.type === 'GROUP_CLASS');
  const myEnrolledGroupClasses = groupClasses.filter(
    (s) => (s.participantIds && s.participantIds.includes(currentUser.id)) || s.teacherId === currentUser.id
  );
  const myHostedGroupClasses = groupClasses.filter((s) => s.teacherId === currentUser.id);

  const filteredGroupClasses = groupClasses.filter((s) => {
    if (groupFilter === 'ENROLLED') {
      return (s.participantIds && s.participantIds.includes(currentUser.id)) || s.teacherId === currentUser.id;
    }
    if (groupFilter === 'HOSTED') {
      return s.teacherId === currentUser.id;
    }
    return true;
  });

  // 1-on-1 Sessions
  const myOneOnOneSessions = sessions.filter(
    (s) =>
      s.type !== 'GROUP_CLASS' &&
      (s.teacherId === currentUser.id ||
        s.learnerId === currentUser.id ||
        s.requestedToId === currentUser.id ||
        s.requesterId === currentUser.id)
  );

  const pendingCount = myOneOnOneSessions.filter((s) => s.status === 'PENDING').length;
  const upcomingCount = myOneOnOneSessions.filter((s) => s.status === 'SCHEDULED' || s.status === 'IN_PROGRESS').length;
  const completedCount = myOneOnOneSessions.filter((s) => s.status === 'COMPLETED').length;

  const filteredOneOnOneSessions = myOneOnOneSessions.filter((s) => {
    if (oneOnOneFilter === 'PENDING') return s.status === 'PENDING';
    if (oneOnOneFilter === 'UPCOMING') return s.status === 'SCHEDULED' || s.status === 'IN_PROGRESS';
    if (oneOnOneFilter === 'COMPLETED') return s.status === 'COMPLETED';
    return true;
  });

  const handleEnterSession = (session: Session) => {
    onEnterClassroom(session.id);
  };

  const handleJoinGroupClass = async (session: Session) => {
    const cost = session.creditCost !== undefined ? session.creditCost : 1;
    if (cost > 0 && currentUser.credits < cost && session.teacherId !== currentUser.id) {
      showToast({
        type: 'error',
        title: 'Insufficient Credits',
        message: `You need ${cost} credit${cost === 1 ? '' : 's'} to join this live class. Current balance: ${currentUser.credits} credits.`,
      });
      setWalletModalOpen(true);
      return;
    }

    setActionInProgress(session.id);
    const res = await joinGroupLiveClass(session.id);
    setActionInProgress(null);

    if (res.success) {
      handleEnterSession(session);
    }
  };

  const handleAccept = async (sessionId: string) => {
    setActionInProgress(sessionId);
    await acceptSessionRequest(sessionId);
    setActionInProgress(null);
  };

  const handleDecline = async (sessionId: string) => {
    setActionInProgress(sessionId);
    await declineSessionRequest(sessionId, 'Schedule conflict or unavailable');
    setActionInProgress(null);
  };

  const handleCancel = async (sessionId: string) => {
    setActionInProgress(sessionId);
    await cancelSessionRequest(sessionId);
    setActionInProgress(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Hero Banner with Actions */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-2xl border border-slate-800">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-3">
              <Radio className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              Live Interactive Classrooms & Mentorship
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Classes & Live Masterclass Schedule
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-2 leading-relaxed">
              Join live multi-student group classes for <strong className="text-amber-400 font-bold">1 credit</strong>, host your own masterclasses with scheduled time, or manage 1-on-1 appointments & mutual skill exchanges.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => setHostGroupClassModalOpen(true)}
              className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Radio className="w-4 h-4" />
              Host Live Group Class (Earn 1 Cr/seat)
            </button>
            <button
              onClick={onOpenPeers}
              className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Request 1-on-1 Class
            </button>
          </div>
        </div>
      </div>

      {/* Main Mode Toggle: Group Live Classes vs 1-on-1 Mentorship */}
      <div className="bg-slate-100 p-1.5 rounded-2xl flex items-center max-w-xl">
        <button
          onClick={() => setMainView('GROUP_CLASSES')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            mainView === 'GROUP_CLASSES'
              ? 'bg-white text-indigo-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Radio className={`w-4 h-4 ${mainView === 'GROUP_CLASSES' ? 'text-indigo-600' : 'text-slate-400'}`} />
          <span>Group Live Classes (1 Credit)</span>
          <span className="bg-amber-100 text-amber-900 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
            {groupClasses.length}
          </span>
        </button>

        <button
          onClick={() => setMainView('ONE_ON_ONE')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            mainView === 'ONE_ON_ONE'
              ? 'bg-white text-indigo-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Video className={`w-4 h-4 ${mainView === 'ONE_ON_ONE' ? 'text-indigo-600' : 'text-slate-400'}`} />
          <span>1-on-1 & Mutual Exchanges</span>
          {pendingCount > 0 && (
            <span className="bg-amber-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full animate-pulse">
              {pendingCount}
            </span>
          )}
        </button>
      </div>

      {/* VIEW 1: GROUP LIVE MASTERCLASSES */}
      {mainView === 'GROUP_CLASSES' && (
        <div className="space-y-6">
          {/* Filter Sub-nav */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              {[
                { id: 'ALL', label: 'All Live Masterclasses', count: groupClasses.length },
                { id: 'ENROLLED', label: 'My Enrolled Classes', count: myEnrolledGroupClasses.length },
                { id: 'HOSTED', label: 'Classes I Am Hosting', count: myHostedGroupClasses.length },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setGroupFilter(tab.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    groupFilter === tab.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                      groupFilter === tab.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium bg-indigo-50/70 border border-indigo-100 px-3 py-1.5 rounded-xl">
              <Coins className="w-4 h-4 text-amber-500" />
              <span>Direct 1-Click Join for <strong className="text-slate-800">1 Credit</strong></span>
            </div>
          </div>

          {/* Group Classes Grid */}
          {filteredGroupClasses.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3 shadow-xs">
              <Radio className="w-12 h-12 mx-auto text-slate-300 animate-pulse" />
              <h3 className="text-base font-bold text-slate-800">No Live Group Classes in this filter</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {groupFilter === 'HOSTED'
                  ? 'You have not scheduled any group classes yet. Host a session to share knowledge and earn 1 credit per student!'
                  : 'Explore available group classes or schedule your own live masterclass.'}
              </p>
              <button
                onClick={() => setHostGroupClassModalOpen(true)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors"
              >
                Schedule a Group Class
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGroupClasses.map((session) => {
                const isHost = session.teacherId === currentUser.id;
                const isEnrolled = session.participantIds?.includes(currentUser.id) || isHost;
                const participantCount = session.participants?.length || session.participantIds?.length || 0;
                const maxSeats = session.maxParticipants || 40;
                const percentFull = Math.min(100, Math.round((participantCount / maxSeats) * 100));
                const busy = actionInProgress === session.id;
                const creditPrice = session.creditCost !== undefined ? session.creditCost : 1;
                const timeWindow = getSessionTimeWindow(
                  session.scheduledDate || session.date,
                  session.scheduledTime || session.time,
                  isHost
                );
                const isLiveNow = session.status === 'IN_PROGRESS' || timeWindow.isRoomOpen;

                return (
                  <div
                    key={session.id}
                    className={`bg-white rounded-3xl border transition-all flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-0.5 ${
                      isLiveNow
                        ? 'border-emerald-300 ring-2 ring-emerald-100'
                        : isEnrolled
                        ? 'border-indigo-200'
                        : 'border-slate-200'
                    }`}
                  >
                    <div>
                      {/* Class Cover Artwork / Thumbnail */}
                      <div className="relative">
                        <CoverArtwork
                          thumbnail={session.thumbnail}
                          title={session.title || `${session.skill} Masterclass`}
                          category={session.skill}
                          difficulty="Live Class"
                          aspectRatio="wide"
                        />
                        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                          <span
                            className={`flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md shadow-xs ${
                              isLiveNow
                                ? 'bg-emerald-600 text-white animate-pulse'
                                : 'bg-stone-900/80 backdrop-blur-xs text-stone-100 border border-stone-700'
                            }`}
                          >
                            <Radio className="w-3 h-3" />
                            {isLiveNow ? 'Room Open' : 'Live Class'}
                          </span>
                          <span className="bg-stone-900/80 backdrop-blur-xs text-amber-300 border border-amber-500/30 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-xs">
                            <Coins className="w-3 h-3 text-amber-400" />
                            {creditPrice === 0 ? 'Free' : `${creditPrice} Cr`}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 sm:p-5 space-y-3.5">
                        {/* Title & Topic */}
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-700 bg-stone-100 px-2 py-0.5 rounded-md inline-block">
                              {session.skill}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${timeWindow.badgeClass}`}>
                              {timeWindow.statusLabel}
                            </span>
                          </div>
                          <h3 className="text-sm sm:text-base font-bold text-stone-900 mt-2 line-clamp-2 leading-snug">
                            {session.title || `${session.skill} Masterclass`}
                          </h3>
                          {session.notes && (
                            <p className="text-xs text-stone-600 mt-1.5 line-clamp-2 leading-relaxed">
                              {session.notes}
                            </p>
                          )}
                        </div>

                        {/* Instructor Card */}
                        <div className="p-2.5 bg-stone-50 rounded-2xl border border-stone-200/80 flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <UserAvatar name={session.teacherName} avatar={session.teacherAvatar} size="sm" />
                            <div>
                              <p className="text-xs font-bold text-stone-900 flex items-center gap-1">
                                <span>{session.teacherName}</span>
                                {isHost && (
                                  <span className="bg-stone-900 text-white text-[9px] font-bold px-1.5 rounded-sm">
                                    Host
                                  </span>
                                )}
                              </p>
                              <p className="text-[10px] text-stone-500">Instructor & Mentor</p>
                            </div>
                          </div>

                          <div className="text-right text-[11px] font-bold text-stone-700 flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                            <span>4.9</span>
                          </div>
                        </div>

                        {/* Scheduled Time & Room Access Window */}
                        <div className="space-y-1 bg-stone-50 p-2.5 rounded-xl border border-stone-200 text-xs">
                          <div className="flex items-center justify-between text-stone-800">
                            <div className="flex items-center gap-1.5 font-bold">
                              <Clock className="w-3.5 h-3.5 text-stone-600" />
                              <span>Class: {session.scheduledTime || session.time}</span>
                            </div>
                            <span className="text-[10px] font-bold text-stone-700 bg-white px-2 py-0.5 rounded-md border border-stone-200">
                              {session.durationMinutes} mins
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-stone-500 font-medium pt-1 border-t border-stone-200/60">
                            <span>Room Access Window:</span>
                            <span className="font-bold text-stone-800">{timeWindow.openTimeStr} – {timeWindow.closeTimeStr}</span>
                          </div>
                        </div>

                        {/* Seat Capacity Bar & Attendees */}
                        <div>
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="text-stone-500 font-medium flex items-center gap-1 text-[11px]">
                              <Users className="w-3.5 h-3.5 text-stone-400" />
                              <span>{participantCount} Students Enrolled</span>
                            </span>
                            <span className="text-[11px] font-bold text-stone-700">
                              {participantCount} / {maxSeats} Seats
                            </span>
                          </div>

                          {/* Progress Bar */}
                          <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                percentFull >= 90 ? 'bg-rose-500' : percentFull >= 50 ? 'bg-amber-600' : 'bg-stone-800'
                              }`}
                              style={{ width: `${percentFull}%` }}
                            />
                          </div>

                          {/* Enrolled Avatar Stack */}
                          {session.participants && session.participants.length > 0 && (
                            <div className="flex items-center gap-1.5 mt-2">
                              <div className="flex -space-x-1.5 overflow-hidden">
                                {session.participants.slice(0, 4).map((p, idx) => (
                                  <UserAvatar
                                    key={idx}
                                    name={p.name}
                                    avatar={p.avatar}
                                    size="xs"
                                    className="ring-2 ring-white"
                                  />
                                ))}
                              </div>
                              {session.participants.length > 4 && (
                                <span className="text-[10px] text-stone-500 font-semibold">
                                  +{session.participants.length - 4} peers
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="p-4 bg-slate-50 border-t border-slate-100">
                      {isHost ? (
                        <button
                          onClick={() => handleEnterSession(session)}
                          className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Radio className="w-4 h-4" />
                          <span>{timeWindow.isRoomOpen ? 'Enter Live Classroom (Host)' : 'Open Classroom Studio (Host)'}</span>
                        </button>
                      ) : isEnrolled ? (
                        <button
                          onClick={() => handleEnterSession(session)}
                          className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                            timeWindow.isRoomOpen
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/20'
                              : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/20'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{timeWindow.isRoomOpen ? 'Room Open • Enter Live Classroom' : `Enrolled • Opens at ${timeWindow.openTimeStr}`}</span>
                        </button>
                      ) : (
                        <button
                          disabled={busy || participantCount >= maxSeats}
                          onClick={() => handleJoinGroupClass(session)}
                          className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-500/20 active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Coins className="w-4 h-4 text-amber-300" />
                          <span>{busy ? 'Enrolling...' : creditPrice === 0 ? 'Join Free Class (0 Credits)' : `Direct Join Class (${creditPrice} Credit${creditPrice === 1 ? '' : 's'})`}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: 1-ON-1 SESSIONS & MUTUAL EXCHANGES */}
      {mainView === 'ONE_ON_ONE' && (
        <div className="space-y-6">
          {/* Sub-tabs Filter */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
            {[
              {
                id: 'PENDING',
                label: 'Booking Requests',
                count: pendingCount,
                badgeColor: pendingCount > 0 ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600',
              },
              {
                id: 'UPCOMING',
                label: 'Upcoming & Live',
                count: upcomingCount,
                badgeColor: upcomingCount > 0 ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600',
              },
              {
                id: 'COMPLETED',
                label: 'Past Completed',
                count: completedCount,
                badgeColor: 'bg-slate-100 text-slate-600',
              },
              {
                id: 'ALL',
                label: 'All Appointments',
                count: myOneOnOneSessions.length,
                badgeColor: 'bg-slate-100 text-slate-600',
              },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setOneOnOneFilter(tab.id as any)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  oneOnOneFilter === tab.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    oneOnOneFilter === tab.id ? 'bg-white/20 text-white' : tab.badgeColor
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Sessions Grid */}
          {filteredOneOnOneSessions.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3 shadow-xs">
              <Video className="w-12 h-12 mx-auto text-slate-300" />
              <h3 className="text-base font-bold text-slate-800">
                {oneOnOneFilter === 'PENDING' ? 'No pending booking requests' : 'No 1-on-1 classes found'}
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {oneOnOneFilter === 'PENDING'
                  ? 'When a peer requests an appointment or you send a request, it will appear here for review.'
                  : 'Book a 1-on-1 class or request a free 0-credit mutual exchange with a study peer!'}
              </p>
              <button
                onClick={onOpenPeers}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors cursor-pointer"
              >
                Find Peers & Mentors
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOneOnOneSessions.map((session) => {
                const isTeacher = session.teacherId === currentUser.id;
                const isRequester = session.requesterId === currentUser.id;
                const isRecipient = (session.requestedToId === currentUser.id) || (isTeacher && !isRequester);
                const isMutual = session.type === 'MUTUAL_EXCHANGE';
                const isPending = session.status === 'PENDING';
                const isScheduled = session.status === 'SCHEDULED' || session.status === 'IN_PROGRESS';
                const isCompleted = session.status === 'COMPLETED';
                const isDeclined = session.status === 'DECLINED';
                const busy = actionInProgress === session.id;

                return (
                  <div
                    key={session.id}
                    className={`bg-white rounded-2xl border transition-all flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-md ${
                      isPending
                        ? 'border-amber-200 ring-1 ring-amber-100'
                        : isDeclined
                        ? 'border-slate-200 opacity-75'
                        : 'border-slate-200'
                    }`}
                  >
                    <div>
                      {/* Top Status Header */}
                      <div
                        className={`px-4 py-2.5 text-xs font-bold flex items-center justify-between border-b ${
                          isPending
                            ? 'bg-amber-50 text-amber-950 border-amber-100'
                            : isMutual
                            ? 'bg-emerald-50 text-emerald-900 border-emerald-100'
                            : isDeclined
                            ? 'bg-rose-50 text-rose-950 border-rose-100'
                            : 'bg-indigo-50 text-indigo-950 border-indigo-100'
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          {isMutual ? (
                            <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Video className="w-3.5 h-3.5 text-indigo-600" />
                          )}
                          {isMutual ? 'Mutual Skill Exchange (0 Cr)' : '1-on-1 Mentorship (5 Credits)'}
                        </span>

                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full ${
                              isPending
                                ? 'bg-amber-500 text-white'
                                : isScheduled
                                ? 'bg-emerald-600 text-white animate-pulse'
                                : isCompleted
                                ? 'bg-slate-200 text-slate-700'
                                : 'bg-rose-500 text-white'
                            }`}
                          >
                            {isPending
                              ? isRecipient
                                ? 'Action Needed'
                                : 'Awaiting Peer'
                              : isScheduled
                              ? 'Ready to Join'
                              : isCompleted
                              ? 'Completed'
                              : 'Declined'}
                          </span>

                          <button
                            onClick={() =>
                              openReportModal({
                                targetType: isPending ? 'CLASS_REQUEST' : 'LIVE_CLASS',
                                classId: session.id,
                                classTitle: session.title || `${session.skill} Class`,
                                classTeacherName: session.teacherName,
                                classLearnerName: session.learnerName,
                                classDate: session.scheduledDate || session.date,
                                classTime: session.scheduledTime || session.time,
                                classStatus: session.status,
                                reportedUserId: isTeacher ? session.learnerId : session.teacherId,
                                reportedUserName: isTeacher ? session.learnerName : session.teacherName,
                                targetTitle: `${isPending ? 'Class Request' : 'Class Session'}: ${session.skill}`,
                              })
                            }
                            className="p-1 rounded-lg hover:bg-black/10 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Report Session / Dispute"
                          >
                            <ShieldAlert className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="p-5 space-y-4">
                        {/* Title & Subject */}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                              {session.skill}
                            </span>
                            {isMutual && (
                              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                                Mutual Match
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-bold text-slate-900 mt-2">
                            {session.skill} Coaching & Session
                          </h3>
                          {session.notes && (
                            <p className="text-xs text-slate-600 mt-1.5 p-2 bg-slate-50 rounded-lg border border-slate-100 italic line-clamp-2">
                              "{session.notes}"
                            </p>
                          )}
                        </div>

                        {/* Participant Details */}
                        <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-stone-500 font-medium">Instructor / Peer:</span>
                            <div className="flex items-center gap-1.5 font-bold text-stone-900">
                              <UserAvatar name={session.teacherName} avatar={session.teacherAvatar} size="xs" />
                              <span>{session.teacherName} {isTeacher ? '(You)' : ''}</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-stone-500 font-medium">Learner:</span>
                            <div className="flex items-center gap-1.5 font-bold text-stone-900">
                              <UserAvatar name={session.learnerName} avatar={session.learnerAvatar} size="xs" />
                              <span>{session.learnerName} {!isTeacher ? '(You)' : ''}</span>
                            </div>
                          </div>
                        </div>

                        {/* Schedule Details */}
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-4 h-4 text-slate-400" />
                            <span className="font-medium text-slate-700">{session.scheduledDate || 'Flexible'}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-slate-400" />
                            <span className="font-medium text-slate-700">{session.scheduledTime || '60 min'}</span>
                          </div>
                        </div>

                        {/* Escrow Note for Pending Requests */}
                        {isPending && (
                          <div className="p-2.5 bg-amber-50/80 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1">
                            <div className="flex items-center gap-1.5 font-bold">
                              <Clock3 className="w-3.5 h-3.5 text-amber-600" />
                              <span>
                                {isRecipient
                                  ? 'Request pending your confirmation'
                                  : `Sent to ${isTeacher ? session.learnerName : session.teacherName}`}
                              </span>
                            </div>
                            <p className="text-[11px] text-amber-800">
                              {session.type === 'ONE_ON_ONE'
                                ? '5 credits are safely held in escrow until completion.'
                                : 'Mutual exchange - 0 credits for both peers.'}
                            </p>
                          </div>
                        )}

                        {/* Review Feedback */}
                        {session.reviewComment && (
                          <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-xs">
                            <div className="flex items-center gap-1 font-bold text-amber-900">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                              <span>Rated {session.rating}/5.0 Stars</span>
                            </div>
                            <p className="text-amber-800 text-[11px] mt-0.5">"{session.reviewComment}"</p>
                          </div>
                        )}

                        {/* Declined Reason */}
                        {isDeclined && (
                          <div className="p-2.5 bg-rose-50 rounded-xl border border-rose-200 text-xs text-rose-800">
                            <span className="font-bold block">Appointment Declined</span>
                            <p className="text-[11px] mt-0.5">
                              {session.declineReason || 'Schedule conflict. Escrow credits were refunded.'}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Footer Action Buttons */}
                    <div className="p-4 bg-slate-50 border-t border-slate-100">
                      {isPending ? (
                        isRecipient ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleAccept(session.id); }}
                              className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Check className="w-4 h-4" />
                              <span>Accept Request</span>
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDecline(session.id); }}
                              className="py-2.5 px-3 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 font-bold text-xs active:scale-95 transition-all flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                              <span>Decline</span>
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-amber-700 font-medium flex items-center gap-1">
                              <Clock3 className="w-3.5 h-3.5" />
                              Waiting for peer...
                            </span>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleCancel(session.id); }}
                              className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-xs font-semibold active:scale-95 transition-all cursor-pointer"
                            >
                              Cancel Request
                            </button>
                          </div>
                        )
                      ) : isScheduled ? (
                        <button
                          type="button"
                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleEnterSession(session); }}
                          className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <Video className="w-4 h-4" />
                          <span>Enter Virtual Classroom</span>
                        </button>
                      ) : isCompleted ? (
                        <div className="text-center py-1 text-xs font-semibold text-emerald-700 flex items-center justify-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Class Completed & Verified</span>
                        </div>
                      ) : (
                        <div className="text-center py-1 text-xs font-semibold text-slate-500 flex items-center justify-center gap-1">
                          <XCircle className="w-4 h-4" />
                          <span>Appointment Cancelled / Declined</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
