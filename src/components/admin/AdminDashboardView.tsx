import React from 'react';
import { useApp } from '../../context/AppContext';
import {
 Users,
 Video,
 Coins,
 ShieldAlert,
 GraduationCap,
 Sparkles,
 ArrowUpRight,
 TrendingUp,
 AlertTriangle,
 Scale,
 Headphones,
 FileCheck2,
 Code,
 Megaphone,
 FileText,
 Activity,
 Settings,
 Star,
 CheckCircle2,
 Clock,
 ExternalLink,
} from 'lucide-react';
import {
 AreaChart,
 Area,
 BarChart,
 Bar,
 PieChart,
 Pie,
 Cell,
 XAxis,
 YAxis,
 CartesianGrid,
 Tooltip,
 ResponsiveContainer,
 Legend,
} from 'recharts';
import { AdminTab } from './AdminLayout';

interface AdminDashboardViewProps {
 onNavigateTab?: (tabId: AdminTab) => void;
 onWatchCourse?: (courseId: string) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
 onNavigateTab = (_tabId: AdminTab) => {},
 onWatchCourse,
}) => {
 const { users, courses, sessions, transactions, reports, disputes, tickets, suspicious, skills } = useApp();

 const safeReports = reports || [];
 const safeDisputes = disputes || [];
 const safeTickets = tickets || [];
 const safeSuspicious = suspicious || [];
 const managedSkills = skills || [];

 const safeUsers = users || [];
 const safeCourses = courses || [];
 const safeSessions = sessions || [];

 // Metrics
 const totalUsers = safeUsers.length;
 const verifiedUsers = safeUsers.filter((u) => u && u.verified).length;
 const pendingVerification = safeUsers.filter((u) => u && u.verificationStatus === 'Pending').length;
 const suspendedUsers = safeUsers.filter((u) => u && u.status === 'suspended').length;

 const totalCourses = safeCourses.length;
 const pendingCourses = safeCourses.filter((c) => c && c.status === 'PENDING_REVIEW');
 const approvedCourses = safeCourses.filter((c) => c && c.status === 'APPROVED');
 const totalUnlocks = safeCourses.reduce((acc, c) => acc + (c?.unlocks || 0), 0);
 const totalViews = safeCourses.reduce((acc, c) => acc + (c?.views || 0), 0);

 const completedSessions = safeSessions.filter((s) => s && s.status === 'COMPLETED').length;
 const activeSessions = safeSessions.filter((s) => s && (s.status === 'IN_PROGRESS' || s.status === 'SCHEDULED')).length;
 const mutualExchanges = safeSessions.filter((s) => s && s.type === 'MUTUAL_EXCHANGE' && s.status === 'COMPLETED').length;

 const totalCreditsCirculating = safeUsers.reduce((acc, u) => acc + (u?.credits || 0), 0);
 const openReports = (reports || []).filter((r) => r && (r.status === 'NEW' || r.status === 'UNDER_REVIEW')).length;
 const openDisputes = (disputes || []).filter((d) => d && (d.status === 'OPEN' || d.status === 'UNDER_REVIEW')).length;
 const openTickets = (tickets || []).filter((t) => t && (t.status === 'OPEN' || t.status === 'IN_PROGRESS')).length;
 const highRiskFraud = (suspicious || []).filter((s) => s && (s.status === 'PENDING' || s.status === 'INVESTIGATING')).length;

 // Chart data
 const userGrowthData = [
 { month: 'Sep', students: 120, creators: 18, exchanges: 30 },
 { month: 'Oct', students: 240, creators: 35, exchanges: 85 },
 { month: 'Nov', students: 480, creators: 72, exchanges: 190 },
 { month: 'Dec', students: 820, creators: 115, exchanges: 340 },
 { month: 'Jan', students: 1350, creators: 190, exchanges: 620 },
 { month: 'Feb', students: 1980, creators: 280, exchanges: 950 },
 ];

 const creditFlowData = [
 { day: 'Mon', issued: 450, earned: 380, spent: 320 },
 { day: 'Tue', issued: 520, earned: 410, spent: 390 },
 { day: 'Wed', issued: 610, earned: 540, spent: 480 },
 { day: 'Thu', issued: 480, earned: 490, spent: 440 },
 { day: 'Fri', issued: 750, earned: 690, spent: 630 },
 { day: 'Sat', issued: 920, earned: 840, spent: 780 },
 { day: 'Sun', issued: 880, earned: 810, spent: 740 },
 ];

 const contentDistributionData = [
 { name: 'Programming', count: 18, color: '#4f46e5' },
 { name: 'Web & FullStack', count: 24, color: '#0284c7' },
 { name: 'DSA & Algos', count: 15, color: '#10b981' },
 { name: 'AI & Data Science', count: 12, color: '#f59e0b' },
 { name: 'Design & UI/UX', count: 9, color: '#ec4899' },
 ];

 const skillGapData = managedSkills.slice(0, 5).map((sk) => ({
 name: sk.name,
 LearnersDemand: sk.demandCount || 400,
 TeachersSupply: sk.supplyCount || 200,
 Gap: (sk.demandCount || 400) - (sk.supplyCount || 200),
 }));

 const quickShortcuts: { label: string; icon: React.ElementType; tab: AdminTab; color: string; desc: string }[] = [
 { label: 'User Directory', icon: Users, tab: 'users', color: 'text-indigo-600 bg-indigo-50 border-indigo-200', desc: `${totalUsers} registered students` },
 { label: 'Curriculum & Gaps', icon: Sparkles, tab: 'skills', color: 'text-indigo-600 bg-indigo-50 border-indigo-200', desc: `${managedSkills.length} managed skills` },
 { label: 'Course Approvals', icon: Video, tab: 'content', color: 'text-amber-600 bg-amber-50 border-amber-200', desc: `${pendingCourses.length} pending reviews` },
 { label: 'Flagged Content', icon: ShieldAlert, tab: 'reports', color: 'text-rose-600 bg-rose-50 border-rose-200', desc: `${openReports} open reports` },
 { label: 'Dispute Mediation', icon: Scale, tab: 'classes', color: 'text-purple-600 bg-purple-50 border-purple-200', desc: `${openDisputes} active escrow cases` },
 { label: 'Credit Treasury', icon: Coins, tab: 'credits', color: 'text-emerald-600 bg-emerald-50 border-emerald-200', desc: `🪙 ${totalCreditsCirculating} circulating` },
 { label: 'Campus Broadcast', icon: Megaphone, tab: 'announcements', color: 'text-sky-600 bg-sky-50 border-sky-200', desc: 'Publish announcements' },
 { label: 'Audit Trail', icon: FileText, tab: 'audit-logs', color: 'text-slate-600 bg-slate-100 border-slate-200', desc: 'Immutable compliance log' },
 ];

 return (
 <div className="space-y-6 pb-12 animate-in fade-in duration-200">
 {/* Header Banner - Light & Inspiring */}
 <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-sm">
 <div className="absolute right-0 top-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
 <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
 <div>
 <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-indigo-50 text-xs font-bold uppercase tracking-wider mb-3">
 <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
 Executive Operations & Platform Governance
 </div>
 <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
 SkillSwap Administration Hub
 </h1>
 <p className="text-indigo-100 text-xs sm:text-sm mt-1.5 max-w-2xl leading-relaxed">
 Supervise student credential verification, peer course quality assurance, dispute mediation, and credit ledger flow across all connected engineering colleges.
 </p>
 </div>

 <div className="flex flex-wrap items-center gap-3">
 <button
 onClick={() => onNavigateTab('content')}
 className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-xs text-xs font-bold text-white transition flex items-center gap-2 border border-white/20 cursor-pointer shadow-xs"
 >
 <Video className="w-4 h-4 text-amber-200" />
 Review Courses ({pendingCourses.length})
 </button>
 <button
 onClick={() => onNavigateTab('reports')}
 className="px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-xs font-bold text-white transition flex items-center gap-2 shadow-md shadow-rose-900/20 cursor-pointer"
 >
 <ShieldAlert className="w-4 h-4" />
 Flagged Reports ({openReports})
 </button>
 </div>
 </div>
 </div>

 {/* Urgent Action Alerts */}
 {(pendingCourses.length > 0 || openDisputes > 0 || highRiskFraud > 0 || openReports > 0) && (
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
 {pendingCourses.length > 0 && (
 <div
 onClick={() => onNavigateTab('content')}
 className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-center justify-between cursor-pointer hover:shadow-md hover:border-amber-300 transition group"
 >
 <div className="flex items-center gap-3">
 <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800">
 <Video className="w-5 h-5" />
 </div>
 <div>
 <h4 className="text-xs font-bold text-amber-900">
 {pendingCourses.length} Courses Awaiting Approval
 </h4>
 <p className="text-[11px] text-amber-700">
 Curriculum & video quality review
 </p>
 </div>
 </div>
 <ArrowUpRight className="w-4 h-4 text-amber-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
 </div>
 )}

 {openReports > 0 && (
 <div
 onClick={() => onNavigateTab('reports')}
 className="bg-rose-50 border border-rose-200 p-4 rounded-2xl flex items-center justify-between cursor-pointer hover:shadow-md hover:border-rose-300 transition group"
 >
 <div className="flex items-center gap-3">
 <div className="p-2.5 rounded-xl bg-rose-100 text-rose-800">
 <ShieldAlert className="w-5 h-5" />
 </div>
 <div>
 <h4 className="text-xs font-bold text-rose-900">
 {openReports} Flagged Content Reports
 </h4>
 <p className="text-[11px] text-rose-700">
 Triage abuse, harassment & refunds
 </p>
 </div>
 </div>
 <ArrowUpRight className="w-4 h-4 text-rose-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
 </div>
 )}

 {openDisputes > 0 && (
 <div
 onClick={() => onNavigateTab('classes')}
 className="bg-purple-50 border border-purple-200 p-4 rounded-2xl flex items-center justify-between cursor-pointer hover:shadow-md hover:border-purple-300 transition group"
 >
 <div className="flex items-center gap-3">
 <div className="p-2.5 rounded-xl bg-purple-100 text-purple-800">
 <Scale className="w-5 h-5" />
 </div>
 <div>
 <h4 className="text-xs font-bold text-purple-900">
 {openDisputes} Class Dispute Cases Open
 </h4>
 <p className="text-[11px] text-purple-700">
 Learner vs Teacher escrow mediation
 </p>
 </div>
 </div>
 <ArrowUpRight className="w-4 h-4 text-purple-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
 </div>
 )}
 </div>
 )}

 {/* KPI Category Cards */}
 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
 {/* Users KPI */}
 <div
 onClick={() => onNavigateTab('users')}
 className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:border-indigo-300 hover:shadow-md transition cursor-pointer group"
 >
 <div className="flex items-center justify-between">
 <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Users</span>
 <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition">
 <Users className="w-4 h-4" />
 </div>
 </div>
 <div className="mt-2">
 <span className="text-3xl font-black text-slate-900">{totalUsers}</span>
 <span className="text-xs text-emerald-600 font-bold ml-2">↑ 24% this month</span>
 </div>
 <div className="mt-3 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-2.5">
 <span>Verified: <strong className="text-slate-800">{verifiedUsers}</strong></span>
 <span>Pending ID: <strong className="text-amber-600">{pendingVerification}</strong></span>
 </div>
 </div>

 {/* Learning Library KPI */}
 <div
 onClick={() => onNavigateTab('content')}
 className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:border-emerald-300 hover:shadow-md transition cursor-pointer group"
 >
 <div className="flex items-center justify-between">
 <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Course Library</span>
 <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition">
 <Video className="w-4 h-4" />
 </div>
 </div>
 <div className="mt-2">
 <span className="text-3xl font-black text-slate-900">{totalCourses}</span>
 <span className="text-xs text-slate-500 font-medium ml-2">({approvedCourses.length} Approved)</span>
 </div>
 <div className="mt-3 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-2.5">
 <span>Unlocks: <strong className="text-slate-800">{totalUnlocks}</strong></span>
 <span>Views: <strong className="text-slate-800">{totalViews}</strong></span>
 </div>
 </div>

 {/* Peer Classes KPI */}
 <div
 onClick={() => onNavigateTab('classes')}
 className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:border-purple-300 hover:shadow-md transition cursor-pointer group"
 >
 <div className="flex items-center justify-between">
 <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Classes & Swaps</span>
 <div className="p-2 rounded-xl bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition">
 <GraduationCap className="w-4 h-4" />
 </div>
 </div>
 <div className="mt-2">
 <span className="text-3xl font-black text-slate-900">{sessions.length}</span>
 <span className="text-xs text-emerald-600 font-bold ml-2">100% Match Rate</span>
 </div>
 <div className="mt-3 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-2.5">
 <span>Completed: <strong className="text-slate-800">{completedSessions}</strong></span>
 <span>Mutual Swaps: <strong className="text-purple-700">{mutualExchanges}</strong></span>
 </div>
 </div>

 {/* Credits Treasury KPI */}
 <div
 onClick={() => onNavigateTab('credits')}
 className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:border-amber-300 hover:shadow-md transition cursor-pointer group"
 >
 <div className="flex items-center justify-between">
 <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Credit Treasury</span>
 <div className="p-2 rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-500 group-hover:text-white transition">
 <Coins className="w-4 h-4" />
 </div>
 </div>
 <div className="mt-2">
 <span className="text-3xl font-black text-amber-600">
 🪙 {totalCreditsCirculating}
 </span>
 </div>
 <div className="mt-3 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100 pt-2.5">
 <span>Transactions: <strong className="text-slate-800">{transactions.length}</strong></span>
 <span>Escrow: <strong className="text-emerald-600 font-bold">100% Backed</strong></span>
 </div>
 </div>
 </div>

 {/* Quick Operational Shortcuts */}
 <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/90 shadow-xs">
 <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-3">
 Quick Management Navigation
 </h3>
 <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
 {quickShortcuts.map((item, idx) => {
 const Icon = item.icon;
 return (
 <button
 key={idx}
 onClick={() => onNavigateTab(item.tab)}
 className="p-3 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-indigo-300 hover:shadow-xs transition text-left cursor-pointer group"
 >
 <div className="flex items-center justify-between">
 <div className={`p-2 rounded-xl border ${item.color}`}>
 <Icon className="w-4 h-4" />
 </div>
 <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
 </div>
 <h4 className="text-xs font-bold text-slate-900 mt-2.5 group-hover:text-indigo-600 transition">
 {item.label}
 </h4>
 <p className="text-[10px] text-slate-500 mt-0.5 truncate">{item.desc}</p>
 </button>
 );
 })}
 </div>
 </div>

 {/* Analytics Charts Row 1: User Growth & Credit Flow */}
 <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
 {/* User Growth Chart */}
 <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
 <div className="flex items-center justify-between">
 <div>
 <h3 className="text-base font-bold text-slate-900">Campus User & Creator Adoption</h3>
 <p className="text-xs text-slate-500">Monthly student registrations vs content creator onboarding</p>
 </div>
 <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-100">
 +280% QoQ
 </span>
 </div>

 <div className="h-64 w-full">
 <ResponsiveContainer width="100%" height="100%">
 <AreaChart data={userGrowthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
 <defs>
 <linearGradient id="studentGrad" x1="0" y1="0" x2="0" y2="1">
 <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
 <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0} />
 </linearGradient>
 <linearGradient id="exchangeGrad" x1="0" y1="0" x2="0" y2="1">
 <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
 <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
 </linearGradient>
 </defs>
 <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
 <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#e2e8f0' }} />
 <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#e2e8f0' }} />
 <Tooltip
 contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', color: '#0f172a', fontSize: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
 />
 <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
 <Area type="monotone" dataKey="students" name="Active Students" stroke="#4f46e5" strokeWidth={2.5} fillOpacity={1} fill="url(#studentGrad)" />
 <Area type="monotone" dataKey="exchanges" name="Completed Skill Exchanges" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#exchangeGrad)" />
 </AreaChart>
 </ResponsiveContainer>
 </div>
 </div>

 {/* Credit Flow Chart */}
 <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
 <div className="flex items-center justify-between">
 <div>
 <h3 className="text-base font-bold text-slate-900">Credit Velocity & Escrow Volume</h3>
 <p className="text-xs text-slate-500">Weekly credits earned from teaching vs spent on unlocks</p>
 </div>
 <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
 Stable Economy
 </span>
 </div>

 <div className="h-64 w-full">
 <ResponsiveContainer width="100%" height="100%">
 <BarChart data={creditFlowData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
 <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
 <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#e2e8f0' }} />
 <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#e2e8f0' }} />
 <Tooltip
 contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', color: '#0f172a', fontSize: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
 />
 <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
 <Bar dataKey="earned" name="Credits Earned (Teaching)" fill="#10b981" radius={[6, 6, 0, 0]} />
 <Bar dataKey="spent" name="Credits Spent (Unlocking)" fill="#6366f1" radius={[6, 6, 0, 0]} />
 </BarChart>
 </ResponsiveContainer>
 </div>
 </div>
 </div>

 {/* Analytics Charts Row 2: Skill Gaps & Content Distribution */}
 <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
 {/* Skill Gap Matrix (2 Columns) */}
 <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
 <div className="flex items-center justify-between">
 <div>
 <h3 className="text-base font-bold text-slate-900">Campus Skill Supply vs Demand Gap</h3>
 <p className="text-xs text-slate-500">Calculated shortage: High learner demand with fewer available mentors</p>
 </div>
 <button
 onClick={() => onNavigateTab('skills')}
 className="text-xs text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-1 cursor-pointer"
 >
 Manage Curriculum <ArrowUpRight className="w-3.5 h-3.5" />
 </button>
 </div>

 <div className="h-60 w-full">
 <ResponsiveContainer width="100%" height="100%">
 <BarChart data={skillGapData} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
 <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
 <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#e2e8f0' }} />
 <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={{ stroke: '#e2e8f0' }} />
 <Tooltip
 contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', color: '#0f172a', fontSize: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
 />
 <Legend wrapperStyle={{ fontSize: '11px' }} />
 <Bar dataKey="LearnersDemand" name="Learner Demand" fill="#ef4444" radius={[0, 4, 4, 0]} />
 <Bar dataKey="TeachersSupply" name="Teacher Supply" fill="#3b82f6" radius={[0, 4, 4, 0]} />
 </BarChart>
 </ResponsiveContainer>
 </div>
 </div>

 {/* Content Categories Pie */}
 <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4 flex flex-col justify-between">
 <div>
 <h3 className="text-base font-bold text-slate-900">Content Category Share</h3>
 <p className="text-xs text-slate-500">Distribution of approved curriculum modules</p>
 </div>

 <div className="h-44 w-full">
 <ResponsiveContainer width="100%" height="100%">
 <PieChart>
 <Pie
 data={contentDistributionData}
 cx="50%"
 cy="50%"
 innerRadius={45}
 outerRadius={65}
 paddingAngle={4}
 dataKey="count"
 >
 {contentDistributionData.map((entry, index) => (
 <Cell key={`cell-${index}`} fill={entry.color} />
 ))}
 </Pie>
 <Tooltip
 contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', color: '#0f172a', fontSize: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
 />
 </PieChart>
 </ResponsiveContainer>
 </div>

 <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-100">
 {contentDistributionData.map((c) => (
 <div key={c.name} className="flex items-center gap-2">
 <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
 <span className="truncate text-slate-600">{c.name}</span>
 </div>
 ))}
 </div>
 </div>
 </div>

 {/* Moderation Queues Summary */}
 <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
 <div className="p-6 border-b border-slate-100 flex items-center justify-between">
 <div>
 <h3 className="text-base font-bold text-slate-900">Active Moderation & Support Streams</h3>
 <p className="text-xs text-slate-500">Real-time resolution workflows requiring admin action</p>
 </div>
 <div className="flex items-center gap-2">
 <button
 onClick={() => onNavigateTab('reports')}
 className="px-3.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-xs font-bold text-indigo-700 transition cursor-pointer border border-indigo-100"
 >
 View Flagged Reports ({openReports})
 </button>
 </div>
 </div>

 <div className="grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-100">
 {/* Pending Courses Stream */}
 <div className="p-5 space-y-3">
 <div className="flex items-center justify-between">
 <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
 <Video className="w-4 h-4 text-amber-500" />
 Course Reviews
 </span>
 <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold border border-amber-100">
 {pendingCourses.length} pending
 </span>
 </div>
 {pendingCourses.length > 0 ? (
 <div className="space-y-2">
 {pendingCourses.slice(0, 2).map((c) => (
 <div
 key={c.id}
 onClick={() => onNavigateTab('content')}
 className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:bg-indigo-50/60 hover:border-indigo-200 transition cursor-pointer"
 >
 <p className="text-xs font-bold text-slate-900 truncate">{c.title}</p>
 <p className="text-[10px] text-slate-500 truncate">By {c.creatorName} ({c.creatorCollege})</p>
 </div>
 ))}
 </div>
 ) : (
 <p className="text-xs text-slate-400 italic py-2">No courses waiting in queue</p>
 )}
 </div>

 {/* Open Reports Stream */}
 <div className="p-5 space-y-3">
 <div className="flex items-center justify-between">
 <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
 <ShieldAlert className="w-4 h-4 text-rose-500" />
 Flagged Reports
 </span>
 <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-xs font-bold border border-rose-100">
 {openReports} active
 </span>
 </div>
 {reports.slice(0, 2).map((r) => (
 <div
 key={r.id}
 onClick={() => onNavigateTab('reports')}
 className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:bg-rose-50/60 hover:border-rose-200 transition cursor-pointer"
 >
 <div className="flex items-center justify-between text-[10px]">
 <span className="font-bold text-rose-600 uppercase">{r.targetType}</span>
 <span className="text-slate-400">{r.status}</span>
 </div>
 <p className="text-xs font-semibold text-slate-900 truncate mt-0.5">{r.reason}</p>
 </div>
 ))}
 </div>

 {/* Class Disputes Stream */}
 <div className="p-5 space-y-3">
 <div className="flex items-center justify-between">
 <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
 <Scale className="w-4 h-4 text-purple-500" />
 Class Disputes
 </span>
 <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 text-xs font-bold border border-purple-100">
 {openDisputes} open
 </span>
 </div>
 {disputes.slice(0, 2).map((d) => (
 <div
 key={d.id}
 onClick={() => onNavigateTab('classes')}
 className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:bg-purple-50/60 hover:border-purple-200 transition cursor-pointer"
 >
 <p className="text-xs font-bold text-slate-900 truncate">{d.sessionTitle}</p>
 <p className="text-[10px] text-slate-500">{d.credits} credits in escrow</p>
 </div>
 ))}
 </div>

 {/* Support Tickets Stream */}
 <div className="p-5 space-y-3">
 <div className="flex items-center justify-between">
 <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
 <Headphones className="w-4 h-4 text-emerald-500" />
 Helpdesk Tickets
 </span>
 <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
 {openTickets} open
 </span>
 </div>
 {tickets.slice(0, 2).map((t) => (
 <div
 key={t.id}
 onClick={() => onNavigateTab('support')}
 className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:bg-emerald-50/60 hover:border-emerald-200 transition cursor-pointer"
 >
 <p className="text-xs font-bold text-slate-900 truncate">{t.subject}</p>
 <p className="text-[10px] text-slate-500">From {t.userName} ({t.category})</p>
 </div>
 ))}
 </div>
 </div>
 </div>
 </div>
 );
};
