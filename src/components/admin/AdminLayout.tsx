import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { canAccessRoute, hasPermission, ROLE_PERMISSIONS } from '../../services/adminPermissions';
import { AdminRole, UserRole } from '../../types';
import {
 LayoutDashboard,
 Users,
 Sparkles,
 Video,
 GraduationCap,
 Coins,
 Code,
 ShieldAlert,
 Star,
 Headphones,
 Megaphone,
 Settings,
 FileText,
 Activity,
 ArrowLeft,
 Shield,
 LogOut,
 ChevronRight,
 Menu,
 X,
 UserCheck,
} from 'lucide-react';
import { AdminAccessDenied } from './AdminAccessDenied';

// Subviews
import { AdminDashboardView } from './AdminDashboardView';
import { AdminUsersView } from './AdminUsersView';
import { AdminSkillsView } from './AdminSkillsView';
import { AdminContentView } from './AdminContentView';
import { AdminClassesView } from './AdminClassesView';
import { AdminCreditsView } from './AdminCreditsView';
import { AdminChallengesView } from './AdminChallengesView';
import { AdminReportsView } from './AdminReportsView';
import { AdminReviewsView } from './AdminReviewsView';
import { AdminSupportView } from './AdminSupportView';
import { AdminAnnouncementsView } from './AdminAnnouncementsView';
import { AdminSettingsView } from './AdminSettingsView';
import { AdminAuditLogsView } from './AdminAuditLogsView';
import { AdminSystemHealthView } from './AdminSystemHealthView';

export type AdminTab =
 | 'dashboard'
 | 'users'
 | 'skills'
 | 'content'
 | 'classes'
 | 'credits'
 | 'challenges'
 | 'reports'
 | 'reviews'
 | 'support'
 | 'announcements'
 | 'settings'
 | 'audit-logs'
 | 'health';

interface AdminLayoutProps {
 currentTab: AdminTab;
 onSelectTab: (tab: AdminTab) => void;
 onExitAdmin: () => void;
}

