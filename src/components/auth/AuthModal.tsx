import React, { useState, useMemo } from 'react';
import {
  X,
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
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { COMPREHENSIVE_UNIVERSITIES, getCampusesForUniversity, UniversityInfo } from '../../data/colleges';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const isValidEmailFormat = (email: string): boolean => EMAIL_REGEX.test(email.trim());

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'USER_LOGIN' | 'ADMIN_LOGIN' | 'SIGNUP';
}

const COMMON_TEACH_SKILLS = [
  'Python', 'Java', 'React', 'TypeScript', 'SQL', 'FastAPI', 'DSA & Algorithms', 'Machine Learning',
  'C++', 'UI/UX Design', 'Figma', 'Node.js', 'Next.js', 'Docker', 'Spring Boot', 'Web Development'
];

const COMMON_LEARN_SKILLS = [
  'Java OOP', 'System Design', 'React Hooks', 'Full Stack Architecture', 'Python AI',
  'PostgreSQL', 'Next.js 15', 'Machine Learning', 'Kubernetes', 'Competitive Programming'
];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'USER_LOGIN',
}) => {
  const { loginUser, registerUser, showToast, setCurrentTab } = useApp();

  // Auth Modes: USER_LOGIN, ADMIN_LOGIN, SIGNUP
  const [authMode, setAuthMode] = useState<'USER_LOGIN' | 'ADMIN_LOGIN' | 'SIGNUP'>(
    initialMode === 'SIGNUP' ? 'SIGNUP' : initialMode === 'ADMIN_LOGIN' ? 'ADMIN_LOGIN' : 'USER_LOGIN'
  );
  const [signupStep, setSignupStep] = useState<1 | 2 | 3 | 4>(1);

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

  // Compute dynamic campus list whenever selectedUniversity changes
  const availableCampuses = useMemo(() => {
    return getCampusesForUniversity(selectedUniversity);
  }, [selectedUniversity]);

  // Filtered universities for searchable list
  const filteredUniversities = useMemo(() => {
    if (!universitySearch.trim()) return COMPREHENSIVE_UNIVERSITIES;
    const q = universitySearch.toLowerCase().trim();
    return COMPREHENSIVE_UNIVERSITIES.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.shortCode.toLowerCase().includes(q) ||
        u.location.toLowerCase().includes(q) ||
        u.country.toLowerCase().includes(q)
    );
  }, [universitySearch]);

  if (!isOpen) return null;

  // Handle Normal User Login
  const handleUserLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserLoginError('');

    const cleanId = userIdentifier.trim();
    if (!cleanId || !userPassword) {
      setUserLoginError('Please enter your email/username and password.');
      return;
    }

    if (cleanId.includes('@') && !isValidEmailFormat(cleanId)) {
      setUserLoginError('Invalid email format. Please enter a valid email address (e.g. name@university.edu) or your username.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await loginUser(cleanId, userPassword);
      if (res.success && res.user) {
        showToast({
          type: 'success',
          title: `Welcome back, ${res.user.name}!`,
          message: `Your account balance is ${res.user.credits} Credits.`,
        });
        onClose();
        if (res.user.role === 'admin') {
          setCurrentTab('admin');
        } else {
          setCurrentTab('dashboard');
        }
      } else {
        setUserLoginError(res.error || 'Invalid credentials. Please check your details and try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Separate Admin Login
  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoginError('');

    const cleanAdminEmail = adminEmail.trim();
    if (!cleanAdminEmail || !adminPassword) {
      setAdminLoginError('Please enter your admin credentials.');
      return;
    }

    if (!isValidEmailFormat(cleanAdminEmail)) {
      setAdminLoginError('Invalid email format. Please enter a valid administrator email address (e.g. admin@skillswap.edu).');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await loginUser(cleanAdminEmail, adminPassword);
      if (res.success && res.user) {
        if (res.user.role !== 'admin') {
          // Normal user attempting admin login
          setAdminLoginError('Admin access required. This account does not possess administrator privileges.');
          return;
        }

        showToast({
          type: 'reward',
          title: `Admin Authorization Verified 🛡️`,
          message: `Logged in as Administrator (${res.user.name}). Redirecting to Admin Workspace...`,
        });
        onClose();
        setCurrentTab('admin');
      } else {
        setAdminLoginError(res.error || 'Authentication failed. Please verify your administrator credentials.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Toggle skills in signup
  const toggleTeachSkill = (skill: string) => {
    if (teachSkills.includes(skill)) {
      setTeachSkills(teachSkills.filter((s) => s !== skill));
    } else {
      setTeachSkills([...teachSkills, skill]);
    }
  };

  const addCustomTeachSkill = () => {
    if (customTeach.trim() && !teachSkills.includes(customTeach.trim())) {
      setTeachSkills([...teachSkills, customTeach.trim()]);
      setCustomTeach('');
    }
  };

  const toggleLearnSkill = (skill: string) => {
    if (learnSkills.includes(skill)) {
      setLearnSkills(learnSkills.filter((s) => s !== skill));
    } else {
      setLearnSkills([...learnSkills, skill]);
    }
  };

  const addCustomLearnSkill = () => {
    if (customLearn.trim() && !learnSkills.includes(customLearn.trim())) {
      setLearnSkills([...learnSkills, customLearn.trim()]);
      setCustomLearn('');
    }
  };

  // Handle Multi-Step Student Registration
  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError('');

    const cleanSignupEmail = signupEmail.trim();
    if (!fullName.trim() || !username.trim() || !cleanSignupEmail || !signupPassword) {
      setSignupError('Please complete all required fields.');
      return;
    }

    if (!isValidEmailFormat(cleanSignupEmail)) {
      setSignupError('Invalid email format. Please provide a valid student email address (e.g. name@university.edu).');
      return;
    }

    setIsSubmitting(true);
    try {
      const collegeDisplay = `${selectedUniversity}${selectedCampus ? ` - ${selectedCampus}` : ''}`;
      const res = await registerUser(
        {
          name: fullName.trim(),
          username: username.toLowerCase().replace(/[^a-z0-9_]/g, ''),
          email: cleanSignupEmail,
          password: signupPassword,
          college: collegeDisplay,
          course: courseProgram.trim() || 'B.Tech Computer Science',
          year: academicYear,
          profileTags: [profileRoleTag, ...(teachSkills.slice(0, 2).map((s) => `${s} Specialist`))],
          teachSkills,
          learnSkills,
          availability: ['Flexible (Evenings & Weekends)'],
          learningMode,
          bio: bio.trim() || `Student passionate about peer learning, software development, and campus skill exchange at ${selectedUniversity}.`,
        },
        referralCodeInput.trim() || undefined
      );

      if (res.success && res.user) {
        showToast({
          type: 'reward',
          title: `Welcome to SkillSwap, ${res.user.name}! 🚀`,
          message: `Your account is created with 50 Starting Credits!`,
        });
        onClose();
        setCurrentTab('dashboard');
      } else {
        setSignupError(res.error || 'Failed to create student account.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">
        {/* Header with Consistent EdTech Styling */}
        <div className="p-6 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-white/70 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-xs">
              <GraduationCap className="w-4.5 h-4.5" />
            </div>
            <span className="font-extrabold text-sm tracking-tight text-white">SkillSwap</span>
          </div>

          <h2 className="text-xl font-black text-white">
            {authMode === 'USER_LOGIN'
              ? 'Student & Peer Login'
              : authMode === 'ADMIN_LOGIN'
              ? 'Administrator Access'
              : 'Create Student Account'}
          </h2>
          <p className="text-xs text-indigo-200 mt-1">
            {authMode === 'USER_LOGIN'
              ? 'Sign in to access your classes, peer exchanges, and learning credit balance.'
              : authMode === 'ADMIN_LOGIN'
              ? 'Secure portal for verified platform moderators and administrators.'
              : 'Exchange skills 1-on-1 for 0 credits, host masterclasses, and earn verified rewards.'}
          </p>

          {/* Top Auth Mode Tabs */}
          <div className="mt-4 flex bg-white/10 p-1 rounded-xl backdrop-blur-xs gap-1">
            <button
              onClick={() => {
                setAuthMode('USER_LOGIN');
                setUserLoginError('');
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                authMode === 'USER_LOGIN' ? 'bg-white text-indigo-950 shadow-xs' : 'text-white/80 hover:text-white'
              }`}
            >
              User Login
            </button>
            <button
              onClick={() => {
                setAuthMode('ADMIN_LOGIN');
                setAdminLoginError('');
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1 ${
                authMode === 'ADMIN_LOGIN' ? 'bg-white text-indigo-950 shadow-xs' : 'text-white/80 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Login</span>
            </button>
            <button
              onClick={() => {
                setAuthMode('SIGNUP');
                setSignupStep(1);
                setSignupError('');
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                authMode === 'SIGNUP' ? 'bg-white text-indigo-950 shadow-xs' : 'text-white/80 hover:text-white'
              }`}
            >
              Sign Up
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {/* ========================================================= */}
          {/* TAB 1: NORMAL USER LOGIN */}
          {/* ========================================================= */}
          {authMode === 'USER_LOGIN' && (
            <form onSubmit={handleUserLoginSubmit} className="space-y-4">
              {userLoginError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{userLoginError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>Email Address or Username</span>
                  {userIdentifier.includes('@') && (
                    <span className={`text-[10px] font-semibold flex items-center gap-1 ${isValidEmailFormat(userIdentifier) ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {isValidEmailFormat(userIdentifier) ? (
                        <>
                          <Check className="w-3 h-3" /> Valid email format
                        </>
                      ) : (
                        'Incomplete email (e.g. name@university.edu)'
                      )}
                    </span>
                  )}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={userIdentifier}
                    onChange={(e) => {
                      setUserIdentifier(e.target.value);
                      if (userLoginError) setUserLoginError('');
                    }}
                    placeholder="Enter your email or username"
                    className={`w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden transition ${
                      userIdentifier.includes('@') && !isValidEmailFormat(userIdentifier)
                        ? 'border-amber-300 focus:border-amber-500'
                        : userIdentifier.includes('@') && isValidEmailFormat(userIdentifier)
                        ? 'border-emerald-300 focus:border-emerald-500'
                        : 'border-slate-200 focus:border-indigo-600'
                    }`}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      showToast({
                        type: 'info',
                        title: 'Password Reset',
                        message: 'For password recovery assistance, please contact platform support.',
                      });
                    }}
                    className="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={userPassword}
                    onChange={(e) => setUserPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-hidden"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-sm rounded-xl transition-all shadow-xs cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? 'Signing In...' : 'Sign In'}
              </button>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Don't have an account yet?</span>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('SIGNUP');
                    setSignupStep(1);
                  }}
                  className="font-bold text-indigo-600 hover:underline cursor-pointer"
                >
                  Create Student Account →
                </button>
              </div>
            </form>
          )}

          {/* ========================================================= */}
          {/* TAB 2: SEPARATE ADMIN LOGIN */}
          {/* ========================================================= */}
          {authMode === 'ADMIN_LOGIN' && (
            <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
              <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-xs text-indigo-800 font-medium flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0 text-indigo-600" />
                <span>Restricted Administrator Sign-in Portal. Standard student accounts will be denied entry.</span>
              </div>

              {adminLoginError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{adminLoginError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>Admin Email Address</span>
                  {adminEmail.length > 0 && (
                    <span className={`text-[10px] font-semibold flex items-center gap-1 ${isValidEmailFormat(adminEmail) ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {isValidEmailFormat(adminEmail) ? (
                        <>
                          <Check className="w-3 h-3" /> Valid admin email
                        </>
                      ) : (
                        'Incomplete email (e.g. admin@skillswap.edu)'
                      )}
                    </span>
                  )}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => {
                      setAdminEmail(e.target.value);
                      if (adminLoginError) setAdminLoginError('');
                    }}
                    placeholder="Enter registered administrator email"
                    className={`w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden transition ${
                      adminEmail.length > 0 && !isValidEmailFormat(adminEmail)
                        ? 'border-amber-300 focus:border-amber-500'
                        : adminEmail.length > 0 && isValidEmailFormat(adminEmail)
                        ? 'border-emerald-300 focus:border-emerald-500'
                        : 'border-slate-200 focus:border-indigo-600'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Admin Password
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Enter administrator password"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-hidden"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm rounded-xl transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{isSubmitting ? 'Authenticating Admin...' : 'Authenticate & Open Workspace'}</span>
              </button>
            </form>
          )}

          {/* ========================================================= */}
          {/* TAB 3: MULTI-STEP STUDENT SIGNUP */}
          {/* ========================================================= */}
          {authMode === 'SIGNUP' && (
            <div>
              {/* Progress Indicator */}
              <div className="flex items-center justify-between mb-5 px-1">
                {[1, 2, 3, 4].map((step) => (
                  <div key={step} className="flex items-center gap-1">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${
                        signupStep === step
                          ? 'bg-indigo-600 text-white ring-2 ring-indigo-200'
                          : signupStep > step
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {signupStep > step ? '✓' : step}
                    </div>
                    <span
                      className={`text-[10px] font-bold hidden sm:inline ${
                        signupStep === step ? 'text-indigo-900' : 'text-slate-400'
                      }`}
                    >
                      {step === 1 ? 'Profile' : step === 2 ? 'University' : step === 3 ? 'Skills' : 'Referral'}
                    </span>
                  </div>
                ))}
              </div>

              {signupError && (
                <div className="p-3 mb-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{signupError}</span>
                </div>
              )}

              {/* Step 1: Basic Profile Information */}
              {signupStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Alex Rivera"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Username *
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="e.g. alex_dev"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                      <span>Student Email Address *</span>
                      {signupEmail.length > 0 && (
                        <span className={`text-[10px] font-semibold flex items-center gap-1 ${isValidEmailFormat(signupEmail) ? 'text-emerald-600' : 'text-amber-600'}`}>
                          {isValidEmailFormat(signupEmail) ? (
                            <>
                              <Check className="w-3 h-3" /> Valid student email
                            </>
                          ) : (
                            'Invalid format (e.g. alex@university.edu)'
                          )}
                        </span>
                      )}
                    </label>
                    <input
                      type="email"
                      required
                      value={signupEmail}
                      onChange={(e) => {
                        setSignupEmail(e.target.value);
                        if (signupError) setSignupError('');
                      }}
                      placeholder="e.g. alex@university.edu"
                      className={`w-full px-3 py-2 text-sm bg-slate-50 border rounded-xl focus:bg-white focus:outline-hidden transition ${
                        signupEmail.length > 0 && !isValidEmailFormat(signupEmail)
                          ? 'border-amber-300 focus:border-amber-500'
                          : signupEmail.length > 0 && isValidEmailFormat(signupEmail)
                          ? 'border-emerald-300 focus:border-emerald-500'
                          : 'border-slate-200 focus:border-indigo-600'
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Create Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="Choose a strong password"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-hidden"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!fullName.trim() || !username.trim() || !signupEmail.trim() || !signupPassword) {
                        setSignupError('Please fill in all mandatory fields to proceed.');
                        return;
                      }
                      if (!isValidEmailFormat(signupEmail)) {
                        setSignupError('Invalid email format. Please provide a valid student email address (e.g. name@university.edu).');
                        return;
                      }
                      setSignupError('');
                      setSignupStep(2);
                    }}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Next: University & Campus</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Step 2: Searchable University & Dynamic Campus */}
              {signupStep === 2 && (
                <div className="space-y-4">
                  {/* University Search & Selection */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Search University / Institution *
                    </label>
                    <div className="relative mb-2">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={universitySearch}
                        onChange={(e) => setUniversitySearch(e.target.value)}
                        placeholder="Type university name (e.g. VIT, IIT, BITS, MIT, Stanford)..."
                        className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-hidden"
                      />
                    </div>

                    <div className="max-h-36 overflow-y-auto space-y-1 border border-slate-200 rounded-xl p-1.5 bg-slate-50/50">
                      {filteredUniversities.slice(0, 15).map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => {
                            setSelectedUniversity(u.name);
                            setSelectedCampus(u.campuses[0] || 'Main Campus');
                          }}
                          className={`w-full text-left p-2 rounded-lg text-xs flex items-center justify-between transition-colors cursor-pointer ${
                            selectedUniversity === u.name
                              ? 'bg-indigo-50 text-indigo-900 font-bold border border-indigo-200'
                              : 'hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <p className="font-bold truncate text-xs">{u.name}</p>
                            <p className="text-[10px] text-slate-500 truncate">{u.location}</p>
                          </div>
                          {selectedUniversity === u.name && (
                            <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dynamic Campus Dropdown */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Campus / Location *
                    </label>
                    <select
                      value={selectedCampus}
                      onChange={(e) => setSelectedCampus(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-hidden font-medium text-slate-800"
                    >
                      {availableCampuses.map((camp) => (
                        <option key={camp} value={camp}>
                          {camp}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Course / Major</label>
                      <input
                        type="text"
                        value={courseProgram}
                        onChange={(e) => setCourseProgram(e.target.value)}
                        placeholder="e.g. B.Tech CSE"
                        className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Academic Year</label>
                      <select
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-600 focus:outline-hidden font-medium text-slate-800"
                      >
                        <option value="1st Year">1st Year</option>
                        <option value="2nd Year">2nd Year</option>
                        <option value="3rd Year">3rd Year</option>
                        <option value="4th Year">4th Year</option>
                        <option value="Postgraduate / Masters">Postgraduate</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSignupStep(1)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setSignupStep(3)}
                      className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Next: Skills & Profile Tags</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Skills & Role Tags */}
              {signupStep === 3 && (
                <div className="space-y-4">
                  {/* Primary Profile Badge Tag */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Primary Profile Role
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['Learner', 'Tutor', 'Experienced Coder'] as const).map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setProfileRoleTag(tag)}
                          className={`p-2 rounded-xl text-xs font-bold border text-center transition-all cursor-pointer ${
                            profileRoleTag === tag
                              ? 'bg-indigo-50 border-indigo-600 text-indigo-900 shadow-xs'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Skills You Can Teach */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Skills You Can Teach & Share
                    </label>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {COMMON_TEACH_SKILLS.slice(0, 8).map((sk) => (
                        <button
                          key={sk}
                          type="button"
                          onClick={() => toggleTeachSkill(sk)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            teachSkills.includes(sk)
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {sk} {teachSkills.includes(sk) ? '✓' : '+'}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={customTeach}
                        onChange={(e) => setCustomTeach(e.target.value)}
                        placeholder="Add custom teaching skill (e.g. Next.js)..."
                        className="flex-1 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      />
                      <button
                        type="button"
                        onClick={addCustomTeachSkill}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {/* Skills You Want to Learn */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Skills You Want to Learn
                    </label>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {COMMON_LEARN_SKILLS.slice(0, 8).map((sk) => (
                        <button
                          key={sk}
                          type="button"
                          onClick={() => toggleLearnSkill(sk)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            learnSkills.includes(sk)
                              ? 'bg-purple-600 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {sk} {learnSkills.includes(sk) ? '✓' : '+'}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={customLearn}
                        onChange={(e) => setCustomLearn(e.target.value)}
                        placeholder="Add custom learning goal (e.g. System Design)..."
                        className="flex-1 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
                      />
                      <button
                        type="button"
                        onClick={addCustomLearnSkill}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSignupStep(2)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setSignupStep(4)}
                      className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Next: Referral & Finish</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Step 4: Referral Code & Complete */}
              {signupStep === 4 && (
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-xs">
                      <Gift className="w-4 h-4 text-emerald-600" />
                      <span>Have a Friend's Campus Referral Code?</span>
                    </div>
                    <p className="text-[11px] text-emerald-700 leading-relaxed">
                      Enter a friend's referral code to instantly gift them <strong>+10 bonus credits</strong> when you join!
                    </p>
                    <input
                      type="text"
                      value={referralCodeInput}
                      onChange={(e) => setReferralCodeInput(e.target.value.toUpperCase())}
                      placeholder="e.g. ROHAN2026 (Optional)"
                      className="w-full px-3 py-2 text-xs uppercase font-mono tracking-widest bg-white border border-emerald-300 rounded-xl focus:outline-hidden focus:border-emerald-600"
                    />
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
                    <span className="font-bold text-slate-800 block">Registration Summary</span>
                    <p className="text-slate-600">👤 {fullName} (@{username})</p>
                    <p className="text-slate-600 truncate">🎓 {selectedUniversity} • {selectedCampus}</p>
                    <p className="text-slate-600">🪙 50 Starting Credits Deposited</p>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSignupStep(3)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handleSignupSubmit}
                      disabled={isSubmitting}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{isSubmitting ? 'Creating Profile...' : 'Complete & Start Learning'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
