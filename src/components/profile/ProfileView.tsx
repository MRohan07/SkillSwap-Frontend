import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  User as UserIcon,
  Mail,
  GraduationCap,
  BookOpen,
  Calendar,
  Clock,
  Sparkles,
  Award,
  Coins,
  Star,
  CheckCircle2,
  Edit3,
  Save,
  Plus,
  Trash2,
  Share2,
  ShieldCheck,
  Zap,
  Camera,
  Layers,
  ArrowRight,
  Video,
  ArrowRightLeft,
  X,
  Search,
  MessageSquare,
  ShieldAlert,
} from 'lucide-react';
import { User } from '../../types';
import { COMPREHENSIVE_UNIVERSITIES, getCampusesForUniversity } from '../../data/colleges';

interface ProfileViewProps {
  onOpenCreditsWallet: () => void;
  onOpenReferrals: () => void;
}

const COMMON_TEACH_SKILLS = [
  'Python', 'Java', 'React', 'TypeScript', 'SQL', 'FastAPI', 'DSA & Algorithms',
  'Machine Learning', 'C++', 'UI/UX Design', 'Figma', 'Node.js', 'Next.js',
  'Docker', 'Spring Boot', 'Web Development'
];

const COMMON_LEARN_SKILLS = [
  'Java OOP', 'System Design', 'React Hooks', 'Full Stack Architecture', 'Python AI',
  'PostgreSQL', 'Next.js 15', 'Machine Learning', 'Kubernetes', 'Competitive Programming'
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  onOpenCreditsWallet,
  onOpenReferrals,
}) => {
  const {
    currentUser,
    updateUserProfile,
    showToast,
    reviews,
    classes,
    exchanges,
    openReportModal,
    setMyReportsModalOpen,
  } = useApp();

  if (!currentUser) return null;

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Extract initial university and campus from currentUser.college
  const initialUnivName = useMemo(() => {
    if (!currentUser.college) return COMPREHENSIVE_UNIVERSITIES[0].name;
    const match = COMPREHENSIVE_UNIVERSITIES.find((u) => currentUser.college.includes(u.name));
    return match ? match.name : COMPREHENSIVE_UNIVERSITIES[0].name;
  }, [currentUser.college]);

  const initialCampusName = useMemo(() => {
    if (!currentUser.college) return 'Main Campus';
    const parts = currentUser.college.split(' - ');
    return parts.length > 1 ? parts[1] : 'Main Campus';
  }, [currentUser.college]);

  // Form State
  const [name, setName] = useState(currentUser.name || '');
  const [username, setUsername] = useState(currentUser.username || '');
  const [email, setEmail] = useState(currentUser.email || '');
  const [avatar, setAvatar] = useState(currentUser.avatar || '');
  const [selectedUniversity, setSelectedUniversity] = useState<string>(initialUnivName);
  const [selectedCampus, setSelectedCampus] = useState<string>(initialCampusName);
  const [universitySearch, setUniversitySearch] = useState('');
  const [course, setCourse] = useState(currentUser.course || 'B.Tech Computer Science');
  const [year, setYear] = useState(currentUser.year || '3rd Year');
  const [bio, setBio] = useState(currentUser.bio || '');
  const [learningMode, setLearningMode] = useState<'Online' | 'In-Person' | 'Hybrid'>(
    currentUser.learningMode || 'Online'
  );
  const [profileRoleTag, setProfileRoleTag] = useState<'Learner' | 'Tutor' | 'Experienced Coder'>(
    (currentUser.profileTags?.[0] as any) || 'Learner'
  );
  const [teachSkills, setTeachSkills] = useState<string[]>(
    currentUser.teachSkills ? [...currentUser.teachSkills] : ['Python', 'SQL']
  );
  const [learnSkills, setLearnSkills] = useState<string[]>(
    currentUser.learnSkills ? [...currentUser.learnSkills] : ['Java', 'React']
  );
  const [newTeachInput, setNewTeachInput] = useState('');
  const [newLearnInput, setNewLearnInput] = useState('');

  // Dynamic campuses
  const availableCampuses = useMemo(() => {
    return getCampusesForUniversity(selectedUniversity);
  }, [selectedUniversity]);

  // Searchable Universities
  const filteredUniversities = useMemo(() => {
    if (!universitySearch.trim()) return COMPREHENSIVE_UNIVERSITIES;
    const q = universitySearch.toLowerCase().trim();
    return COMPREHENSIVE_UNIVERSITIES.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.shortCode.toLowerCase().includes(q) ||
        u.location.toLowerCase().includes(q)
    );
  }, [universitySearch]);

  // Real user statistics
  const userClassesHosted = useMemo(() => {
    return classes.filter((c) => c.hostId === currentUser.id);
  }, [classes, currentUser.id]);

  const userExchanges = useMemo(() => {
    return exchanges.filter(
      (e) => e.requesterId === currentUser.id || e.receiverId === currentUser.id
    );
  }, [exchanges, currentUser.id]);

  const userReviews = useMemo(() => {
    return reviews.filter((r) => r.targetUserId === currentUser.id);
  }, [reviews, currentUser.id]);

  // Save profile changes
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast({
        type: 'error',
        title: 'Validation Error',
        message: 'Full name is required.',
      });
      return;
    }

    setIsSaving(true);
    try {
      const fullCollegeString = `${selectedUniversity}${selectedCampus ? ` - ${selectedCampus}` : ''}`;
      const existingTags = (currentUser.profileTags || []).filter(
        (t) => t !== 'Learner' && t !== 'Tutor' && t !== 'Experienced Coder'
      );
      const updatedTags = [profileRoleTag, ...existingTags];

      updateUserProfile(currentUser.id, {
        name: name.trim(),
        username: username.trim(),
        avatar: avatar.trim() || currentUser.avatar,
        college: fullCollegeString,
        course: course.trim(),
        year,
        bio: bio.trim(),
        learningMode,
        profileTags: updatedTags,
        teachSkills,
        learnSkills,
      });

      showToast({
        type: 'success',
        title: 'Profile Updated! ✨',
        message: 'Your educational profile and exchange preferences have been saved.',
      });
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddTeach = (skill: string) => {
    const s = skill.trim();
    if (s && !teachSkills.includes(s)) {
      setTeachSkills([...teachSkills, s]);
    }
    setNewTeachInput('');
  };

  const handleRemoveTeach = (skill: string) => {
    setTeachSkills(teachSkills.filter((item) => item !== skill));
  };

  const handleAddLearn = (skill: string) => {
    const s = skill.trim();
    if (s && !learnSkills.includes(s)) {
      setLearnSkills([...learnSkills, s]);
    }
    setNewLearnInput('');
  };

  const handleRemoveLearn = (skill: string) => {
    setLearnSkills(learnSkills.filter((item) => item !== skill));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner Card with Profile Summary */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="h-36 sm:h-44 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 relative" />

        <div className="px-6 pb-6 pt-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
            {/* Avatar & Main Info */}
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 min-w-0">
              <div className="relative shrink-0 -mt-14 sm:-mt-16 w-24 h-24 sm:w-28 sm:h-28">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-full h-full rounded-3xl object-cover border-4 border-white shadow-md bg-white"
                />
                {currentUser.verified && (
                  <CheckCircle2 className="w-6 h-6 text-indigo-600 bg-white rounded-full absolute -bottom-1 -right-1 shadow-xs" />
                )}
              </div>

              <div className="min-w-0 pt-1 sm:pt-0 sm:pb-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-tight">
                    {currentUser.name}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                    {currentUser.profileTags?.[0] || 'Learner'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium">@{currentUser.username}</p>
                <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold">
                  <GraduationCap className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span className="truncate">{currentUser.college}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0 pt-1 sm:pt-0">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  isEditing
                    ? 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
              </button>

              <button
                onClick={onOpenCreditsWallet}
                className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-extrabold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Coins className="w-3.5 h-3.5 text-amber-600" />
                <span>{currentUser.credits} Credits</span>
              </button>

              <button
                onClick={() => setMyReportsModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                title="View My Submitted Reports"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden sm:inline">My Reports</span>
              </button>

              <button
                onClick={() =>
                  openReportModal({
                    targetType: 'GENERAL',
                    targetTitle: 'General Platform / User Issue',
                  })
                }
                className="p-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 transition-colors cursor-pointer"
                title="Report an Issue / Help & Support"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Rating & Reviews
              </span>
              <div className="flex items-center gap-1.5 mt-1">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-black text-slate-900 text-sm">{currentUser.rating}</span>
                <span className="text-xs text-slate-400">({currentUser.reviewCount || 0})</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Free Exchanges
              </span>
              <div className="flex items-center gap-1.5 mt-1 font-black text-slate-900 text-sm">
                <ArrowRightLeft className="w-4 h-4 text-emerald-600" />
                <span>{userExchanges.length} Completed</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Classes Hosted
              </span>
              <div className="flex items-center gap-1.5 mt-1 font-black text-slate-900 text-sm">
                <Video className="w-4 h-4 text-indigo-600" />
                <span>{userClassesHosted.length} Classes</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Learning Mode
              </span>
              <span className="font-bold text-slate-800 text-xs block mt-1">
                {currentUser.learningMode || 'Online & Interactive'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Edit Form */}
      {isEditing ? (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-3xl p-6 border border-indigo-200 shadow-sm space-y-6 animate-in fade-in"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-indigo-600" />
              Edit Student Profile Details
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            {/* Full Name */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-hidden"
              />
            </div>

            {/* Username */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Username *</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-hidden"
              />
            </div>

            {/* University Selection with Search */}
            <div className="md:col-span-2 space-y-2">
              <label className="block font-bold text-slate-700">University / Institution *</label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={universitySearch}
                  onChange={(e) => setUniversitySearch(e.target.value)}
                  placeholder="Type to filter university..."
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-hidden"
                />
              </div>

              <select
                value={selectedUniversity}
                onChange={(e) => {
                  setSelectedUniversity(e.target.value);
                  const camps = getCampusesForUniversity(e.target.value);
                  setSelectedCampus(camps[0] || 'Main Campus');
                }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:outline-hidden"
              >
                {filteredUniversities.map((u) => (
                  <option key={u.id} value={u.name}>
                    {u.name} ({u.location})
                  </option>
                ))}
              </select>
            </div>

            {/* Campus Selection */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Campus Location *</label>
              <select
                value={selectedCampus}
                onChange={(e) => setSelectedCampus(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:outline-hidden"
              >
                {availableCampuses.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Degree Program */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Degree / Program</label>
              <input
                type="text"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                placeholder="e.g. B.Tech Computer Science"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-hidden"
              />
            </div>

            {/* Academic Year */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Academic Year</label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:outline-hidden"
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Postgraduate / Masters">Postgraduate / Masters</option>
              </select>
            </div>

            {/* Learning Mode */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Learning Mode</label>
              <select
                value={learningMode}
                onChange={(e) => setLearningMode(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:outline-hidden"
              >
                <option value="Online">Online Sessions</option>
                <option value="In-Person">In-Person on Campus</option>
                <option value="Hybrid">Hybrid (Both)</option>
              </select>
            </div>

            {/* Profile Role Tag */}
            <div className="md:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Primary Role Tag</label>
              <div className="grid grid-cols-3 gap-2">
                {(['Learner', 'Tutor', 'Experienced Coder'] as const).map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setProfileRoleTag(tag)}
                    className={`p-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      profileRoleTag === tag
                        ? 'bg-indigo-50 border-indigo-600 text-indigo-900 shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Bio */}
            <div className="md:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">About / Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share what you are currently studying, what you teach, and how you like to collaborate..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Skills Editing Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs">
            {/* Teach Skills */}
            <div className="p-4 bg-indigo-50/60 rounded-2xl border border-indigo-100 space-y-3">
              <span className="font-extrabold text-indigo-900 block">Skills You Can Teach</span>
              <div className="flex flex-wrap gap-1.5 min-h-8">
                {teachSkills.map((sk) => (
                  <span
                    key={sk}
                    className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-bold flex items-center gap-1"
                  >
                    <span>{sk}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTeach(sk)}
                      className="hover:bg-indigo-700 rounded-full p-0.5 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newTeachInput}
                  onChange={(e) => setNewTeachInput(e.target.value)}
                  placeholder="Add skill to teach..."
                  className="flex-1 px-3 py-1.5 bg-white border border-indigo-200 rounded-xl"
                />
                <button
                  type="button"
                  onClick={() => handleAddTeach(newTeachInput)}
                  className="px-3 py-1.5 bg-indigo-600 text-white font-bold rounded-xl cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Learn Skills */}
            <div className="p-4 bg-purple-50/60 rounded-2xl border border-purple-100 space-y-3">
              <span className="font-extrabold text-purple-900 block">Skills You Want to Learn</span>
              <div className="flex flex-wrap gap-1.5 min-h-8">
                {learnSkills.map((sk) => (
                  <span
                    key={sk}
                    className="px-2.5 py-1 rounded-lg bg-purple-600 text-white font-bold flex items-center gap-1"
                  >
                    <span>{sk}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveLearn(sk)}
                      className="hover:bg-purple-700 rounded-full p-0.5 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={newLearnInput}
                  onChange={(e) => setNewLearnInput(e.target.value)}
                  placeholder="Add skill to learn..."
                  className="flex-1 px-3 py-1.5 bg-white border border-purple-200 rounded-xl"
                />
                <button
                  type="button"
                  onClick={() => handleAddLearn(newLearnInput)}
                  className="px-3 py-1.5 bg-purple-600 text-white font-bold rounded-xl cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        /* Standard Profile Display Cards */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Bio & Skills */}
          <div className="lg:col-span-2 space-y-6">
            {/* Bio Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-3">
              <h2 className="text-sm font-extrabold text-slate-900">About Me</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                {currentUser.bio ||
                  'Computer science student passionate about peer learning, algorithmic problem solving, and building full-stack web applications.'}
              </p>
            </div>

            {/* Skills Showcase */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5">
              <div>
                <span className="text-xs font-extrabold text-indigo-900 uppercase tracking-wide block mb-2">
                  Skills I Can Teach
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {currentUser.teachSkills.map((sk) => (
                    <span
                      key={sk}
                      className="px-3 py-1 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold text-xs"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs font-extrabold text-purple-900 uppercase tracking-wide block mb-2">
                  Skills I Want to Learn
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {currentUser.learnSkills.map((sk) => (
                    <span
                      key={sk}
                      className="px-3 py-1 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 font-bold text-xs"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Real Reviews Received */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                  Peer Learning & Class Reviews ({userReviews.length})
                </h2>
              </div>

              {userReviews.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl">
                  No peer reviews yet. Host a class or complete a 0 Cr exchange to collect verified reviews!
                </div>
              ) : (
                <div className="space-y-3">
                  {userReviews.map((rev) => (
                    <div key={rev.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-slate-800">{rev.authorName}</span>
                          <span className="text-[10px] text-slate-400">{rev.date}</span>
                        </div>
                        <div className="flex items-center gap-0.5 text-xs font-bold text-amber-600">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{rev.rating}.0</span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 italic">"{rev.comment}"</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Campus & Verification Details */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-sm font-extrabold text-slate-900">Academic Verification</h2>
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Institution</span>
                  <p className="font-bold text-slate-800 mt-0.5">{currentUser.college}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Degree / Major</span>
                  <p className="font-bold text-slate-800 mt-0.5">{currentUser.course}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Current Year</span>
                  <p className="font-bold text-slate-800 mt-0.5">{currentUser.year}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Student Email</span>
                  <p className="font-bold text-slate-800 mt-0.5">{currentUser.email}</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-2">
              <span className="text-xs font-black flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                Invite Friends, Earn Credits
              </span>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Share your personal campus referral link to earn <strong>+10 credits</strong> for every friend who joins.
              </p>
              <button
                onClick={onOpenReferrals}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition cursor-pointer shadow-xs"
              >
                View Referral Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
