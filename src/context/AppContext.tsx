import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  User,
  ContentItem,
  ContentUnlock,
  Session,
  CreditTransaction,
  AppNotification,
  ReportType,
  Review,
  Challenge,
  ChallengeSubmission,
  Report,
  ReportContext,
  ClassDispute,
  SupportTicket,
  SuspiciousActivity,
  AdminAuditLog,
  PlatformAnnouncement,
  ManagedSkill,
  PlatformSettings,
  DirectMessage,
} from '../types';
import { api } from '../services/api';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'reward';
  title: string;
  message?: string;
  duration?: number;
}

export interface ReportTargetInfo {
  targetType: ReportType;
  targetId: string;
  targetTitle: string;
  reportedUserId?: string;
  reportedUserName?: string;
}

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  isAuthChecking: boolean;
  users: User[];
  courses: ContentItem[];
  unlocks: ContentUnlock[];
  isCourseUnlocked: (courseId: string) => boolean;
  sessions: Session[];
  classes: Session[];
  exchanges: Session[];
  reviews: Review[];
  challenges: Challenge[];
  submissions: ChallengeSubmission[];
  reports: Report[];
  disputes: ClassDispute[];
  tickets: SupportTicket[];
  suspicious: SuspiciousActivity[];
  logs: AdminAuditLog[];
  announcements: PlatformAnnouncement[];
  skills: ManagedSkill[];
  settings: PlatformSettings;
  transactions: CreditTransaction[];
  notifications: AppNotification[];
  messages: DirectMessage[];
  requests: any[];
  connections: any[];
  unreadCount: number;
  markAllNotificationsRead: () => Promise<void>;
  markNotificationAsRead: (id: string) => Promise<void>;
  toasts: ToastMessage[];
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  isAdminAuthenticated: boolean;
  setIsAdminAuthenticated: (auth: boolean) => void;
  loginUser: (email: string, password?: string) => Promise<{ success: boolean; user?: User; error?: string }>;
  adminLogin: (email: string, password?: string) => Promise<{ success: boolean; user?: User; error?: string }>;
  registerUser: (userData: any, referralCode?: string) => Promise<{ success: boolean; user?: User; error?: string }>;
  adminLogout: () => Promise<void>;
  logoutUser: () => Promise<void>;
  updateUserProfile: (userId: string, data: Partial<User>) => Promise<User | undefined>;
  redeemReferralCode: (code: string) => Promise<{ success: boolean; credits?: number; error?: string }>;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  authModalMode: 'LOGIN' | 'SIGNUP';
  setAuthModalMode: (mode: 'LOGIN' | 'SIGNUP') => void;
  referralModalOpen: boolean;
  setReferralModalOpen: (open: boolean) => void;
  unlockCourse: (courseId: string) => Promise<{ success: boolean; error?: string }>;
  unlockConfirmCourse: ContentItem | null;
  setUnlockConfirmCourse: (course: ContentItem | null) => void;
  bookClassModalUser: User | null;
  setBookClassModalUser: (user: User | null) => void;
  mutualExchangeModalUser: User | null;
  setMutualExchangeModalUser: (user: User | null) => void;
  hostGroupClassModalOpen: boolean;
  setHostGroupClassModalOpen: (open: boolean) => void;
  walletModalOpen: boolean;
  setWalletModalOpen: (open: boolean) => void;
  reportModalContext: ReportContext | null;
  openReportModal: (context: ReportContext) => void;
  closeReportModal: () => void;
  myReports: Report[];
  myReportsModalOpen: boolean;
  setMyReportsModalOpen: (open: boolean) => void;
  refreshMyReports: () => Promise<void>;
  reportModalTarget?: any;
  setReportModalTarget?: (target: any) => void;
  activeClassroomSessionId: string | null;
  setActiveClassroomSessionId: (id: string | null) => void;
  activeVideoPlayerCourseId: string | null;
  setActiveVideoPlayerCourseId: (id: string | null) => void;
  createGroupLiveClass: (data: {
    title: string;
    skill: string;
    date: string;
    time: string;
    durationMinutes?: number;
    creditCost?: number;
    maxParticipants?: number;
    notes?: string;
    tags?: string[];
  }) => Promise<{ success: boolean; session?: Session; error?: string }>;
  joinGroupLiveClass: (sessionId: string) => Promise<{ success: boolean; session?: Session; error?: string }>;
  joinLiveClass: (sessionId: string) => Promise<{ success: boolean; session?: Session; error?: string }>;
  acceptSessionRequest: (sessionId: string) => Promise<{ success: boolean; error?: string }>;
  declineSessionRequest: (sessionId: string, reason?: string) => Promise<{ success: boolean; error?: string }>;
  cancelSessionRequest: (sessionId: string) => Promise<{ success: boolean; error?: string }>;
  completeLiveClass: (sessionId: string, rating?: number, reviewComment?: string) => Promise<{ success: boolean; session?: Session; error?: string }>;
  sendPeerRequest: (receiverId: string, message?: string) => Promise<{ success: boolean; error?: string }>;
  acceptPeerRequest: (requestId: string) => Promise<{ success: boolean; error?: string }>;
  declinePeerRequest: (requestId: string) => Promise<{ success: boolean; error?: string }>;
  sendDirectMessage: (receiverId: string, text: string, fileUrl?: string, fileName?: string) => Promise<{ success: boolean; message?: DirectMessage; error?: string }>;
  submitCourseReview: (courseId: string, rating: number, comment: string, tags?: string[]) => Promise<{ success: boolean; error?: string }>;
  submitReport: (data: Partial<Report> & { evidenceUrl?: string }) => Promise<{ success: boolean; error?: string }>;
  refreshAppData: () => Promise<void>;
  adminUserAction: (id: string, action: 'suspend' | 'restore' | 'verify' | 'delete', reason?: string) => Promise<{ success: boolean; error?: string }>;
  adminCourseAction: (id: string, action: 'approve' | 'reject' | 'remove' | 'delete', reason?: string) => Promise<{ success: boolean; error?: string }>;
  adminReportAction: (id: string, action: string, data?: any) => Promise<{ success: boolean; error?: string }>;
  adminRefund: (data: { userId: string; amount: number; reason: string; reportId?: string }) => Promise<{ success: boolean; error?: string }>;
  adminAdjustCredits: (data: { userId: string; amount: number; reason: string }) => Promise<{ success: boolean; error?: string }>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(true);

  const [users, setUsers] = useState<User[]>([]);
  const [courses, setCourses] = useState<ContentItem[]>([]);
  const [unlocks, setUnlocks] = useState<ContentUnlock[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [connections, setConnections] = useState<any[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [submissions, setSubmissions] = useState<ChallengeSubmission[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [disputes, setDisputes] = useState<ClassDispute[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [suspicious, setSuspicious] = useState<SuspiciousActivity[]>([]);
  const [logs, setLogs] = useState<AdminAuditLog[]>([]);
  const [announcements, setAnnouncements] = useState<PlatformAnnouncement[]>([]);
  const [skills, setSkills] = useState<ManagedSkill[]>([]);
  const [settings, setSettings] = useState<PlatformSettings>({
    autoApproveCourses: false,
    freeInitialCredits: 50,
    creditPricePerCourseMax: 3,
    classBaseCost: 5,
    minWithdrawalCredits: 50,
    maintenanceMode: false,
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [currentTab, setCurrentTabState] = useState<string>(() => {
    try {
      const hash = window.location.hash.replace('#', '').trim();
      if (hash && hash !== 'login') return hash;
      const saved = localStorage.getItem('skillswap_current_tab');
      if (saved && saved !== 'login') return saved;
    } catch {
      // ignore
    }
    return 'dashboard';
  });

  const setCurrentTab = useCallback((tab: string) => {
    setCurrentTabState(tab);
    try {
      localStorage.setItem('skillswap_current_tab', tab);
      window.location.hash = tab;
    } catch {
      // ignore
    }
  }, []);

  const [searchQuery, setSearchQuery] = useState('');

  // Admin and Auth States
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'LOGIN' | 'SIGNUP'>('LOGIN');
  const [referralModalOpen, setReferralModalOpen] = useState(false);
  const [unlockConfirmCourse, setUnlockConfirmCourse] = useState<ContentItem | null>(null);

  // Modals & Active states
  const [bookClassModalUser, setBookClassModalUser] = useState<User | null>(null);
  const [mutualExchangeModalUser, setMutualExchangeModalUser] = useState<User | null>(null);
  const [hostGroupClassModalOpen, setHostGroupClassModalOpen] = useState(false);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [reportModalContext, setReportModalContext] = useState<ReportContext | null>(null);
  const [myReports, setMyReports] = useState<Report[]>([]);
  const [myReportsModalOpen, setMyReportsModalOpen] = useState(false);
  const [activeClassroomSessionId, setActiveClassroomSessionId] = useState<string | null>(null);
  const [activeVideoPlayerCourseId, setActiveVideoPlayerCourseId] = useState<string | null>(null);

  const openReportModal = (context: ReportContext) => {
    setReportModalContext(context);
  };

  const closeReportModal = () => {
    setReportModalContext(null);
  };

  const refreshMyReports = async () => {
    try {
      const res = await api.reports.getMyReports();
      if (res.success && res.reports) {
        setMyReports(res.reports);
      }
    } catch {
      // ignore
    }
  };

  const showToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = 'toast_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
    const newToast: ToastMessage = { ...toast, id };
    setToasts((prev) => [...prev, newToast]);

    if (toast.type === 'reward' || (toast.type === 'success' && toast.title.includes('Unlocked'))) {
      try {
        confetti({
          particleCount: 75,
          spread: 60,
          origin: { y: 0.8 },
          colors: ['#2563eb', '#4f46e5', '#14b8a6', '#f59e0b'],
        });
      } catch {
        // Safe fallback
      }
    }

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, toast.duration || 4500);
  }, []);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Helper: check if currentUser unlocked a course
  const isCourseUnlocked = useCallback((courseId: string) => {
    if (!currentUser) return false;
    const course = courses.find((c) => c.id === courseId);
    if (course && course.creatorId === currentUser.id) return true;
    return unlocks.some((u) => u.userId === currentUser.id && u.contentId === courseId);
  }, [currentUser, courses, unlocks]);

  // Fetch all app data from Backend API
  const refreshAppData = useCallback(async () => {
    try {
      const [
        usersRes,
        coursesRes,
        unlocksRes,
        classesRes,
        notifsRes,
        msgsRes,
        reqsRes,
        challengesRes,
        walletRes,
        skillsRes,
        annRes,
      ] = await Promise.all([
        api.users.getAll(),
        api.courses.getAll(),
        api.courses.getUnlocks(),
        api.classes.getAll(),
        api.notifications.getAll(),
        api.messages.getAll(),
        api.requests.getAll(),
        api.challenges.getAll(),
        api.wallet.get(),
        api.admin.getSkills(),
        api.admin.getAnnouncements(),
      ]);

      if (usersRes.success && usersRes.users) {
        setUsers(usersRes.users);
      }
      if (coursesRes.success && coursesRes.courses) {
        setCourses(coursesRes.courses);
        if (coursesRes.unlocks) {
          setUnlocks(coursesRes.unlocks);
        }
      }
      if (unlocksRes.success && unlocksRes.unlocks) {
        setUnlocks(unlocksRes.unlocks);
      }
      if (classesRes.success && classesRes.sessions) {
        setSessions(classesRes.sessions);
      }
      if (notifsRes.success && notifsRes.notifications) {
        setNotifications(notifsRes.notifications);
      }
      if (msgsRes.success && msgsRes.messages) {
        setMessages(msgsRes.messages);
      }
      if (reqsRes.success) {
        setRequests(reqsRes.requests || []);
        setConnections(reqsRes.connections || []);
      }
      if (challengesRes.success && challengesRes.challenges) {
        setChallenges(challengesRes.challenges);
      }
      if (walletRes.success) {
        setTransactions(walletRes.transactions || []);
        if (walletRes.balance !== undefined) {
          setCurrentUserState((prev) => {
            if (prev && prev.credits !== walletRes.balance) {
              return { ...prev, credits: walletRes.balance };
            }
            return prev;
          });
        }
      }
      if (skillsRes.success && skillsRes.skills) {
        setSkills(skillsRes.skills);
      }
      if (annRes.success && annRes.announcements) {
        setAnnouncements(annRes.announcements);
      }

      // If admin, also fetch admin governance lists
      if (currentUser?.role === 'admin') {
        const [repRes, auditRes, setRes, revRes] = await Promise.all([
          api.admin.getReports(),
          api.admin.getAuditLogs(),
          api.admin.getSettings(),
          api.admin.getReviews(),
        ]);
        if (repRes.success && repRes.reports) setReports(repRes.reports);
        if (auditRes.success && auditRes.logs) setLogs(auditRes.logs);
        if (setRes.success && setRes.settings) setSettings(setRes.settings);
        if (revRes.success && revRes.reviews) setReviews(revRes.reviews);
      }
    } catch (e) {
      console.warn('Background refresh error:', e);
    }
  }, [currentUser]);

  // Initial Authentication Verification via /api/auth/me
  useEffect(() => {
    const checkSession = async () => {
      setIsAuthChecking(true);
      try {
        const res = await api.auth.me();
        if (res.success && res.user) {
          setCurrentUserState(res.user);
          setIsAdminAuthenticated(res.user.role === 'admin');
          if (res.user.role === 'admin') {
            const saved = localStorage.getItem('skillswap_current_tab');
            if (!saved || !saved.startsWith('admin')) {
              setCurrentTab('admin');
            }
          }
        } else {
          setCurrentUserState(null);
          setIsAdminAuthenticated(false);
        }
      } catch {
        setCurrentUserState(null);
        setIsAdminAuthenticated(false);
      } finally {
        setIsAuthChecking(false);
      }
    };

    checkSession();
  }, [setCurrentTab]);

  // When currentUser changes, load app data and set up periodic refresh
  useEffect(() => {
    if (currentUser) {
      refreshAppData();
      const interval = setInterval(refreshAppData, 4000); // 4s sync interval
      return () => clearInterval(interval);
    }
  }, [currentUser, refreshAppData]);

  const setCurrentUser = (user: User | null) => {
    setCurrentUserState(user);
    if (user) {
      setIsAdminAuthenticated(user.role === 'admin');
      refreshAppData();
    } else {
      setIsAdminAuthenticated(false);
    }
  };

  const loginUser = async (email: string, password?: string) => {
    const res = await api.auth.login(email, password);
    if (res.success && res.user) {
      setCurrentUserState(res.user);
      setIsAdminAuthenticated(res.user.role === 'admin');
      await refreshAppData();
    }
    return res;
  };

  const adminLogin = async (email: string, password?: string) => {
    const res = await api.auth.adminLogin(email, password);
    if (res.success && res.user) {
      setCurrentUserState(res.user);
      setIsAdminAuthenticated(true);
      setCurrentTab('admin');
      await refreshAppData();
    }
    return res;
  };

  const registerUser = async (userData: any, referralCode?: string) => {
    const res = await api.auth.register({ ...userData, referralCode });
    if (res.success && res.user) {
      setCurrentUserState(res.user);
      setIsAdminAuthenticated(false);
      await refreshAppData();
    }
    return res;
  };

  const logoutUser = async () => {
    await api.auth.logout();
    setCurrentUserState(null);
    setIsAdminAuthenticated(false);
    showToast({
      type: 'info',
      title: 'Signed Out',
      message: 'You have been signed out successfully.',
    });
  };

  const adminLogout = async () => {
    await api.auth.logout();
    setCurrentUserState(null);
    setIsAdminAuthenticated(false);
    showToast({
      type: 'info',
      title: 'Administrator Session Ended',
      message: 'Logged out of Platform Administration.',
    });
  };

  const updateUserProfile = async (userId: string, data: Partial<User>) => {
    const res = await api.users.update(userId, data);
    if (res.success && res.user) {
      setCurrentUserState(res.user);
      await refreshAppData();
      return res.user;
    }
    return undefined;
  };

  const redeemReferralCode = async (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!currentUser) return { success: false, error: 'Authentication required' };
    const referrer = users.find((u) => u.referralCode?.toUpperCase() === clean);
    if (!referrer) {
      return { success: false, error: 'Invalid referral invite code.' };
    }
    if (referrer.id === currentUser.id) {
      return { success: false, error: 'You cannot redeem your own referral code.' };
    }

    const updated = await updateUserProfile(currentUser.id, {
      credits: (currentUser.credits || 0) + 25,
    });

    if (updated) {
      showToast({
        type: 'reward',
        title: 'Referral Bonus Claimed! 🎁 (+25 Credits)',
        message: `Connected with ${referrer.name}. +25 credits deposited!`,
      });
      return { success: true, credits: 25 };
    }
    return { success: false, error: 'Failed to apply referral code.' };
  };

  // ATOMIC COURSE UNLOCK
  const unlockCourse = async (courseId: string): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser) {
      return { success: false, error: 'Please log in to unlock courses.' };
    }

    const res = await api.courses.unlock(courseId);
    if (res.success) {
      const course = courses.find((c) => c.id === courseId);
      await refreshAppData();
      showToast({
        type: 'reward',
        title: 'Course Unlocked! 🔓',
        message: `You now have full access to "${course?.title || 'this course'}".`,
      });
    } else {
      showToast({
        type: 'error',
        title: 'Unlock Failed',
        message: res.error || 'Could not complete credit unlock.',
      });
    }
    return res;
  };

  // PEER REQUESTS
  const sendPeerRequest = async (receiverId: string, message?: string) => {
    const res = await api.requests.send(receiverId, message);
    if (res.success) {
      await refreshAppData();
      showToast({
        type: 'success',
        title: 'Peer Request Sent! 🤝',
        message: 'Connection request delivered to their notifications.',
      });
    } else {
      showToast({
        type: 'error',
        title: 'Request Failed',
        message: res.error || 'Could not send peer request.',
      });
    }
    return res;
  };

  const acceptPeerRequest = async (requestId: string) => {
    const res = await api.requests.accept(requestId);
    if (res.success) {
      await refreshAppData();
      showToast({
        type: 'success',
        title: 'Connection Accepted! 🎉',
        message: 'You are now connected and can exchange skills or chat.',
      });
    } else {
      showToast({
        type: 'error',
        title: 'Acceptance Failed',
        message: res.error || 'Could not accept connection request.',
      });
    }
    return res;
  };

  const declinePeerRequest = async (requestId: string) => {
    const res = await api.requests.decline(requestId);
    if (res.success) {
      await refreshAppData();
      showToast({
        type: 'info',
        title: 'Request Declined',
        message: 'The connection request has been declined.',
      });
    } else {
      showToast({
        type: 'error',
        title: 'Decline Failed',
        message: res.error || 'Could not decline request.',
      });
    }
    return res;
  };

  // DIRECT MESSAGING
  const sendDirectMessage = async (receiverId: string, text: string, fileUrl?: string, fileName?: string) => {
    const res = await api.messages.send(receiverId, text, fileUrl, fileName);
    if (res.success && res.message) {
      setMessages((prev) => [...prev, res.message!]);
      await refreshAppData();
    }
    return res;
  };

  // LIVE CLASSES
  const acceptSessionRequest = async (sessionId: string) => {
    const res = await api.classes.accept(sessionId);
    if (res.success) {
      setSessions((prev) => prev.map((s) => s.id === sessionId ? { ...s, status: 'SCHEDULED' } : s));
      await refreshAppData();
      showToast({
        type: 'success',
        title: 'Class Confirmed! 🚀',
        message: 'Skill session scheduled in your calendar.',
      });
    } else {
      showToast({
        type: 'error',
        title: 'Accept Failed',
        message: res.error || 'Could not accept session request.',
      });
    }
    return res;
  };

  const declineSessionRequest = async (sessionId: string, reason?: string) => {
    const res = await api.classes.decline(sessionId, reason);
    if (res.success) {
      setSessions((prev) => prev.map((s) => s.id === sessionId ? { ...s, status: 'DECLINED' } : s));
      await refreshAppData();
      showToast({
        type: 'info',
        title: 'Proposal Declined',
        message: 'The session request has been declined.',
      });
    } else {
      showToast({
        type: 'error',
        title: 'Decline Failed',
        message: res.error || 'Could not decline session request.',
      });
    }
    return res;
  };

  const cancelSessionRequest = async (sessionId: string) => {
    const res = await api.classes.cancel(sessionId);
    if (res.success) {
      setSessions((prev) => prev.map((s) => s.id === sessionId ? { ...s, status: 'CANCELLED' } : s));
      await refreshAppData();
      showToast({
        type: 'info',
        title: 'Session Cancelled',
        message: 'The skill session proposal has been withdrawn.',
      });
    } else {
      showToast({
        type: 'error',
        title: 'Cancel Failed',
        message: res.error || 'Could not cancel session.',
      });
    }
    return res;
  };

  const completeLiveClass = async (sessionId: string, rating?: number, reviewComment?: string) => {
    const res = await api.classes.complete(sessionId, rating, reviewComment);
    if (res.success) {
      await refreshAppData();
      showToast({
        type: 'reward',
        title: 'Class Completed! 🎓',
        message: 'Credits settled and session marked completed.',
      });
    }
    return res;
  };

  const createGroupLiveClass = async (data: any) => {
    if (!currentUser) return { success: false, error: 'Authentication required' };
    const res = await api.classes.request({
      teacherId: currentUser.id,
      ...data,
    });
    if (res.success) {
      await refreshAppData();
      showToast({
        type: 'success',
        title: 'Live Masterclass Scheduled! 🎙️',
        message: `Class "${data.title}" published.`,
      });
    }
    return res;
  };

  const joinGroupLiveClass = async (sessionId: string) => {
    await refreshAppData();
    return { success: true };
  };

  // REVIEWS & REPORTS
  const submitCourseReview = async (courseId: string, rating: number, comment: string, tags?: string[]) => {
    const res = await api.courses.review(courseId, rating, comment, tags);
    if (res.success) {
      await refreshAppData();
      showToast({
        type: 'success',
        title: 'Review Published! ⭐',
        message: 'Thank you for rating this course.',
      });
    }
    return res;
  };

  const submitReport = async (data: Partial<Report> & { evidenceUrl?: string }) => {
    const res = await api.reports.submit(data);
    if (res.success) {
      await refreshAppData();
      showToast({
        type: 'info',
        title: 'Report Submitted 🛡️',
        message: 'Platform safety administration has received your report.',
      });
    }
    return res;
  };

  // ADMIN ACTIONS
  const adminUserAction = async (id: string, action: 'suspend' | 'restore' | 'verify' | 'delete', reason?: string) => {
    const res = await api.admin.userAction(id, action, reason);
    if (res.success) {
      await refreshAppData();
      showToast({
        type: 'success',
        title: 'User Moderated',
        message: `Action ${action.toUpperCase()} completed successfully.`,
      });
    } else {
      showToast({
        type: 'error',
        title: 'Action Failed',
        message: res.error || 'Failed to execute user action.',
      });
    }
    return res;
  };

  const adminCourseAction = async (id: string, action: 'approve' | 'reject' | 'remove' | 'delete', reason?: string) => {
    const res = await api.admin.courseAction(id, action, reason);
    if (res.success) {
      await refreshAppData();
      showToast({
        type: 'success',
        title: 'Course Updated',
        message: `Course action ${action.toUpperCase()} completed.`,
      });
    } else {
      showToast({
        type: 'error',
        title: 'Action Failed',
        message: res.error || 'Failed to execute course action.',
      });
    }
    return res;
  };

  const adminReportAction = async (id: string, action: string, data?: any) => {
    const res = await api.admin.reportAction(id, action, data);
    if (res.success) {
      await refreshAppData();
      showToast({
        type: 'success',
        title: 'Report Action Executed',
        message: `Report #${id} updated with action ${action}.`,
      });
    } else {
      showToast({
        type: 'error',
        title: 'Action Failed',
        message: res.error || 'Failed to update report.',
      });
    }
    return res;
  };

  const adminRefund = async (data: { userId: string; amount: number; reason: string; reportId?: string }) => {
    const res = await api.admin.refund(data);
    if (res.success) {
      await refreshAppData();
      showToast({
        type: 'success',
        title: 'Refund Processed 🪙',
        message: `+${data.amount} credits refunded. Ledger updated.`,
      });
    } else {
      showToast({
        type: 'error',
        title: 'Refund Failed',
        message: res.error || 'Failed to execute refund.',
      });
    }
    return res;
  };

  const adminAdjustCredits = async (data: { userId: string; amount: number; reason: string }) => {
    const res = await api.admin.adjustCredits(data);
    if (res.success) {
      await refreshAppData();
      showToast({
        type: 'success',
        title: 'Treasury Adjustment Done 🪙',
        message: `Credits adjusted for user. Ledger updated.`,
      });
    } else {
      showToast({
        type: 'error',
        title: 'Adjustment Failed',
        message: res.error || 'Failed to adjust credits.',
      });
    }
    return res;
  };

  const unreadCount = (notifications || []).filter((n) => !n.read).length;

  const markAllNotificationsRead = async () => {
    await api.notifications.markAllRead();
    await refreshAppData();
  };

  const markNotificationAsRead = async (id: string) => {
    await api.notifications.markRead(id);
    await refreshAppData();
  };

  const classesList = sessions || [];
  const exchangesList = (sessions || []).filter((s) => s.type === 'MUTUAL_EXCHANGE');

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        isAuthChecking,
        users: users || [],
        courses: courses || [],
        unlocks: unlocks || [],
        isCourseUnlocked,
        sessions: sessions || [],
        classes: classesList,
        exchanges: exchangesList,
        reviews: reviews || [],
        challenges: challenges || [],
        submissions: submissions || [],
        reports: reports || [],
        disputes: disputes || [],
        tickets: tickets || [],
        suspicious: suspicious || [],
        logs: logs || [],
        announcements: announcements || [],
        skills: skills || [],
        settings,
        transactions: transactions || [],
        notifications: notifications || [],
        messages: messages || [],
        requests: requests || [],
        connections: connections || [],
        unreadCount,
        markAllNotificationsRead,
        markNotificationAsRead,
        toasts,
        currentTab,
        setCurrentTab,
        searchQuery,
        setSearchQuery,
        showToast,
        dismissToast,
        isAdminAuthenticated,
        setIsAdminAuthenticated,
        loginUser,
        adminLogin,
        registerUser,
        adminLogout,
        logoutUser,
        updateUserProfile,
        redeemReferralCode,
        authModalOpen,
        setAuthModalOpen,
        authModalMode,
        setAuthModalMode,
        referralModalOpen,
        setReferralModalOpen,
        unlockCourse,
        unlockConfirmCourse,
        setUnlockConfirmCourse,
        bookClassModalUser,
        setBookClassModalUser,
        mutualExchangeModalUser,
        setMutualExchangeModalUser,
        hostGroupClassModalOpen,
        setHostGroupClassModalOpen,
        walletModalOpen,
        setWalletModalOpen,
        reportModalContext,
        openReportModal,
        closeReportModal,
        myReports,
        myReportsModalOpen,
        setMyReportsModalOpen,
        refreshMyReports,
        activeClassroomSessionId,
        setActiveClassroomSessionId,
        activeVideoPlayerCourseId,
        setActiveVideoPlayerCourseId,
        createGroupLiveClass,
        joinGroupLiveClass,
        joinLiveClass: joinGroupLiveClass,
        acceptSessionRequest,
        declineSessionRequest,
        cancelSessionRequest,
        completeLiveClass,
        sendPeerRequest,
        acceptPeerRequest,
        declinePeerRequest,
        sendDirectMessage,
        submitCourseReview,
        submitReport,
        refreshAppData,
        adminUserAction,
        adminCourseAction,
        adminReportAction,
        adminRefund,
        adminAdjustCredits,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
