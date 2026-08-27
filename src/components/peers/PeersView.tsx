import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateSkillMatch } from '../../services/matchmaker';
import { PeerCard } from './PeerCard';
import {
  Sparkles,
  Users,
  Filter,
  Search,
  ArrowRightLeft,
  GraduationCap,
  CheckCircle,
  Plus,
  X,
  RefreshCw,
  BookOpen,
  Video,
  Star,
  SlidersHorizontal,
  Award,
  Layers,
  Clock,
  ChevronDown,
  ShieldAlert,
} from 'lucide-react';
import { User, MatchScoreResult } from '../../types';
import {
  COMPREHENSIVE_UNIVERSITIES,
  getCampusesForUniversity,
} from '../../data/colleges';

interface PeersViewProps {
  onOpenMessage: (user: User) => void;
  onOpenPortfolio: (username: string) => void;
}

const POPULAR_SKILLS = [
  'Python',
  'Java',
  'React',
  'TypeScript',
  'DSA & Algorithms',
  'System Design',
  'Machine Learning',
  'SQL & Databases',
  'UI/UX (Figma)',
  'C++',
  'Next.js',
  'Docker & DevOps',
  'Spring Boot',
  'Full Stack Web',
];

const PROFILE_TAG_OPTIONS = [
  'ALL',
  'Learner',
  'Tutor',
  'Experienced Coder',
  'Java Developer',
  'Python Developer',
  'Web Developer',
  'DSA Tutor',
  'DSA Learner',
  'Competitive Programmer',
  'UI/UX Designer',
  'AI/ML Enthusiast',
  'Course Creator',
];

