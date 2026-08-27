import React, { useState, useMemo } from 'react';
import {
  Lock,
  Mail,
  User as UserIcon,
  GraduationCap,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Building,
  BookOpen,
  Gift,
  AlertCircle,
  KeyRound,
  ShieldCheck,
  Search,
  Check,
  Eye,
  EyeOff,
  Coins,
  Share2,
  Users,
  Video,
  Award,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { COMPREHENSIVE_UNIVERSITIES, getCampusesForUniversity } from '../../data/colleges';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const isValidEmailFormat = (email: string): boolean => EMAIL_REGEX.test(email.trim());

const COMMON_TEACH_SKILLS = [
  'Python', 'Java', 'React', 'TypeScript', 'SQL', 'FastAPI', 'DSA & Algorithms', 'Machine Learning',
  'C++', 'UI/UX Design', 'Figma', 'Node.js', 'Next.js', 'Docker', 'Spring Boot', 'Web Development'
];

const COMMON_LEARN_SKILLS = [
  'Java OOP', 'System Design', 'React Hooks', 'Full Stack Architecture', 'Python AI',
  'PostgreSQL', 'Next.js 15', 'Machine Learning', 'Kubernetes', 'Competitive Programming'
];

export const AuthPage: React.FC = () => {
  const { loginUser, adminLogin, registerUser, showToast, setCurrentTab } = useApp();

  const [authMode, setAuthMode] = useState<'USER_LOGIN' | 'SIGNUP' | 'ADMIN_LOGIN'>('USER_LOGIN');
  const [signupStep, setSignupStep] = useState<1 | 2 | 3 | 4>(1);

  // Password visibility toggles
  const [showUserPassword, setShowUserPassword] = useState(false);
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  // User Login State
  const [userIdentifier, setUserIdentifier] = useState('');
  const [userPassword, setUserPassword] = useState('');
  const [userLoginError, setUserLoginError] = useState('');

  // Admin Login State
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminLoginError, setAdminLoginError] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sign Up State - Step 1: Account Info
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [signupError, setSignupError] = useState('');

  // Sign Up State - Step 2: College & Campus
  const [universitySearch, setUniversitySearch] = useState('');
  const [selectedUniversity, setSelectedUniversity] = useState<string>(COMPREHENSIVE_UNIVERSITIES[0].name);
  const [selectedCampus, setSelectedCampus] = useState<string>(
    COMPREHENSIVE_UNIVERSITIES[0].campuses[0] || 'Main Campus'
  );
  const [courseProgram, setCourseProgram] = useState('B.Tech Computer Science');
  const [academicYear, setAcademicYear] = useState('3rd Year');

  // Sign Up State - Step 3: Profile Tags & Skills
  const [profileRoleTag, setProfileRoleTag] = useState<'Learner' | 'Tutor' | 'Experienced Coder'>('Learner');
  const [teachSkills, setTeachSkills] = useState<string[]>(['Python', 'SQL']);
  const [customTeach, setCustomTeach] = useState('');
  const [learnSkills, setLearnSkills] = useState<string[]>(['Java', 'React']);
  const [customLearn, setCustomLearn] = useState('');
  const [learningMode, setLearningMode] = useState<'Online' | 'In-Person' | 'Hybrid'>('Online');
  const [bio, setBio] = useState('');

  // Sign Up State - Step 4: Referral
  const [referralCodeInput, setReferralCodeInput] = useState('');

  const availableCampuses = useMemo(() => {
    return getCampusesForUniversity(selectedUniversity);
  }, [selectedUniversity]);

  const filteredUniversities = useMemo(() => {
    if (!universitySearch.trim()) return COMPREHENSIVE_UNIVERSITIES.slice(0, 15);
    const q = universitySearch.toLowerCase().trim();
    return COMPREHENSIVE_UNIVERSITIES.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.shortCode.toLowerCase().includes(q) ||
        u.location.toLowerCase().includes(q)
    ).slice(0, 15);
  }, [universitySearch]);

  // Handle Normal User Login
  const handleUserLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserLoginError('');

    const cleanId = userIdentifier.trim();
    if (!cleanId || !userPassword) {
      setUserLoginError('Please enter your email/username and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await loginUser(cleanId, userPassword);
      if (res.success && res.user) {
        showToast({
          type: 'success',
          title: `Welcome back, ${res.user.name}!`,
          message: `Your balance is ${res.user.credits} Credits.`,
        });
        setCurrentTab('dashboard');
      } else {
        setUserLoginError(res.error || 'Invalid credentials. Please check your details and try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Admin Login
  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoginError('');

    const cleanEmail = adminEmail.trim().toLowerCase();
    if (!cleanEmail || !adminPassword) {
      setAdminLoginError('Please provide your administrator email and master key.');
      return;
    }

    if (!isValidEmailFormat(cleanEmail)) {
      setAdminLoginError('Please enter a valid administrator email address.');
      return;
    }

    if (cleanEmail !== 'adminrohan@gmail.com' && cleanEmail !== 'adminhanitha@gmail.com') {
      setAdminLoginError('Unauthorized email. Only platform administrators can log into this portal.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await adminLogin(cleanEmail, adminPassword);
      if (res.success && res.user) {
        showToast({
          type: 'success',
          title: 'Administrator Session Initialized',
          message: `Authenticated as ${res.user.name}.`,
        });
        setCurrentTab('admin');
      } else {
        setAdminLoginError(res.error || 'Invalid administrator credentials.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Registration Step Navigation
  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError('');

    if (!fullName.trim() || !username.trim() || !signupEmail.trim() || !signupPassword) {
      setSignupError('Please fill in all account fields.');
      return;
    }

    if (!isValidEmailFormat(signupEmail)) {
      setSignupError('Please enter a valid academic or personal email address.');
      return;
    }

    if (signupConfirmPassword && signupPassword !== signupConfirmPassword) {
      setSignupError('Passwords do not match. Please verify your password.');
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+=-])[A-Za-z\d@$!%*?&#^()_+=-]{8,}$/;
    if (!passwordRegex.test(signupPassword)) {
      setSignupError('Password must contain at least 8 characters, including 1 uppercase, 1 lowercase, 1 number, and 1 special symbol.');
      return;
    }

    setSignupStep(2);
  };

  const handleStep2Next = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUniversity || !selectedCampus) {
      setSignupError('Please choose your university and campus.');
      return;
    }
    setSignupError('');
    setSignupStep(3);
  };

  const handleStep3Next = (e: React.FormEvent) => {
    e.preventDefault();
    if (teachSkills.length === 0 && learnSkills.length === 0) {
      setSignupError('Please select at least one skill you can teach or want to learn.');
      return;
    }
    setSignupError('');
    setSignupStep(4);
  };

  const handleCompleteRegistration = async () => {
    setIsSubmitting(true);
    setSignupError('');

    try {
      const payload = {
        name: fullName.trim(),
        username: username.trim().toLowerCase(),
        email: signupEmail.trim().toLowerCase(),
        password: signupPassword,
        confirmPassword: signupConfirmPassword,
        college: `${selectedUniversity} (${selectedCampus})`,
        course: courseProgram,
        year: academicYear,
        profileTags: [profileRoleTag],
        teachSkills,
        learnSkills,
        learningMode,
        bio: bio.trim() || `Student at ${selectedUniversity} eager to exchange skills on SkillSwap.`,
        referralCode: referralCodeInput.trim() || undefined,
      };

      const res = await registerUser(payload, referralCodeInput.trim() || undefined);
      if (res.success && res.user) {
        showToast({
          type: 'reward',
          title: 'Welcome to SkillSwap! 🚀 (+50 Starting Credits)',
          message: 'Your student account is live with 50 credits deposited in your wallet.',
        });
        setCurrentTab('dashboard');
      } else {
        setSignupError(res.error || 'Failed to complete registration. Please check your information.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSkill = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
    if (list.includes(item)) {
      setList(list.filter((s) => s !== item));
    } else {
      setList([...list, item]);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F9FF] flex flex-col justify-between font-sans text-[#172033]">
      {/* Top Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-blue-100/80 px-6 py-4 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 ring-2 ring-blue-500/20">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-black tracking-tight text-slate-900">
                  Skill<span className="text-blue-600">Swap</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  Campus v4.0
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">Inter-Collegiate Peer Skill Exchange & Live Classrooms</p>
            </div>
          </div>

          {/* Mode Switcher Nav */}
          <div className="flex items-center gap-2 bg-slate-100/80 p-1.5 rounded-xl border border-slate-200">
            <button
              onClick={() => {
                setAuthMode('USER_LOGIN');
                setUserLoginError('');
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                authMode === 'USER_LOGIN'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Student Login
            </button>
            <button
              onClick={() => {
                setAuthMode('SIGNUP');
                setSignupStep(1);
                setSignupError('');
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                authMode === 'SIGNUP'
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign Up (+50 Credits)
            </button>
            <button
              onClick={() => {
                setAuthMode('ADMIN_LOGIN');
                setAdminLoginError('');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                authMode === 'ADMIN_LOGIN'
                  ? 'bg-slate-900 text-amber-400 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
              <span>Admin Portal</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Hero & Feature Highlights (Hidden on mobile) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col gap-6 pr-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100/80 text-blue-700 text-xs font-semibold mb-4 border border-blue-200">
                <Coins className="w-3.5 h-3.5 text-amber-500" />
                <span>Zero-Fee Student Skill Economy</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Exchange knowledge with verified peers across top colleges.
              </h1>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Connect with passionate student coders, designers, and domain instructors. Teach what you know, learn what you need, and earn verified peer credentials.
              </p>
            </div>

            <div className="space-y-3.5">
              <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs">
                <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Share2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">100% Mutual Skill Swap (0 Credits Free)</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">When both students teach each other complementary skills, the exchange is completely free.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Video className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Virtual Classrooms & Live Whiteboard</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">HD video calls, multi-user whiteboard canvas, live chat, and collaborative code editor.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs">
                <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Recorded Courses & Creator Royalties</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Upload masterclasses and receive instant credit transfers every time a student unlocks your content.</p>
                </div>
              </div>
            </div>

            {/* Live Campus Badges */}
            <div className="pt-2 flex items-center gap-2 text-xs text-slate-500 font-medium">
              <Users className="w-4 h-4 text-blue-600" />
              <span>Over 40+ Universities • VIT • IIT • BITS • NID • NIT</span>
            </div>
          </div>

          {/* Right Card: Auth Forms */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-xl shadow-blue-500/5 p-6 sm:p-8">
            {/* USER LOGIN FORM */}
            {authMode === 'USER_LOGIN' && (
              <div>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-slate-900">Student Sign In</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Enter your academic email or username to access your workspace.
                  </p>
                </div>

                {userLoginError && (
                  <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{userLoginError}</span>
                  </div>
                )}

                <form onSubmit={handleUserLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Email or Username
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        value={userIdentifier}
                        onChange={(e) => setUserIdentifier(e.target.value)}
                        placeholder="e.g. rohan@vit.edu or rohan"
                        required
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all placeholder:text-slate-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type={showUserPassword ? 'text' : 'password'}
                        value={userPassword}
                        onChange={(e) => setUserPassword(e.target.value)}
                        placeholder="••••••••••••"
                        required
                        className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all placeholder:text-slate-400"
                      />
                      <button
                        type="button"
                        onClick={() => setShowUserPassword(!showUserPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showUserPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold rounded-xl shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span className="animate-pulse">Authenticating Session...</span>
                    ) : (
                      <>
                        <span>Sign In to Student Portal</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                  <span className="text-slate-500">Don't have an account yet?</span>
                  <button
                    onClick={() => {
                      setAuthMode('SIGNUP');
                      setSignupStep(1);
                    }}
                    className="text-blue-600 font-bold hover:underline cursor-pointer"
                  >
                    Create Account & Get 50 Credits →
                  </button>
                </div>
              </div>
            )}

            {/* ADMIN LOGIN FORM */}
            {authMode === 'ADMIN_LOGIN' && (
              <div>
                <div className="mb-6 flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">Administrator Portal</h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Restricted governance portal for authorized platform administrators.
                    </p>
                  </div>
                </div>

                {adminLoginError && (
                  <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{adminLoginError}</span>
                  </div>
                )}

                <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Administrator Email
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <KeyRound className="w-4 h-4" />
                      </div>
                      <input
                        type="email"
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        placeholder="adminrohan@gmail.com or adminhanitha@gmail.com"
                        required
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all placeholder:text-slate-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Admin Security Password
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type={showAdminPassword ? 'text' : 'password'}
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        placeholder="••••••••••••"
                        required
                        className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all placeholder:text-slate-400"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAdminPassword(!showAdminPassword)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full mt-2 py-3 px-4 bg-slate-900 hover:bg-slate-800 text-amber-400 text-sm font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span className="animate-pulse">Validating Admin Token...</span>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4 text-amber-400" />
                        <span>Authenticate Platform Administrator</span>
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>Student or tutor?</span>
                  <button
                    onClick={() => setAuthMode('USER_LOGIN')}
                    className="text-blue-600 font-bold hover:underline cursor-pointer"
                  >
                    Return to Student Sign In →
                  </button>
                </div>
              </div>
            )}

            {/* STUDENT MULTI-STEP SIGNUP FORM */}
            {authMode === 'SIGNUP' && (
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">Student Onboarding</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Step {signupStep} of 4 • {signupStep === 1 ? 'Account Credentials' : signupStep === 2 ? 'College & Campus' : signupStep === 3 ? 'Skills & Profile' : 'Referral & 50 Credits'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4].map((s) => (
                      <div
                        key={s}
                        className={`w-7 h-1.5 rounded-full transition-all ${
                          signupStep === s
                            ? 'bg-blue-600'
                            : signupStep > s
                            ? 'bg-emerald-500'
                            : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {signupError && (
                  <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{signupError}</span>
                  </div>
                )}

                {/* Step 1: Account Credentials */}
                {signupStep === 1 && (
                  <form onSubmit={handleStep1Next} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Full Name
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <UserIcon className="w-4 h-4" />
                          </div>
                          <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="e.g. Sahith Varma"
                            required
                            className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Username
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <span className="text-xs font-bold">@</span>
                          </div>
                          <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                            placeholder="sahith_dev"
                            required
                            className="w-full pl-8 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Academic or Personal Email
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Mail className="w-4 h-4" />
                        </div>
                        <input
                          type="email"
                          value={signupEmail}
                          onChange={(e) => setSignupEmail(e.target.value)}
                          placeholder="e.g. sahith@iitb.ac.in"
                          required
                          className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Password
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <Lock className="w-4 h-4" />
                          </div>
                          <input
                            type={showSignupPassword ? 'text' : 'password'}
                            value={signupPassword}
                            onChange={(e) => setSignupPassword(e.target.value)}
                            placeholder="Min 8 chars, 1 uppercase, 1 num"
                            required
                            className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                          />
                          <button
                            type="button"
                            onClick={() => setShowSignupPassword(!showSignupPassword)}
                            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                          >
                            {showSignupPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Confirm Password
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                            <CheckCircle2 className="w-4 h-4" />
                          </div>
                          <input
                            type={showSignupPassword ? 'text' : 'password'}
                            value={signupConfirmPassword}
                            onChange={(e) => setSignupConfirmPassword(e.target.value)}
                            placeholder="Re-enter password"
                            required
                            className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full mt-3 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Continue to College Verification</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                )}

                {/* Step 2: College & Program */}
                {signupStep === 2 && (
                  <form onSubmit={handleStep2Next} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Select University / Institute
                      </label>
                      <div className="relative mb-2">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                        <input
                          type="text"
                          value={universitySearch}
                          onChange={(e) => setUniversitySearch(e.target.value)}
                          placeholder="Filter college by name (e.g. VIT, IIT, BITS)..."
                          className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                        />
                      </div>
                      <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-xl p-1 bg-slate-50 space-y-1">
                        {filteredUniversities.map((u) => (
                          <div
                            key={u.id}
                            onClick={() => {
                              setSelectedUniversity(u.name);
                              setSelectedCampus(u.campuses[0] || 'Main Campus');
                            }}
                            className={`p-2 rounded-lg text-xs flex items-center justify-between cursor-pointer transition-all ${
                              selectedUniversity === u.name
                                ? 'bg-blue-600 text-white font-semibold shadow-xs'
                                : 'hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            <span>{u.name}</span>
                            {selectedUniversity === u.name && <Check className="w-3.5 h-3.5" />}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Campus</label>
                        <select
                          value={selectedCampus}
                          onChange={(e) => setSelectedCampus(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                        >
                          {availableCampuses.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Year</label>
                        <select
                          value={academicYear}
                          onChange={(e) => setAcademicYear(e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                        >
                          <option value="1st Year">1st Year</option>
                          <option value="2nd Year">2nd Year</option>
                          <option value="3rd Year">3rd Year</option>
                          <option value="4th Year">4th Year</option>
                          <option value="Postgraduate / Masters">Postgraduate / Masters</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => setSignupStep(1)}
                        className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <span>Continue to Skills</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </form>
                )}

                {/* Step 3: Skills Selection */}
                {signupStep === 3 && (
                  <form onSubmit={handleStep3Next} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Profile Tag
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['Learner', 'Tutor', 'Experienced Coder'] as const).map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => setProfileRoleTag(tag)}
                            className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                              profileRoleTag === tag
                                ? 'bg-blue-50 border-blue-600 text-blue-700 shadow-xs'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Skills I Can Teach
                      </label>
                      <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2 bg-slate-50 border border-slate-200 rounded-xl">
                        {COMMON_TEACH_SKILLS.map((sk) => (
                          <button
                            key={sk}
                            type="button"
                            onClick={() => toggleSkill(teachSkills, setTeachSkills, sk)}
                            className={`px-2.5 py-1 rounded-lg text-xs transition-all cursor-pointer ${
                              teachSkills.includes(sk)
                                ? 'bg-blue-600 text-white font-medium shadow-xs'
                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {sk}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Skills I Want to Learn
                      </label>
                      <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2 bg-slate-50 border border-slate-200 rounded-xl">
                        {COMMON_LEARN_SKILLS.map((sk) => (
                          <button
                            key={sk}
                            type="button"
                            onClick={() => toggleSkill(learnSkills, setLearnSkills, sk)}
                            className={`px-2.5 py-1 rounded-lg text-xs transition-all cursor-pointer ${
                              learnSkills.includes(sk)
                                ? 'bg-indigo-600 text-white font-medium shadow-xs'
                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {sk}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => setSignupStep(2)}
                        className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <span>Final Step (+50 Credits)</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </form>
                )}

                {/* Step 4: Referral & Welcome Bonus */}
                {signupStep === 4 && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-gradient-to-r from-amber-50 via-blue-50 to-indigo-50 border border-amber-200 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-md">
                        <Coins className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">50 Free Welcome Credits Ready!</h4>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Every new verified student account receives 50 credits to book live classes and unlock peer courses immediately.
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Have a Peer Referral Code? (Optional +25 Credits)
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                          <Gift className="w-4 h-4 text-amber-500" />
                        </div>
                        <input
                          type="text"
                          value={referralCodeInput}
                          onChange={(e) => setReferralCodeInput(e.target.value.toUpperCase())}
                          placeholder="e.g. ROHAN25 or HANI25"
                          className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => setSignupStep(3)}
                        className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Back</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCompleteRegistration}
                        disabled={isSubmitting}
                        className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer disabled:opacity-50"
                      >
                        {isSubmitting ? (
                          <span>Setting up Account...</span>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 text-amber-300" />
                            <span>Complete Registration & Enter</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 px-6 py-4 text-center text-xs text-slate-500">
        <p>&copy; 2026 SkillSwap Platform • Inter-Collegiate Student Skill Network • Zero Transaction Surcharges</p>
      </footer>
    </div>
  );
};
