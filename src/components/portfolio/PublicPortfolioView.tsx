import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { User, WorkExperience, Achievement } from '../../types';
import { calculateSkillMatch } from '../../services/matchmaker';
import { COMPREHENSIVE_UNIVERSITIES } from '../../data/colleges';
import {
  Star,
  CheckCircle,
  GraduationCap,
  Video,
  ArrowRightLeft,
  MessageSquare,
  Award,
  BookOpen,
  Briefcase,
  Edit3,
  Sparkles,
  ShieldCheck,
  Calendar,
  Plus,
  Trash2,
  ExternalLink,
  MapPin,
  Clock,
  Layers,
  ShieldAlert,
  Check,
  X,
  UserCheck,
} from 'lucide-react';
import { CourseCard } from '../courses/CourseCard';

interface PublicPortfolioViewProps {
  username?: string;
  onOpenMessage: (user: User) => void;
  onWatchCourse: (courseId: string) => void;
}

export const PublicPortfolioView: React.FC<PublicPortfolioViewProps> = ({
  username,
  onOpenMessage,
  onWatchCourse,
}) => {
  const {
    currentUser,
    users,
    courses,
    sessions,
    reviews,
    setBookClassModalUser,
    setMutualExchangeModalUser,
    cancelSessionRequest,
    acceptSessionRequest,
    declineSessionRequest,
    openReportModal,
    showToast,
  } = useApp();

  const [isCancelling, setIsCancelling] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const [isDeclining, setIsDeclining] = useState(false);

  // Find target user by username or ID
  const targetUser = username
    ? users.find(
        (u) =>
          u.username.toLowerCase() === username.toLowerCase() ||
          u.id === username ||
          u.name.toLowerCase() === username.toLowerCase()
      ) || currentUser
    : currentUser;

  const isOwnProfile = targetUser.id === currentUser.id;
  const match = calculateSkillMatch(currentUser, targetUser);

  const targetCourses = (courses || []).filter((c) => c.creatorId === targetUser.id && c.status === 'APPROVED');
  const targetClasses = (sessions || []).filter((c) => c.teacherId === targetUser.id);
  const targetReviews = (reviews || []).filter((r) => r.targetUserId === targetUser.id);

  // Find active pending or scheduled session between currentUser and targetUser
  const activePendingSession = (sessions || []).find(
    (s) =>
      s.status === 'PENDING' &&
      ((s.learnerId === currentUser?.id && s.teacherId === targetUser.id) ||
        (s.teacherId === currentUser?.id && s.learnerId === targetUser.id))
  );

  const activeScheduledSession = (sessions || []).find(
    (s) =>
      s.status === 'SCHEDULED' &&
      ((s.learnerId === currentUser?.id && s.teacherId === targetUser.id) ||
        (s.teacherId === currentUser?.id && s.learnerId === targetUser.id))
  );

  const hasSentPending = activePendingSession && activePendingSession.learnerId === currentUser?.id;
  const hasReceivedPending = activePendingSession && activePendingSession.teacherId === currentUser?.id;

  const handleCancelRequest = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!activePendingSession || isCancelling) return;
    setIsCancelling(true);
    try {
      await cancelSessionRequest(activePendingSession.id);
    } finally {
      setIsCancelling(false);
    }
  };

  const handleAcceptRequest = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!activePendingSession || isAccepting) return;
    setIsAccepting(true);
    try {
      await acceptSessionRequest(activePendingSession.id);
    } finally {
      setIsAccepting(false);
    }
  };

  const handleDeclineRequest = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!activePendingSession || isDeclining) return;
    setIsDeclining(true);
    try {
      await declineSessionRequest(activePendingSession.id);
    } finally {
      setIsDeclining(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Profile Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Banner */}
        <div className="h-44 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 relative">
          {match.isMutual && !isOwnProfile && (
            <div className="absolute top-4 right-4 bg-emerald-500 text-white px-3 py-1 rounded-full text-xs font-black flex items-center gap-1.5 shadow-md">
              <Sparkles className="w-3.5 h-3.5" />
              <span>100% Mutual Skill Match</span>
            </div>
          )}
        </div>

        <div className="px-6 pb-6 pt-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
            {/* Avatar & Title */}
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 min-w-0">
              <div className="relative shrink-0 -mt-14 sm:-mt-16 w-24 h-24 sm:w-28 sm:h-28">
                <img
                  src={targetUser.avatar}
                  alt={targetUser.name}
                  className="w-full h-full rounded-3xl object-cover border-4 border-white shadow-md bg-white"
                />
                {targetUser.verified && (
                  <CheckCircle className="w-6 h-6 text-indigo-600 bg-white rounded-full absolute -bottom-1 -right-1 shadow-xs" />
                )}
              </div>

              <div className="min-w-0 pt-1 sm:pt-0 sm:pb-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-tight">
                    {targetUser.name}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                    {targetUser.profileTags?.[0] || 'Student Peer'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium">@{targetUser.username}</p>
                <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold">
                  <GraduationCap className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span className="truncate">{targetUser.college} • {targetUser.year}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons for Visitor */}
            {!isOwnProfile && (
              <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0 pt-1 sm:pt-0">
                {activeScheduledSession ? (
                  <span className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-1.5 shadow-xs">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Connected</span>
                  </span>
                ) : hasSentPending ? (
                  <div className="flex items-center gap-2">
                    <span className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold flex items-center gap-1.5 shadow-xs">
                      <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                      <span>Request Pending</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleCancelRequest}
                      disabled={isCancelling}
                      className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      title="Cancel Request"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>{isCancelling ? 'Cancelling...' : 'Cancel Request'}</span>
                    </button>
                  </div>
                ) : hasReceivedPending ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAcceptRequest}
                      disabled={isAccepting}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isAccepting ? 'Accepting...' : 'Accept Proposal'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDeclineRequest}
                      disabled={isDeclining}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>{isDeclining ? 'Declining...' : 'Decline'}</span>
                    </button>
                  </div>
                ) : match.isMutual ? (
                  <button
                    type="button"
                    onClick={(e) => { e.preventDefault(); setMutualExchangeModalUser(targetUser); }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    <span>Free Exchange (0 Cr)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => { e.preventDefault(); setBookClassModalUser(targetUser); }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Book Class (5 Cr)</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); onOpenMessage(targetUser); }}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Send Message</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    openReportModal({
                      targetType: 'USER',
                      reportedUserId: targetUser.id,
                      reportedUserName: targetUser.name,
                      reportedUserAvatar: targetUser.avatar,
                      reportedUserCollege: targetUser.college,
                      targetTitle: `Profile of ${targetUser.name}`,
                    });
                  }}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 transition-colors cursor-pointer"
                  title="Report User Profile"
                >
                  <ShieldAlert className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Rating
              </span>
              <div className="flex items-center gap-1.5 mt-1">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-black text-slate-900 text-sm">{targetUser.rating}</span>
                <span className="text-xs text-slate-400">({targetUser.reviewCount || 0} reviews)</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Classes Offered
              </span>
              <span className="font-black text-slate-900 text-sm block mt-1">
                {targetClasses.length} Live Classes
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Recorded Courses
              </span>
              <span className="font-black text-slate-900 text-sm block mt-1">
                {targetCourses.length} Courses
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Learning Preference
              </span>
              <span className="font-black text-slate-900 text-sm block mt-1">
                {match.isMutual ? 'Mutual Swap Active' : '1-on-1 Mentorship'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Skills & Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Teaching & Learning Skills */}
        <div className="lg:col-span-2 space-y-6">
          {/* About Bio */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">About</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              {targetUser.bio || 'Passionate student active on SkillSwap to share knowledge and level up peer tech skills.'}
            </p>
          </div>

          {/* Teaching Skills Section */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-600" />
                <span>Skills Offered (Can Teach)</span>
              </h2>
              <span className="text-xs text-slate-400 font-bold">{targetUser.teachSkills?.length || 0} Skills</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {(targetUser.teachSkills || []).map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Learning Skills Section */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                <span>Skills Desired (Wants to Learn)</span>
              </h2>
              <span className="text-xs text-slate-400 font-bold">{targetUser.learnSkills?.length || 0} Skills</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {(targetUser.learnSkills || []).map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Courses Library by User */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-600" />
              <span>Published Video Courses ({targetCourses.length})</span>
            </h2>

            {targetCourses.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No published courses yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {targetCourses.map((c) => (
                  <CourseCard
                    key={c.id}
                    item={c}
                    onUnlock={() => onWatchCourse(c.id)}
                    onWatch={() => onWatchCourse(c.id)}
                    onOpenCreator={() => {}}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Badges & Info */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Campus Details</h3>
            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Institution:</span>
                <span className="font-semibold text-slate-800 text-right">{targetUser.college}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Year / Stream:</span>
                <span className="font-semibold text-slate-800">{targetUser.year} • {targetUser.course}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Member Status:</span>
                <span className="font-semibold text-emerald-600">Active Peer</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Total Credits:</span>
                <span className="font-black text-amber-600">{targetUser.credits || 0} Credits</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-6 rounded-3xl border border-indigo-100 space-y-3">
            <div className="flex items-center gap-2 text-indigo-700">
              <ShieldCheck className="w-5 h-5" />
              <h4 className="text-xs font-black uppercase tracking-wider">Verified Skill Guarantee</h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              All peer exchange sessions are protected under the SkillSwap peer honor code with interactive live coding and recorded sessions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