interface NavItem {
 id: AdminTab;
 label: string;
 icon: React.ElementType;
 badge?: number;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ currentTab, onSelectTab, onExitAdmin }) => {
 const { currentUser, setCurrentUser, users, showToast } = useApp();
 const [mobileNavOpen, setMobileNavOpen] = useState(false);

 const adminRole: AdminRole | undefined = currentUser.adminRole || (currentUser.role === 'admin' ? 'admin' : undefined);

 // If user is regular user with no admin role, deny access entirely
 if (!adminRole || currentUser.role !== 'admin') {
 return <AdminAccessDenied requiredRole="admin" onBackToHome={onExitAdmin} />;
 }

 // Check if current tab is permitted for user's role
 const isTabPermitted = canAccessRoute(adminRole, currentTab);

 const navGroups: { title: string; items: NavItem[] }[] = [
 {
 title: 'Overview & Users',
 items: [
 { id: 'dashboard', label: 'Analytics Dashboard', icon: LayoutDashboard },
 { id: 'users', label: 'User Directory & Roles', icon: Users },
 { id: 'skills', label: 'Skill Taxonomy & Gaps', icon: Sparkles },
 ],
 },
 {
 title: 'Content & Classes',
 items: [
 { id: 'content', label: 'Course Moderation', icon: Video },
 { id: 'classes', label: 'Peer Classes & Disputes', icon: GraduationCap },
 { id: 'challenges', label: 'Coding Challenges', icon: Code },
 ],
 },
 {
 title: 'Economy & Trust',
 items: [
 { id: 'credits', label: 'Credit Treasury & Fraud', icon: Coins },
 { id: 'reports', label: 'Flagged Content & Triage', icon: ShieldAlert },
 { id: 'reviews', label: 'Review Moderation', icon: Star },
 { id: 'support', label: 'Helpdesk Tickets', icon: Headphones },
 ],
 },
 {
 title: 'Platform Governance',
 items: [
 { id: 'announcements', label: 'Campus Broadcasts', icon: Megaphone },
 { id: 'settings', label: 'Platform Settings', icon: Settings },
 { id: 'audit-logs', label: 'Audit Trail & Compliance', icon: FileText },
 { id: 'health', label: 'Infrastructure Health', icon: Activity },
 ],
 },
 ];

 // Helper to update admin role if needed
 const handleSwitchAdminRole = (newRole: AdminRole) => {
 const updatedUser = {
 ...currentUser,
 role: 'admin' as UserRole,
 adminRole: newRole,
 };
 setCurrentUser(updatedUser);
 showToast({
 type: 'success',
 title: 'Admin Role Updated',
 message: `Active session role set to: ${newRole}`,
 });
 };

 return (
 <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col md:flex-row font-sans antialiased">
 {/* Mobile Top Bar */}
 <div className="md:hidden flex items-center justify-between p-4 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 text-white border-b border-indigo-900/60 shadow-md">
 <div className="flex items-center gap-2">
 <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-black text-sm shadow-md shadow-indigo-600/30">
 SS
 </div>
 <div>
 <span className="font-black text-sm block text-white">SkillSwap Admin</span>
 <span className="text-[10px] text-indigo-300 font-mono font-medium">{adminRole}</span>
 </div>
 </div>
 <button
 onClick={() => setMobileNavOpen(!mobileNavOpen)}
 className="p-2 rounded-xl text-indigo-200 hover:text-white hover:bg-white/10 transition"
 >
 {mobileNavOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
 </button>
 </div>

 {/* Sidebar */}
 <aside
 className={`fixed md:sticky top-0 z-40 h-screen w-72 bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900 text-slate-200 border-r border-indigo-900/60 p-4 flex flex-col justify-between transition-transform duration-200 shadow-xl ${
 mobileNavOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
 }`}
 >
 <div className="space-y-5 overflow-y-auto pr-1">
 {/* Admin Header */}
 <div className="flex items-center justify-between px-2 pt-1 pb-1">
 <div className="flex items-center gap-2.5">
 <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-black shadow-md shadow-indigo-600/30">
 <Shield className="w-5 h-5 text-white" />
 </div>
 <div>
 <h1 className="font-black text-sm text-white tracking-tight">
 SkillSwap
 </h1>
 <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-400/30">
 Admin Panel
 </span>
 </div>
 </div>

 <button
 onClick={onExitAdmin}
 title="Return to Student Platform"
 className="p-2 rounded-xl text-indigo-300/80 hover:text-white hover:bg-white/10 transition"
 >
 <ArrowLeft className="w-4 h-4" />
 </button>
 </div>

 {/* Navigation Groups */}
 <nav className="space-y-4">
 {navGroups.map((group, gIdx) => {
 // Filter out items that the current admin role has zero permission for
 const visibleItems = group.items.filter((item) => canAccessRoute(adminRole, item.id));
 if (visibleItems.length === 0) return null;

 return (
 <div key={gIdx} className="space-y-1">
 <h3 className="px-3 text-[10px] font-bold uppercase tracking-wider text-indigo-300/50">
 {group.title}
 </h3>
 <div className="space-y-0.5">
 {visibleItems.map((item) => {
 const Icon = item.icon;
 const isActive = currentTab === item.id;

 return (
 <button
 key={item.id}
 onClick={() => {
 onSelectTab(item.id);
 setMobileNavOpen(false);
 }}
 className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
 isActive
 ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/30 border border-indigo-400/40'
 : 'text-indigo-200/70 hover:bg-white/10 hover:text-white'
 }`}
 >
 <div className="flex items-center gap-2.5">
 <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-indigo-300'}`} />
 <span>{item.label}</span>
 </div>
 </button>
 );
 })}
 </div>
 </div>
 );
 })}
 </nav>
 </div>

 {/* Footer: Operator Card */}
 <div className="pt-3 border-t border-indigo-900/60 space-y-2.5">
 <div className="p-3 rounded-2xl bg-slate-900/80 border border-indigo-800/60 space-y-2">
 <div className="flex items-center justify-between">
 <span className="text-[10px] font-bold uppercase text-indigo-300/70">Active Admin</span>
 <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
 {adminRole}
 </span>
 </div>
 <div className="flex items-center gap-2">
 <img
 src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
 alt={currentUser.name}
 className="w-7 h-7 rounded-lg object-cover border border-indigo-400/30"
 />
 <div className="truncate">
 <span className="font-bold text-xs text-white block truncate">{currentUser.name}</span>
 <span className="text-[10px] text-indigo-300/70 block truncate">{currentUser.email}</span>
 </div>
 </div>
 </div>

 <button
 onClick={onExitAdmin}
 className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-indigo-700/50 text-indigo-100 text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
 >
 <ArrowLeft className="w-3.5 h-3.5" /> Back to Platform
 </button>
 </div>
 </aside>

 {/* Main Content Area */}
 <div className="flex-1 min-w-0 flex flex-col justify-between overflow-x-hidden">
 <main className="p-4 sm:p-6 md:p-8 lg:p-10 max-w-7xl w-full mx-auto flex-1">
 {/* Breadcrumb & Top Bar */}
 <div className="flex items-center justify-between pb-5 mb-6 border-b border-slate-200">
 <div className="flex items-center gap-2 text-xs text-slate-500">
 <span className="hover:text-indigo-600 cursor-pointer font-semibold transition-colors" onClick={() => onSelectTab('dashboard')}>Admin</span>
 <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
 <span className="font-bold text-slate-900 capitalize">{currentTab.replace('-', ' ')}</span>
 </div>

 <div className="flex items-center gap-2">
 <span className="text-xs text-slate-500 hidden sm:inline">Permission Role:</span>
 <span className="text-xs font-bold px-2 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 font-mono">
 {adminRole}
 </span>
 </div>
 </div>

 {/* View Switcher with Permission Boundary Enforcement */}
 {!isTabPermitted ? (
 <AdminAccessDenied
 requiredRole="admin"
 onBackToHome={() => onSelectTab('dashboard')}
 />
 ) : (
 <>
 {currentTab === 'dashboard' && <AdminDashboardView onNavigateTab={onSelectTab} />}
 {currentTab === 'users' && <AdminUsersView />}
 {currentTab === 'skills' && <AdminSkillsView />}
 {currentTab === 'content' && <AdminContentView />}
 {currentTab === 'classes' && <AdminClassesView />}
 {currentTab === 'credits' && <AdminCreditsView />}
 {currentTab === 'challenges' && <AdminChallengesView />}
 {currentTab === 'reports' && <AdminReportsView />}
 {currentTab === 'reviews' && <AdminReviewsView />}
 {currentTab === 'support' && <AdminSupportView />}
 {currentTab === 'announcements' && <AdminAnnouncementsView />}
 {currentTab === 'settings' && <AdminSettingsView />}
 {currentTab === 'audit-logs' && <AdminAuditLogsView />}
 {currentTab === 'health' && <AdminSystemHealthView />}
 </>
 )}
 </main>

 {/* Rich Unified Admin Footer */}
 <footer className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 border-t border-indigo-900/60 px-6 sm:px-8 py-5 text-slate-300 shrink-0">
 <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
 <div className="flex items-center gap-3 text-xs font-medium text-indigo-200/80">
 <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-500/20 animate-pulse" />
 <span className="font-semibold text-white">SkillSwap Administration Node</span>
 <span className="text-indigo-700 hidden sm:inline">•</span>
 <span className="text-indigo-300 hidden sm:inline">Role: {adminRole}</span>
 </div>
 <p className="text-[11px] text-indigo-200/50 tracking-wider font-semibold uppercase">
 &copy; 2026 SkillSwap • Internal Admin & Governance Console
 </p>
 </div>
 </footer>
 </div>
 </div>
 );
};