export const PeersView: React.FC<PeersViewProps> = ({ onOpenMessage, onOpenPortfolio }) => {
  const {
    currentUser,
    users,
    requests,
    acceptPeerRequest,
    declinePeerRequest,
    openReportModal,
    searchQuery,
    setSearchQuery,
    setBookClassModalUser,
    setMutualExchangeModalUser,
    showToast,
  } = useApp();

  if (!currentUser) return null;

  // Search Modes: 'ALL' | 'PEERS' | 'TUTORS'
  const [searchMode, setSearchMode] = useState<'ALL' | 'PEERS' | 'TUTORS'>('PEERS');

  // Interactive Matchmaker Skill State (Editable by user at any time)
  const [customLearnSkills, setCustomLearnSkills] = useState<string[]>(
    currentUser.learnSkills && currentUser.learnSkills.length > 0 ? [...currentUser.learnSkills] : ['Java', 'System Design']
  );
  const [customTeachSkills, setCustomTeachSkills] = useState<string[]>(
    currentUser.teachSkills && currentUser.teachSkills.length > 0 ? [...currentUser.teachSkills] : ['Python', 'React']
  );

  // Inputs for adding skills
  const [newLearnInput, setNewLearnInput] = useState('');
  const [newTeachInput, setNewTeachInput] = useState('');

  // Tutor tab specific target skill
  const [tutorTargetSkill, setTutorTargetSkill] = useState<string>('Java');

  // Advanced Filters
  const [selectedUniversity, setSelectedUniversity] = useState<string>('ALL');
  const [selectedCampus, setSelectedCampus] = useState<string>('ALL');
  const [selectedTag, setSelectedTag] = useState<string>('ALL');
  const [selectedExperience, setSelectedExperience] = useState<string>('ALL');
  const [minRating, setMinRating] = useState<number>(0);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState<boolean>(false);

  // Dynamic campus list based on selected university
  const campusOptions = useMemo(() => {
    if (selectedUniversity === 'ALL') return [];
    return getCampusesForUniversity(selectedUniversity);
  }, [selectedUniversity]);

  // Handle Adding Skill to "Want to Learn"
  const handleAddLearnSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    if (!customLearnSkills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setCustomLearnSkills([...customLearnSkills, trimmed]);
    }
    setNewLearnInput('');
  };

  const handleRemoveLearnSkill = (skillToRemove: string) => {
    setCustomLearnSkills(customLearnSkills.filter((s) => s !== skillToRemove));
  };

  // Handle Adding Skill to "Can Teach"
  const handleAddTeachSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    if (!customTeachSkills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setCustomTeachSkills([...customTeachSkills, trimmed]);
    }
    setNewTeachInput('');
  };

  const handleRemoveTeachSkill = (skillToRemove: string) => {
    setCustomTeachSkills(customTeachSkills.filter((s) => s !== skillToRemove));
  };

  // Compute Dynamic Matches using current interactive search skills
  const rankedPeers = useMemo(() => {
    // Construct effective user profile with interactive skill state
    const effectiveUser: User = {
      ...currentUser,
      learnSkills: customLearnSkills || [],
      teachSkills: customTeachSkills || [],
    };

    return (users || [])
      .filter((u) => u && u.id !== currentUser.id && u.status === 'active')
      .map((peer) => {
        // Calculate detailed breakdown
        const match = calculateSkillMatch(effectiveUser, peer);

        const effLearn = effectiveUser.learnSkills || [];
        const effTeach = effectiveUser.teachSkills || [];
        const peerTeach = peer.teachSkills || [];
        const peerLearn = peer.learnSkills || [];

        // Calculate fine-grained sub-percentages
        const learnSkillMatches = effLearn.filter((ls) =>
          peerTeach.some((pts) => pts.toLowerCase().includes(ls.toLowerCase()) || ls.toLowerCase().includes(pts.toLowerCase()))
        ).length;
        const teachSkillMatches = effTeach.filter((ts) =>
          peerLearn.some((pls) => pls.toLowerCase().includes(ts.toLowerCase()) || ts.toLowerCase().includes(pls.toLowerCase()))
        ).length;

        const skillCompatibilityPct = Math.min(
          100,
          Math.round((learnSkillMatches / Math.max(1, effLearn.length)) * 100)
        );
        const learningCompatibilityPct = Math.min(
          100,
          Math.round((teachSkillMatches / Math.max(1, effTeach.length)) * 100)
        );
        const availabilityPct = 90 + Math.min(10, (peer.reviewCount || 0) * 2);

        // Overall match percentage
        let overallMatchScore = match.score;
        if (match.isMutual) {
          overallMatchScore = 98;
        }

        return {
          user: peer,
          match: {
            ...match,
            score: overallMatchScore,
          },
          breakdown: {
            skillComp: match.isMutual ? 100 : skillCompatibilityPct > 0 ? skillCompatibilityPct : 40,
            learningComp: match.isMutual ? 100 : learningCompatibilityPct > 0 ? learningCompatibilityPct : 40,
            availability: availabilityPct,
            overall: overallMatchScore,
          },
        };
      })
      .sort((a, b) => {
        if (a.match.isMutual && !b.match.isMutual) return -1;
        if (!a.match.isMutual && b.match.isMutual) return 1;
        return b.match.score - a.match.score;
      });
  }, [currentUser, users, customLearnSkills, customTeachSkills]);

  // Filter peers by search mode, query, university, campus, tags, etc.
  const filteredPeers = useMemo(() => {
    return (rankedPeers || []).filter(({ user, match }) => {
      // 1. Search Mode logic
      if (searchMode === 'PEERS') {
        // Prioritize people with mutual or learning exchange compatibility
        if (match.score < 50 && !match.isMutual) return false;
      } else if (searchMode === 'TUTORS') {
        // Tutors who teach the specified tutorTargetSkill
        const teachesTarget = (user.teachSkills || []).some(
          (s) =>
            s.toLowerCase().includes(tutorTargetSkill.toLowerCase()) ||
            tutorTargetSkill.toLowerCase().includes(s.toLowerCase())
        );
        if (!teachesTarget) return false;
      }

      // 2. Global search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = (user.name || '').toLowerCase().includes(q) || (user.username || '').toLowerCase().includes(q);
        const matchesCollege = (user.college || '').toLowerCase().includes(q);
        const matchesCourse = (user.course || '').toLowerCase().includes(q);
        const matchesTeach = (user.teachSkills || []).some((s) => s.toLowerCase().includes(q));
        const matchesLearn = (user.learnSkills || []).some((s) => s.toLowerCase().includes(q));
        const matchesTags = (user.profileTags || []).some((t) => t.toLowerCase().includes(q));
        if (!matchesName && !matchesCollege && !matchesCourse && !matchesTeach && !matchesLearn && !matchesTags) {
          return false;
        }
      }

      // 3. University filter
      if (selectedUniversity !== 'ALL') {
        if (!(user.college || '').toLowerCase().includes(selectedUniversity.toLowerCase())) {
          return false;
        }
      }

      // 4. Campus filter
      if (selectedCampus !== 'ALL') {
        if (!(user.college || '').toLowerCase().includes(selectedCampus.toLowerCase())) {
          return false;
        }
      }

      // 5. Profile Tag filter
      if (selectedTag !== 'ALL') {
        const hasTag =
          (user.profileTags || []).some((t) => t.toLowerCase() === selectedTag.toLowerCase()) ||
          (user.teachSkills || []).some((s) => s.toLowerCase().includes(selectedTag.toLowerCase())) ||
          (user.learnSkills || []).some((s) => s.toLowerCase().includes(selectedTag.toLowerCase()));
        if (!hasTag) return false;
      }

      // 6. Experience level filter
      if (selectedExperience !== 'ALL') {
        const expMatch =
          (user.profileTags || []).includes(selectedExperience) ||
          (user.year || '').includes(selectedExperience);
        if (!expMatch) return false;
      }

      // 7. Rating filter
      if (minRating > 0 && (user.rating || 0) < minRating) {
        return false;
      }

      return true;
    });
  }, [
    rankedPeers,
    searchMode,
    tutorTargetSkill,
    searchQuery,
    selectedUniversity,
    selectedCampus,
    selectedTag,
    selectedExperience,
    minRating,
  ]);

  const mutualMatches = rankedPeers.filter((p) => p.match.isMutual);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl">
        <div className="max-w-3xl relative z-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
            Interactive Compatibility Engine
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
            Find Your Learning Peers
          </h1>
          <p className="text-indigo-100 text-sm sm:text-base leading-relaxed">
            Connect with people who can teach what you want to learn and learn what you can teach.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-semibold">
            <div className="flex items-center gap-2 bg-white/10 px-3.5 py-1.5 rounded-xl backdrop-blur-md border border-white/10">
              <ArrowRightLeft className="w-4 h-4 text-emerald-400" />
              <span>
                <strong className="text-emerald-400">{mutualMatches.length}</strong> Mutual Skill Matches (0 Credits Free)
              </span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 px-3.5 py-1.5 rounded-xl backdrop-blur-md border border-white/10">
              <GraduationCap className="w-4 h-4 text-indigo-300" />
              <span>{users.length} Verified Campus Peers Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Incoming Connection Requests Banner */}
      {(() => {
        const pendingIncoming = (requests || []).filter(
          (r) => r.receiverId === currentUser.id && r.status === 'PENDING'
        );
        if (pendingIncoming.length === 0) return null;

        return (
          <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-emerald-50 rounded-3xl p-5 border border-blue-200/90 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-blue-900 font-bold text-sm">
                <Sparkles className="w-4 h-4 text-blue-600 animate-pulse" />
                <span>Pending Connection Requests ({pendingIncoming.length})</span>
              </div>
              <span className="text-[11px] text-blue-600 font-semibold bg-blue-100/80 px-2 py-0.5 rounded-full">
                Action Required
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {pendingIncoming.map((req) => (
                <div
                  key={req.id}
                  className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={req.requesterAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'}
                      alt={req.requesterName}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 truncate">{req.requesterName}</h4>
                      <p className="text-[11px] text-slate-500 truncate">{req.requesterCollege || 'Campus Peer'}</p>
                      <p className="text-[10px] text-blue-600 font-medium truncate mt-0.5">"{req.message || 'Wants to connect'}"</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => acceptPeerRequest(req.id)}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => declinePeerRequest(req.id)}
                      className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-semibold transition cursor-pointer"
                    >
                      Decline
                    </button>
                    <button
                      onClick={() =>
                        openReportModal({
                          targetType: 'REQUEST',
                          requestId: req.id,
                          requestSenderId: req.requesterId,
                          requestSenderName: req.requesterName,
                          reportedUserId: req.requesterId,
                          reportedUserName: req.requesterName,
                          messageSnippet: req.message,
                          targetTitle: `Connection Request from ${req.requesterName}`,
                        })
                      }
                      className="p-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                      title="Report Inappropriate Request"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* ========================================================================= */}
      {/* 2. INTERACTIVE MUTUAL MATCH SKILL CUSTOMIZER BOX */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-indigo-600" />
              Interactive Skill Exchange Matchmaker
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Customize the skills you want to learn or teach at any time to instantly discover matching peers.
            </p>
          </div>
          <button
            onClick={() => {
              showToast({
                type: 'success',
                title: 'Matches Recalculated! ⚡',
                message: `Compatibility scores updated for ${rankedPeers.length} active peers.`,
              });
            }}
            className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Find Matches</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Section 1: Skills I Want to Learn */}
          <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-purple-900 uppercase tracking-wide flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-purple-600" />
                Skills I Want to Learn
              </span>
              <span className="text-[11px] font-bold text-purple-700">
                {customLearnSkills.length} selected
              </span>
            </div>

            {/* Chips */}
            <div className="flex flex-wrap gap-1.5 min-h-8">
              {customLearnSkills.map((sk) => (
                <span
                  key={sk}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-600 text-white text-xs font-bold shadow-xs animate-in fade-in"
                >
                  <span>{sk}</span>
                  <button
                    onClick={() => handleRemoveLearnSkill(sk)}
                    className="hover:bg-purple-700 rounded-full p-0.5 transition cursor-pointer"
                    title={`Remove ${sk}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            {/* Add Custom Skill Form */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newLearnInput}
                onChange={(e) => setNewLearnInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddLearnSkill(newLearnInput);
                  }
                }}
                placeholder="+ Add or search a learning skill (e.g. Java, System Design)..."
                className="flex-1 px-3 py-1.5 text-xs bg-white border border-purple-200 rounded-xl focus:outline-hidden focus:border-purple-600 font-medium"
              />
              <button
                type="button"
                onClick={() => handleAddLearnSkill(newLearnInput)}
                className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            {/* Quick Skill Recommendation Chips */}
            <div className="flex flex-wrap items-center gap-1 pt-1">
              <span className="text-[10px] text-purple-700 font-bold mr-1">Suggestions:</span>
              {POPULAR_SKILLS.slice(0, 6).map((sk) => (
                <button
                  key={sk}
                  type="button"
                  onClick={() => handleAddLearnSkill(sk)}
                  disabled={customLearnSkills.includes(sk)}
                  className={`text-[10px] px-2 py-0.5 rounded-md font-semibold transition cursor-pointer ${
                    customLearnSkills.includes(sk)
                      ? 'bg-purple-200/60 text-purple-400 cursor-not-allowed'
                      : 'bg-white hover:bg-purple-100 text-purple-800 border border-purple-200'
                  }`}
                >
                  +{sk}
                </button>
              ))}
            </div>
          </div>

          {/* Section 2: Skills I Can Teach */}
          <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-indigo-900 uppercase tracking-wide flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-indigo-600" />
                Skills I Can Teach
              </span>
              <span className="text-[11px] font-bold text-indigo-700">
                {customTeachSkills.length} selected
              </span>
            </div>

            {/* Chips */}
            <div className="flex flex-wrap gap-1.5 min-h-8">
              {customTeachSkills.map((sk) => (
                <span
                  key={sk}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold shadow-xs animate-in fade-in"
                >
                  <span>{sk}</span>
                  <button
                    onClick={() => handleRemoveTeachSkill(sk)}
                    className="hover:bg-indigo-700 rounded-full p-0.5 transition cursor-pointer"
                    title={`Remove ${sk}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            {/* Add Custom Skill Form */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newTeachInput}
                onChange={(e) => setNewTeachInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTeachSkill(newTeachInput);
                  }
                }}
                placeholder="+ Add skill you can teach (e.g. Python, React, SQL)..."
                className="flex-1 px-3 py-1.5 text-xs bg-white border border-indigo-200 rounded-xl focus:outline-hidden focus:border-indigo-600 font-medium"
              />
              <button
                type="button"
                onClick={() => handleAddTeachSkill(newTeachInput)}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            {/* Quick Skill Recommendation Chips */}
            <div className="flex flex-wrap items-center gap-1 pt-1">
              <span className="text-[10px] text-indigo-700 font-bold mr-1">Suggestions:</span>
              {POPULAR_SKILLS.slice(6, 12).map((sk) => (
                <button
                  key={sk}
                  type="button"
                  onClick={() => handleAddTeachSkill(sk)}
                  disabled={customTeachSkills.includes(sk)}
                  className={`text-[10px] px-2 py-0.5 rounded-md font-semibold transition cursor-pointer ${
                    customTeachSkills.includes(sk)
                      ? 'bg-indigo-200/60 text-indigo-400 cursor-not-allowed'
                      : 'bg-white hover:bg-indigo-100 text-indigo-800 border border-indigo-200'
                  }`}
                >
                  +{sk}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. SEARCH MODES TABS & ADVANCED FILTERS TOOLBAR */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Main 3 Modes: ALL, PEERS, TUTORS */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl self-start md:self-auto">
            <button
              onClick={() => setSearchMode('ALL')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                searchMode === 'ALL'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Peers ({rankedPeers.length})
            </button>
            <button
              onClick={() => setSearchMode('PEERS')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer ${
                searchMode === 'PEERS'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-indigo-700 hover:bg-indigo-50'
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Skill Exchanges (Peers)</span>
            </button>
            <button
              onClick={() => setSearchMode('TUTORS')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer ${
                searchMode === 'TUTORS'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-purple-700 hover:bg-purple-50'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>Tutors (1-on-1 Classes)</span>
            </button>
          </div>

          {/* Quick Search & Filter Toggle */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, college, skill..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-hidden"
              />
            </div>
            <button
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                showAdvancedFilters
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
              {(selectedUniversity !== 'ALL' || selectedTag !== 'ALL' || minRating > 0) && (
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
              )}
            </button>
          </div>
        </div>

        {/* Tutor Specific Learning Goal Selection */}
        {searchMode === 'TUTORS' && (
          <div className="p-3 bg-purple-50 rounded-2xl border border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-purple-900">
                I want to learn from a tutor:
              </span>
              <select
                value={tutorTargetSkill}
                onChange={(e) => setTutorTargetSkill(e.target.value)}
                className="px-3 py-1.5 text-xs font-bold bg-white border border-purple-300 rounded-xl text-purple-900 focus:outline-hidden"
              >
                {POPULAR_SKILLS.map((sk) => (
                  <option key={sk} value={sk}>
                    {sk}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-[11px] text-purple-700 font-medium">
              Showing verified student tutors who teach <strong>{tutorTargetSkill}</strong> (5 Credits per 1-on-1 class)
            </p>
          </div>
        )}

        {/* Collapsible Advanced Filters Tray */}
        {showAdvancedFilters && (
          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs animate-in fade-in">
            {/* Searchable University */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">University / Institution</label>
              <select
                value={selectedUniversity}
                onChange={(e) => {
                  setSelectedUniversity(e.target.value);
                  setSelectedCampus('ALL');
                }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-hidden"
              >
                <option value="ALL">All Universities (Any)</option>
                {COMPREHENSIVE_UNIVERSITIES.map((u) => (
                  <option key={u.id} value={u.name}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Dynamic Campus Dropdown */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Campus Location</label>
              <select
                value={selectedCampus}
                onChange={(e) => setSelectedCampus(e.target.value)}
                disabled={selectedUniversity === 'ALL'}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 disabled:opacity-50 focus:outline-hidden"
              >
                <option value="ALL">All Campuses</option>
                {campusOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Profile Tags Filter */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Profile Tag</label>
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-hidden"
              >
                {PROFILE_TAG_OPTIONS.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag === 'ALL' ? 'All Profile Tags' : tag}
                  </option>
                ))}
              </select>
            </div>

            {/* Rating Filter */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Minimum Rating</label>
              <select
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-hidden"
              >
                <option value={0}>Any Rating</option>
                <option value={4.0}>⭐ 4.0 & above</option>
                <option value={4.5}>⭐ 4.5 & above</option>
                <option value={4.8}>⭐ 4.8 & above</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 4. PEERS GRID & DETAILED MATCH BREAKDOWN */}
      {/* ========================================================================= */}
      {filteredPeers.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
          <Users className="w-12 h-12 mx-auto text-slate-300" />
          <h3 className="text-base font-extrabold text-slate-800">No matching peers found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try adjusting your search criteria, selected skills, or university filter above.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedUniversity('ALL');
              setSelectedCampus('ALL');
              setSelectedTag('ALL');
              setMinRating(0);
              setSearchMode('ALL');
            }}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPeers.map(({ user, match, breakdown }) => (
            <div
              key={user.id}
              className={`rounded-3xl border transition-all bg-white flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-md ${
                match.isMutual
                  ? 'border-emerald-300 ring-2 ring-emerald-100'
                  : match.score >= 80
                  ? 'border-indigo-200'
                  : 'border-slate-200'
              }`}
            >
              {/* Mutual Match Header Tag */}
              {match.isMutual && (
                <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-4 py-2 text-xs font-extrabold flex items-center justify-between shadow-xs">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-200 animate-pulse" />
                    100% Mutual Skill Match!
                  </span>
                  <span className="bg-white/20 px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider">
                    Free 0 Cr Exchange
                  </span>
                </div>
              )}

              <div className="p-5 flex-1 flex flex-col space-y-4">
                {/* User Info Header */}
                <div className="flex items-start gap-3.5">
                  <div className="relative">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-13 h-13 rounded-2xl object-cover border-2 border-slate-100 shadow-2xs"
                    />
                    {user.verified && (
                      <CheckCircle className="w-4 h-4 text-indigo-600 bg-white rounded-full absolute -bottom-1 -right-1" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="text-sm font-extrabold text-slate-900 truncate">
                        {user.name}
                      </h3>
                      <div className="flex items-center gap-1 bg-amber-50 text-amber-900 px-2 py-0.5 rounded-md text-xs font-bold shrink-0">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{user.rating}</span>
                        <span className="text-[10px] text-slate-400 font-normal">({user.reviewCount})</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 truncate">@{user.username} • {user.year}</p>

                    <div className="flex items-center gap-1 text-xs text-slate-600 mt-0.5 truncate">
                      <GraduationCap className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span className="truncate">{user.college}</span>
                    </div>
                  </div>
                </div>

                {/* Profile Role Tags */}
                {user.profileTags && user.profileTags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {user.profileTags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Match Score & Real Compatibility Breakdown */}
                <div
                  className={`p-3 rounded-2xl text-xs space-y-2 ${
                    match.isMutual
                      ? 'bg-emerald-50/80 border border-emerald-200/80 text-emerald-950'
                      : 'bg-indigo-50/80 border border-indigo-200/80 text-indigo-950'
                  }`}
                >
                  <div className="flex items-center justify-between font-extrabold">
                    <span className="flex items-center gap-1">
                      <ArrowRightLeft className="w-3.5 h-3.5 text-indigo-600" />
                      Overall Compatibility
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-lg text-xs font-black ${
                        match.isMutual ? 'bg-emerald-600 text-white' : 'bg-indigo-600 text-white'
                      }`}
                    >
                      {breakdown.overall}% Match
                    </span>
                  </div>

                  {/* 3-Factor Breakdown Progress Bars */}
                  <div className="space-y-1.5 text-[11px] pt-1">
                    <div>
                      <div className="flex justify-between text-slate-600 mb-0.5">
                        <span>Skill Compatibility</span>
                        <span className="font-bold">{breakdown.skillComp}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${breakdown.skillComp}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-600 mb-0.5">
                        <span>Learning Compatibility</span>
                        <span className="font-bold">{breakdown.learningComp}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-purple-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${breakdown.learningComp}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] leading-tight italic pt-1 border-t border-slate-200/60 text-slate-600">
                    "{match.explanation}"
                  </p>
                </div>

                {/* Skills Grid */}
                <div className="space-y-2 pt-1 flex-1">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                      Can Teach:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {user.teachSkills.map((s) => {
                        const isMatch = customLearnSkills.some(
                          (cls) => cls.toLowerCase() === s.toLowerCase()
                        );
                        return (
                          <span
                            key={s}
                            className={`text-xs px-2 py-0.5 rounded-md font-medium ${
                              isMatch
                                ? 'bg-emerald-100 text-emerald-800 font-bold border border-emerald-300'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {s} {isMatch && '★'}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                      Wants to Learn:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {user.learnSkills.map((s) => {
                        const isMatch = customTeachSkills.some(
                          (cts) => cts.toLowerCase() === s.toLowerCase()
                        );
                        return (
                          <span
                            key={s}
                            className={`text-xs px-2 py-0.5 rounded-md font-medium ${
                              isMatch
                                ? 'bg-indigo-100 text-indigo-800 font-bold border border-indigo-300'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {s} {isMatch && '★'}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center gap-2">
                {match.isMutual ? (
                  <button
                    onClick={() => setMutualExchangeModalUser(user)}
                    className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    <span>Start Free Exchange (0 Cr)</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setBookClassModalUser(user)}
                    className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Book Class (5 Cr)</span>
                  </button>
                )}

                <button
                  onClick={() => onOpenMessage(user)}
                  className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer"
                  title="Direct Message"
                >
                  Message
                </button>

                <button
                  onClick={() => onOpenPortfolio(user.username)}
                  className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer"
                  title="View Profile"
                >
                  Profile
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
