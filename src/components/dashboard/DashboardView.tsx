import React from 'react';
import { useApp } from '../../context/AppContext';
import { rankPeers } from '../../services/matchmaker';
import { CourseCard } from '../courses/CourseCard';
import {
  Sparkles,
  ArrowRightLeft,
  Video,
  BookOpen,
  Trophy,
  Users,
  ArrowRight,
  Star,
  CheckCircle2,
  Calendar,
  Zap,
  Target,
  Clock,
  Coins,
  GraduationCap,
  PlusCircle,
  Code2,
  Megaphone,
  AlertTriangle,
  Flame,
} from 'lucide-react';
import { User } from '../../types';

interface DashboardViewProps {
  onNavigateTab: (tab: string) => void;
  onOpenMessage: (user: User) => void;
  onOpenPortfolio: (username: string) => void;
  onWatchCourse: (courseId: string) => void;
  onEnterClassroom: (sessionId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigateTab,
  onOpenMessage,
  onOpenPortfolio,
  onWatchCourse,
  onEnterClassroom,
}) => {
  const {
    currentUser,
    users,
    courses,
    classes,
    sessions,
    announcements,
    setMutualExchangeModalUser,
    setWalletModalOpen,
  } = useApp();

  if (!currentUser) return null;

  const allRanked = rankPeers(currentUser, users || []);
  const hundredPercentMatches = (allRanked || []).filter((p) => p.match.score === 100 || p.match.isMutual);
  const topMutualMatch =
    hundredPercentMatches[0] ||
    (allRanked.length > 0 && allRanked[0].match.score >= 80 ? allRanked[0] : null);

  const featuredCourses = (courses || []).filter((c) => c.status === 'APPROVED').slice(0, 3);
  const upcomingClasses = (sessions || [])
    .filter((s) => s.type === 'GROUP_CLASS' || s.status === 'SCHEDULED' || s.status === 'IN_PROGRESS')
    .slice(0, 3);

  const upcomingSessions = (sessions || []).filter(
    (s) =>
      (s.teacherId === currentUser.id ||
        s.learnerId === currentUser.id ||
        s.participantIds?.includes(currentUser.id)) &&
      (s.status === 'SCHEDULED' || s.status === 'IN_PROGRESS')
  );

  const activeBroadcasts = (announcements || []).filter((a) => a.active);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner Card */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl">
        <div className="max-w-3xl relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
            <span>Peer Skill Network</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
            Welcome back, {currentUser.name}! 👋
          </h1>
          <p className="text-indigo-100 text-sm sm:text-base leading-relaxed">
            Ready to learn and teach? Connect with campus peers for 0-credit skill exchanges or join interactive live masterclasses.
          </p>

          {/* Quick Action Navigation Buttons */}
          <div className="pt-3 flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => onNavigateTab('peers')}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Peers Matchmaker</span>
            </button>

            <button
              onClick={() => onNavigateTab('classes')}
              className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold backdrop-blur-md border border-white/20 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Join Live Classes</span>
            </button>

            <button
              onClick={() => onNavigateTab('creator-studio')}
              className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold backdrop-blur-md border border-white/20 transition flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Teach a Skill</span>
            </button>

            <button
              onClick={() => onNavigateTab('learn')}
              className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold backdrop-blur-md border border-white/20 transition flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Learn Library</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div
          onClick={() => setWalletModalOpen(true)}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-amber-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-amber-600 mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Available Balance</span>
            <Coins className="w-5 h-5" />
          </div>
          <p className="text-2xl font-black text-slate-900">{currentUser.credits} <span className="text-xs font-bold text-amber-600">Credits</span></p>
          <span className="text-[10px] text-slate-400 font-semibold mt-1 block">Click to manage wallet →</span>
        </div>

        <div
          onClick={() => onNavigateTab('peers')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-emerald-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-emerald-600 mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Mutual Matches</span>
            <ArrowRightLeft className="w-5 h-5" />
          </div>
          <p className="text-2xl font-black text-slate-900">{hundredPercentMatches.length} <span className="text-xs font-bold text-emerald-600">0 Cr Free</span></p>
          <span className="text-[10px] text-slate-400 font-semibold mt-1 block">View compatible peers →</span>
        </div>

        <div
          onClick={() => onNavigateTab('classes')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-indigo-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-indigo-600 mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Live Classes</span>
            <Video className="w-5 h-5" />
          </div>
          <p className="text-2xl font-black text-slate-900">{classes.length} <span className="text-xs font-bold text-indigo-600">Scheduled</span></p>
          <span className="text-[10px] text-slate-400 font-semibold mt-1 block">Browse sessions →</span>
        </div>

        <div
          onClick={() => onNavigateTab('learn')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-purple-300 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-purple-600 mb-2">
            <span className="text-xs font-extrabold uppercase tracking-wide text-slate-500">Courses Library</span>
            <BookOpen className="w-5 h-5" />
          </div>
          <p className="text-2xl font-black text-slate-900">{courses.length} <span className="text-xs font-bold text-purple-600">Modules</span></p>
          <span className="text-[10px] text-slate-400 font-semibold mt-1 block">Watch tutorials →</span>
        </div>
      </div>

      {/* Campus Broadcast Notices (if any active announcements exist) */}
      {activeBroadcasts.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide">
                Campus Broadcasts & Platform Notices ({activeBroadcasts.length})
              </h2>
            </div>
            <span className="text-xs text-slate-400 font-medium">Live Official Updates</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeBroadcasts.map((ann) => {
              const isUrgent = ann.priority === 'URGENT';
              const isHigh = ann.priority === 'HIGH';
              return (
                <div
                  key={ann.id}
                  className={`p-4 sm:p-5 rounded-2xl border transition shadow-xs flex flex-col justify-between space-y-3 ${
                    isUrgent
                      ? 'bg-rose-50/70 border-rose-200 hover:bg-rose-50'
                      : isHigh
                      ? 'bg-amber-50/70 border-amber-200 hover:bg-amber-50'
                      : 'bg-indigo-50/50 border-indigo-100 hover:bg-indigo-50/80'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider ${
                          isUrgent
                            ? 'bg-rose-600 text-white'
                            : isHigh
                            ? 'bg-amber-600 text-white'
                            : 'bg-indigo-600 text-white'
                        }`}
                      >
                        {ann.priority} Notice
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium">
                        {new Date(ann.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-sm text-slate-900">
                      {ann.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {ann.content || ann.message || ''}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-200/60">
                    <span>From: {ann.authorName || 'Platform Administration'}</span>
                    <span className="font-semibold text-indigo-700">Target: {ann.targetAudience}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (Col 5): Mutual Match Spotlight & Daily Challenge */}
        <div className="lg:col-span-5 space-y-6">
          {/* Mutual Match Spotlight Card */}
          {topMutualMatch ? (
            <div className="bg-white p-6 rounded-3xl border border-emerald-200 shadow-xs ring-2 ring-emerald-50 space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  100% Mutual Skill Match
                </span>
                <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                  0 Credits (Free)
                </span>
              </div>

              <div className="flex items-start gap-3.5">
                <img
                  src={topMutualMatch.user.avatar}
                  alt={topMutualMatch.user.name}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-100 shadow-xs"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-extrabold text-sm text-slate-900 truncate">
                    {topMutualMatch.user.name}
                  </h3>
                  <p className="text-xs text-slate-500 truncate">
                    {topMutualMatch.user.year} • {topMutualMatch.user.course || topMutualMatch.user.profileTags?.[0] || 'Peer Mentor'}
                  </p>
                  <div className="flex items-center gap-1 mt-1 text-xs text-amber-500 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{topMutualMatch.user.rating}</span>
                    <span className="text-[10px] text-slate-400">({topMutualMatch.user.reviewCount} reviews)</span>
                  </div>
                </div>
              </div>

              {/* Skills Exchange Info */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 bg-white rounded-xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">You Teach:</span>
                    <span className="font-bold text-indigo-700 truncate block mt-0.5">
                      {topMutualMatch.match.canTeachThem[0] || currentUser.teachSkills[0] || 'Code / DSA'}
                    </span>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">They Teach:</span>
                    <span className="font-bold text-emerald-700 truncate block mt-0.5">
                      {topMutualMatch.match.theyCanTeachYou[0] || topMutualMatch.user.teachSkills[0] || 'Algorithms'}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-600 italic">"{topMutualMatch.match.explanation}"</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setMutualExchangeModalUser(topMutualMatch.user)}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  <span>Start Free Exchange (0 Cr)</span>
                </button>
                <button
                  onClick={() => onOpenPortfolio(topMutualMatch.user.username)}
                  className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  Profile
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs text-center space-y-3">
              <Users className="w-10 h-10 text-indigo-500 mx-auto" />
              <h3 className="font-extrabold text-sm text-slate-900">Discover Compatible Peers</h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Customize the skills you want to learn in Peers to find 100% mutual matches.
              </p>
              <button
                onClick={() => onNavigateTab('peers')}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
              >
                Go to Peers Matchmaker
              </button>
            </div>
          )}

          {/* Daily Learning Challenge Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-purple-900 uppercase tracking-wide flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-purple-600" />
                Daily Campus Challenge
              </span>
              <span className="text-xs font-extrabold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                +15 Credits
              </span>
            </div>
            <h4 className="text-sm font-black text-slate-900">Dynamic Programming: Longest Increasing Subsequence</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Solve the LIS problem in O(N log N) time and earn verified peer review badge and bonus credits.
            </p>
            <button
              onClick={() => onNavigateTab('challenges')}
              className="w-full py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1"
            >
              <span>Solve Challenge & Submit Code</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Column (Col 7): Live Classes & Featured Courses */}
        <div className="lg:col-span-7 space-y-6">
          {/* Upcoming Live Classes Section */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Video className="w-4 h-4 text-indigo-600" />
                Upcoming Live Masterclasses
              </h2>
              <button
                onClick={() => onNavigateTab('classes')}
                className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
              >
                View All ({(sessions || []).length}) →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {upcomingClasses.map((cls) => (
                <div
                  key={cls.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-indigo-200 hover:shadow-xs transition space-y-3 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-extrabold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                        {cls.skill}
                      </span>
                      <span className="font-extrabold text-amber-700">{cls.creditCost ?? 1} Credits</span>
                    </div>
                    <h3 className="font-black text-sm text-slate-900 line-clamp-1">{cls.title || cls.skill}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1">{cls.notes || `Interactive session covering ${cls.skill}.`}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500 font-medium">By {cls.teacherName || 'Instructor'}</span>
                    <button
                      onClick={() => onNavigateTab('classes')}
                      className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition cursor-pointer"
                    >
                      Join Class
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Learn Library Highlights */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-purple-600" />
                Recommended Courses & Modules
              </h2>
              <button
                onClick={() => onNavigateTab('learn')}
                className="text-xs font-bold text-purple-600 hover:underline cursor-pointer"
              >
                Browse All ({courses.length}) →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {featuredCourses.map((c) => (
                <CourseCard key={c.id} course={c} onWatchCourse={onWatchCourse} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
