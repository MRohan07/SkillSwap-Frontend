import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Coins,
  Search,
  Bell,
  Sparkles,
  UserCheck,
  ChevronDown,
  BookOpen,
  Users,
  Video,
  Code2,
  PlusCircle,
  ShieldCheck,
  RotateCcw,
  ExternalLink,
  Check,
  X,
  ArrowRight,
  GraduationCap,
  Gift,
  LogIn,
  LogOut,
  MessageSquare,
  Wallet,
  Megaphone,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenPortfolio: (username: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab, onOpenPortfolio }) => {
  const {
    currentUser,
    users,
    courses,
    switchUser,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    markNotificationAsRead,
    announcements,
    setWalletModalOpen,
    openReportModal,
    setMyReportsModalOpen,
    searchQuery,
    setSearchQuery,
    resetDemoData,
    isAdminAuthenticated,
    setAuthModalOpen,
    setAuthModalMode,
    setReferralModalOpen,
    logoutUser,
  } = useApp();

  if (!currentUser) return null;

  const [demoMenuOpen, setDemoMenuOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);

  const demoMenuRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (demoMenuRef.current && !demoMenuRef.current.contains(event.target as Node)) {
        setDemoMenuOpen(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(event.target as Node)) {
        setNotifMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setSearchDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Standard main navigation items according to specifications:
  // Home, Learn, Peers, Classes, Messages, Credits, Challenges, Teach, Profile
  const navItems = [
    { id: 'dashboard', label: 'Home', icon: Sparkles },
    { id: 'learn', label: 'Learn', icon: BookOpen },
    { id: 'peers', label: 'Peers', icon: Users, badge: 'Match' },
    { id: 'classes', label: 'Classes', icon: Video },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'challenges', label: 'Challenges', icon: Code2 },
    { id: 'creator-studio', label: 'Teach', icon: PlusCircle },
    { id: 'profile', label: 'Profile', icon: UserCheck },
  ];

  // Quick Autocomplete Matches for Search Dropdown
  const matchingPeers = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return users
      .filter((u) => u.id !== currentUser.id && u.status === 'active' && u.role !== 'admin')
      .filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.username.toLowerCase().includes(q) ||
          u.college.toLowerCase().includes(q) ||
          u.teachSkills.some((s) => s.toLowerCase().includes(q)) ||
          u.learnSkills.some((s) => s.toLowerCase().includes(q))
      )
      .slice(0, 3);
  }, [users, currentUser, searchQuery]);

  const matchingCourses = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return courses
      .filter((c) => c.status === 'APPROVED')
      .filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.creatorName.toLowerCase().includes(q) ||
          c.skill.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q) ||
          c.tags.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 3);
  }, [courses, searchQuery]);

  const totalMatches = matchingPeers.length + matchingCourses.length;

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSearchDropdownOpen(false);
    setCurrentTab('peers');
  };

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 border-b border-indigo-900/60 shadow-lg shadow-indigo-950/20 shrink-0 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-6">
            <button
              onClick={() => setCurrentTab('dashboard')}
              className="flex items-center gap-2.5 text-left group focus:outline-hidden cursor-pointer"
            >
              <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center text-white font-bold shadow-md shadow-indigo-600/30 group-hover:scale-105 transition-all">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base tracking-tight text-white leading-none">
                    SkillSwap
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 uppercase tracking-wider border border-indigo-400/30">
                    Campus
                  </span>
                </div>
                <span className="text-[10px] text-indigo-200/70 font-medium block leading-none mt-0.5">
                  Learn What You Need. Teach What You Know.
                </span>
              </div>
            </button>

            {/* Desktop Navigation Tabs */}
            <nav className="hidden xl:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentTab(item.id)}
                    className={`relative px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      isActive
                        ? 'text-white bg-indigo-600 shadow-md shadow-indigo-600/30 border border-indigo-400/40'
                        : 'text-indigo-200/80 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-indigo-300'}`} />
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="px-1.5 py-0.2 bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 text-[9px] font-black rounded-full">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

              {/* Admin Portal Tab if user is admin */}
              {(isAdminAuthenticated || currentUser.role === 'admin') && (
                <button
                  onClick={() => setCurrentTab('admin')}
                  className={`relative px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    currentTab === 'admin'
                      ? 'text-white bg-rose-600 shadow-md shadow-rose-600/30 border border-rose-400/40'
                      : 'text-rose-300 hover:text-white hover:bg-rose-500/20 border border-rose-500/30'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Panel</span>
                  <span className="px-1.5 py-0.2 bg-rose-400/20 text-rose-300 text-[9px] font-black rounded-full">
                    Admin
                  </span>
                </button>
              )}
            </nav>
          </div>

          {/* Search Bar with Instant Dropdown */}
          <div className="hidden md:flex flex-1 max-w-xs lg:max-w-sm relative" ref={searchContainerRef}>
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-indigo-300/70 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchDropdownOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchDropdownOpen(true);
                }}
                placeholder="Search skills, peers, classes..."
                className="w-full pl-9 pr-8 py-2 bg-slate-900/80 hover:bg-slate-900 text-xs text-white placeholder:text-indigo-200/50 rounded-xl border border-indigo-800/60 focus:bg-slate-950 focus:border-indigo-400 focus:outline-hidden transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2 text-xs text-indigo-300 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>

            {/* Instant Search Dropdown Results */}
            {searchDropdownOpen && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150 text-xs">
                <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <span className="font-extrabold uppercase tracking-wider text-[10px] text-slate-500">
                    Quick Results for "{searchQuery}"
                  </span>
                  <span className="text-[10px] font-bold text-indigo-600">
                    {totalMatches} matching
                  </span>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {totalMatches === 0 ? (
                    <div className="p-4 text-center text-slate-400">
                      No quick matches. Press Enter to view full discovery hub.
                    </div>
                  ) : (
                    <>
                      {/* Matching Peers */}
                      {matchingPeers.length > 0 && (
                        <div className="p-2 space-y-1">
                          <div className="px-2 py-1 text-[10px] font-bold uppercase text-slate-400">
                            Student Peers & Tutors
                          </div>
                          {matchingPeers.map((peer) => (
                            <button
                              key={peer.id}
                              type="button"
                              onClick={() => {
                                onOpenPortfolio(peer.username);
                                setSearchDropdownOpen(false);
                              }}
                              className="w-full p-2 rounded-xl text-left hover:bg-indigo-50/70 transition-colors flex items-center gap-2.5 cursor-pointer"
                            >
                              <img
                                src={peer.avatar}
                                alt={peer.name}
                                className="w-7 h-7 rounded-full object-cover border border-slate-200 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="font-bold text-slate-900 truncate text-xs">{peer.name}</p>
                                <p className="text-[10px] text-slate-500 truncate">
                                  Teaches: {peer.teachSkills.join(', ')} • {peer.college}
                                </p>
                              </div>
                              <span className="text-[10px] font-bold text-indigo-600 shrink-0">
                                Profile →
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Matching Courses */}
                      {matchingCourses.length > 0 && (
                        <div className="p-2 space-y-1">
                          <div className="px-2 py-1 text-[10px] font-bold uppercase text-slate-400">
                            Recorded Courses
                          </div>
                          {matchingCourses.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => {
                                setCurrentTab('learn');
                                setSearchDropdownOpen(false);
                              }}
                              className="w-full p-2 rounded-xl text-left hover:bg-purple-50/70 transition-colors flex items-center gap-2.5 cursor-pointer"
                            >
                              <img
                                src={c.thumbnail}
                                alt={c.title}
                                className="w-9 h-6 rounded-md object-cover border border-slate-200 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="font-bold text-slate-900 truncate text-xs">{c.title}</p>
                                <p className="text-[10px] text-slate-500 truncate">
                                  By {c.creatorName} • {c.creditPrice === 0 ? 'FREE' : `${c.creditPrice} Cr`}
                                </p>
                              </div>
                              <span className="text-[10px] font-bold text-purple-600 shrink-0">
                                Open →
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleSearchSubmit}
                  className="w-full p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-center text-xs transition cursor-pointer flex items-center justify-center gap-1"
                >
                  <span>Explore all results in Peers & Hub</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Right Action Icons & Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Credits Balance Button */}
            <button
              onClick={() => setWalletModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-amber-300 font-extrabold text-xs transition-all shadow-xs cursor-pointer"
              title="Skill Credits Wallet & Transfer"
            >
              <Coins className="w-4 h-4 text-amber-400" />
              <span>{currentUser.credits}</span>
              <span className="hidden sm:inline text-amber-300/80 font-medium">Credits</span>
            </button>

            {/* Refer a Friend Button */}
            <button
              onClick={() => setReferralModalOpen(true)}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-400/15 hover:bg-emerald-400/25 border border-emerald-400/30 text-emerald-300 font-bold text-xs transition-all cursor-pointer"
              title="Refer Friends for +10 Credits Each"
            >
              <Gift className="w-4 h-4 text-emerald-400" />
              <span>Invite</span>
            </button>

            {/* Notifications & Campus Broadcasts Bell */}
            <div className="relative" ref={notifMenuRef}>
              <button
                onClick={() => setNotifMenuOpen(!notifMenuOpen)}
                className="relative p-2 rounded-xl text-indigo-200/80 hover:text-white hover:bg-white/10 transition-colors focus:outline-hidden cursor-pointer"
                title="Notifications & Campus Broadcasts"
              >
                <Bell className="w-4 h-4 text-indigo-200" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-slate-900 animate-pulse" />
                )}
              </button>

              {notifMenuOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="p-3.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-indigo-600" />
                      <h4 className="font-extrabold text-xs text-slate-900">Notifications & Broadcasts</h4>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                    {/* Active Campus Broadcasts */}
                    {announcements && announcements.filter((a) => a.active).length > 0 && (
                      <div className="p-2.5 bg-indigo-50/50 space-y-2 border-b border-indigo-100">
                        <div className="px-1 text-[10px] font-extrabold uppercase text-indigo-700 flex items-center gap-1">
                          <Megaphone className="w-3 h-3" />
                          <span>Active Campus Broadcasts</span>
                        </div>
                        {announcements
                          .filter((a) => a.active)
                          .map((ann) => (
                            <div
                              key={ann.id}
                              className="p-2.5 rounded-xl bg-white border border-indigo-100 shadow-2xs space-y-1"
                            >
                              <div className="flex items-center justify-between">
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                                    ann.priority === 'URGENT'
                                      ? 'bg-rose-100 text-rose-700'
                                      : ann.priority === 'HIGH'
                                      ? 'bg-amber-100 text-amber-700'
                                      : 'bg-indigo-100 text-indigo-700'
                                  }`}
                                >
                                  {ann.priority}
                                </span>
                                <span className="text-[10px] text-slate-400">
                                  {new Date(ann.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="font-extrabold text-xs text-slate-900">{ann.title}</p>
                              <p className="text-[11px] text-slate-600 leading-relaxed">
                                {ann.content || ann.message || ''}
                              </p>
                            </div>
                          ))}
                      </div>
                    )}

                    {/* Standard User Notifications */}
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">
                        No notifications yet. You're all caught up!
                      </div>
                    ) : (
                      notifications.slice(0, 10).map((n) => (
                        <div
                          key={n.id}
                          onClick={() => markNotificationAsRead(n.id)}
                          className={`p-3 text-xs transition-colors hover:bg-slate-50 cursor-pointer flex items-start justify-between gap-2.5 group ${
                            !n.read ? 'bg-indigo-50/50 font-medium' : 'text-slate-600'
                          }`}
                        >
                          <div className="flex items-start gap-2 min-w-0 flex-1">
                            {!n.read && (
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                            )}
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <p className="font-bold text-slate-900 truncate text-xs">{n.title}</p>
                              <p className="text-[11px] text-slate-600 leading-relaxed">{n.message}</p>
                              <p className="text-[10px] text-slate-400">{n.createdAt}</p>
                            </div>
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openReportModal({
                                targetType: 'NOTIFICATION',
                                notificationId: n.id,
                                notificationTitle: n.title,
                                notificationSnippet: n.message,
                                targetTitle: `Notification: ${n.title}`,
                              });
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 transition-opacity cursor-pointer shrink-0"
                            title="Report Notification"
                          >
                            <ShieldAlert className="w-3 h-3" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Menu */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-white/10 transition-colors focus:outline-hidden cursor-pointer"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-xl object-cover border border-indigo-400/40 shadow-xs"
                />
                <span className="hidden md:inline text-xs font-bold text-white max-w-28 truncate">
                  {currentUser.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-indigo-300" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="p-4 bg-slate-50 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <img
                        src={currentUser.avatar}
                        alt={currentUser.name}
                        className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-xs text-slate-900 truncate">{currentUser.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">@{currentUser.username}</p>
                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md text-[9px] font-bold bg-indigo-100 text-indigo-800">
                          {currentUser.role === 'admin' ? 'Platform Administrator' : currentUser.profileTags?.[0] || 'Student Peer'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-2 divide-y divide-slate-100 text-xs">
                    <div className="py-1 space-y-0.5">
                      <button
                        onClick={() => {
                          setCurrentTab('profile');
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 font-semibold text-slate-700 flex items-center justify-between cursor-pointer"
                      >
                        <span>Edit Profile</span>
                        <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                      <button
                        onClick={() => {
                          onOpenPortfolio(currentUser.username);
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 font-semibold text-slate-700 flex items-center justify-between cursor-pointer"
                      >
                        <span>View Public Portfolio</span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                      <button
                        onClick={() => {
                          setWalletModalOpen(true);
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 font-semibold text-slate-700 flex items-center justify-between cursor-pointer"
                      >
                        <span>Credits Wallet ({currentUser.credits} Cr)</span>
                        <Wallet className="w-3.5 h-3.5 text-slate-400" />
                      </button>
                      <button
                        onClick={() => {
                          setMyReportsModalOpen(true);
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 font-semibold text-slate-700 flex items-center justify-between cursor-pointer"
                      >
                        <span>My Submitted Reports</span>
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                      </button>
                      <button
                        onClick={() => {
                          openReportModal({
                            targetType: 'GENERAL',
                            targetTitle: 'General Platform / Help & Support Issue',
                          });
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-700 font-semibold flex items-center justify-between cursor-pointer"
                      >
                        <span>Report an Issue / Help</span>
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                      </button>
                      {currentUser.role === 'admin' && (
                        <button
                          onClick={() => {
                            setCurrentTab('admin');
                            setUserMenuOpen(false);
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl bg-rose-50 text-rose-700 font-bold flex items-center justify-between cursor-pointer"
                        >
                          <span>Admin Control Center</span>
                          <ShieldCheck className="w-3.5 h-3.5 text-rose-600" />
                        </button>
                      )}
                    </div>

                    <div className="pt-1.5 space-y-1">
                      <button
                        onClick={() => {
                          setAuthModalMode('USER_LOGIN');
                          setAuthModalOpen(true);
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-indigo-50 text-indigo-600 font-bold flex items-center gap-2 cursor-pointer"
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        <span>Sign In Another Account</span>
                      </button>
                      <button
                        onClick={() => {
                          logoutUser();
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-600 font-bold flex items-center gap-2 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
