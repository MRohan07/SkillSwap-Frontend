import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { User, UserRole, AdminRole } from '../../types';
import {
 Users,
 Search,
 Filter,
 CheckCircle2,
 XCircle,
 ShieldCheck,
 ShieldAlert,
 UserX,
 UserCheck,
 MoreVertical,
 Edit,
 Eye,
 Trash2,
 Coins,
 GraduationCap,
 Sparkles,
 Lock,
 Unlock,
 AlertTriangle,
 Building2,
 Mail,
 Calendar,
 X,
 BadgeCheck,
} from 'lucide-react';
import { ConfirmationModal } from './ConfirmationModal';
import { hasPermission, ADMIN_ROLE_DETAILS } from '../../services/adminPermissions';

export const AdminUsersView: React.FC = () => {
 const { users, currentUser, adminUserAction, adminAdjustCredits, refreshAppData, showToast } = useApp();

 const [activeSubTab, setActiveSubTab] = useState<'ALL' | 'VERIFICATION' | 'SUSPENDED' | 'ROLES'>('ALL');
 const [searchQuery, setSearchQuery] = useState('');
 const [roleFilter, setRoleFilter] = useState<'ALL' | 'user' | 'admin'>('ALL');
 const [statusFilter, setStatusFilter] = useState<'ALL' | 'active' | 'suspended'>('ALL');

 // Modals & Details
 const [selectedUser, setSelectedUser] = useState<User | null>(null);
 const [userToSuspend, setUserToSuspend] = useState<User | null>(null);
 const [userToDelete, setUserToDelete] = useState<User | null>(null);
 const [userToAdjustCredits, setUserToAdjustCredits] = useState<User | null>(null);
 const [adjustAmount, setAdjustAmount] = useState<number>(10);
 const [userToChangeRole, setUserToChangeRole] = useState<User | null>(null);
 const [newSelectedRole, setNewSelectedRole] = useState<'user' | 'admin'>('user');

 const isAdmin = currentUser?.role === 'admin';

 // Filtered Users
 const filteredUsers = users.filter((u) => {
 if (activeSubTab === 'VERIFICATION') {
 if (u.verificationStatus !== 'Pending' && u.verified) return false;
 }
 if (activeSubTab === 'SUSPENDED') {
 if (u.status !== 'suspended') return false;
 }
 if (activeSubTab === 'ROLES') {
 if (u.role !== 'admin') return false;
 }

 if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
 if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;

 if (searchQuery.trim()) {
 const q = searchQuery.toLowerCase();
 return (
 cIncludes(u.name, q) ||
 cIncludes(u.username, q) ||
 cIncludes(u.email, q) ||
 cIncludes(u.college, q) ||
 (u.teachSkills && u.teachSkills.some((s) => cIncludes(s, q)))
 );
 }
 return true;
 });

 function cIncludes(str: string | undefined, query: string): boolean {
 return !!str && str.toLowerCase().includes(query);
 }

 const pendingVerificationsCount = users.filter((u) => u.verificationStatus === 'Pending' || (!u.verified && u.status === 'active')).length;
 const suspendedCount = users.filter((u) => u.status === 'suspended').length;
 const adminStaffCount = users.filter((u) => u.role === 'admin').length;

 const handleVerify = async (user: User, status: 'Verified' | 'Rejected') => {
 await adminUserAction(user.id, 'verify');
 };

 const handleConfirmSuspend = async (reason?: string) => {
 if (!userToSuspend) return;
 await adminUserAction(userToSuspend.id, 'suspend', reason || 'Administrative suspension');
 setUserToSuspend(null);
 };

 const handleUnsuspend = async (user: User) => {
 await adminUserAction(user.id, 'restore');
 };

 const handleConfirmDelete = async () => {
 if (!userToDelete) return;
 await adminUserAction(userToDelete.id, 'delete', 'Purged by Admin');
 setUserToDelete(null);
 };

 const handleConfirmCreditAdjustment = async (reason?: string) => {
 if (!userToAdjustCredits) return;
 await adminAdjustCredits({
 userId: userToAdjustCredits.id,
 amount: adjustAmount,
 reason: reason || 'Administrative Credit Adjustment',
 });
 setUserToAdjustCredits(null);
 };

 const handleConfirmRoleChange = async () => {
 if (!userToChangeRole) return;
 showToast({
 type: 'info',
 title: 'Platform Role Notice',
 message: 'Admin authorization is restricted to designated administrator accounts.',
 });
 setUserToChangeRole(null);
 };

 return (
 <div className="space-y-6 animate-in fade-in duration-200">
 {/* Header */}
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
 <div>
 <h2 className="text-xl sm:text-2xl font-black text-slate-900 ">
 User Management & Identity Verification
 </h2>
 <p className="text-xs sm:text-sm text-slate-500 mt-1">
 Manage student registrations, verify university credentials, moderate bad actors, and configure staff roles.
 </p>
 </div>
 </div>

 {/* Sub-Tabs */}
 <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
 {[
 { id: 'ALL', label: `All Users (${users.length})` },
 { id: 'VERIFICATION', label: `ID Verification Queue (${pendingVerificationsCount})`, highlight: pendingVerificationsCount > 0 },
 { id: 'SUSPENDED', label: `Suspended Users (${suspendedCount})` },
 { id: 'ROLES', label: `Governance & Admin Staff (${adminStaffCount})` },
 ].map((tab) => (
 <button
 key={tab.id}
 onClick={() => setActiveSubTab(tab.id as any)}
 className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-2 ${
 activeSubTab === tab.id
 ? 'bg-slate-900 text-white shadow-xs'
 : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 '
 }`}
 >
 {tab.label}
 {tab.highlight && <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />}
 </button>
 ))}
 </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by student name, @username, university email, college, or taught skills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 font-medium focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-hidden transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as any)}
            className="text-xs px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-semibold focus:bg-white focus:border-indigo-500 focus:outline-hidden"
          >
            <option value="ALL">All Roles</option>
            <option value="student">Student</option>
            <option value="creator">Creator / Mentor</option>
            <option value="admin">Admin Staff</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="text-xs px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-semibold focus:bg-white focus:border-indigo-500 focus:outline-hidden"
          >
 <option value="ALL">All Statuses</option>
 <option value="active">Active Only</option>
 <option value="suspended">Suspended Only</option>
 </select>
 </div>
 </div>

 {/* Users Table */}
 <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
 <div className="overflow-x-auto">
 <table className="w-full text-left border-collapse text-xs">
 <thead>
 <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
 <th className="py-3.5 px-4">Student / User</th>
 <th className="py-3.5 px-4">Campus & Degree</th>
 <th className="py-3.5 px-4">Role & Clearance</th>
 <th className="py-3.5 px-4">Wallet Balance</th>
 <th className="py-3.5 px-4">Reputation</th>
 <th className="py-3.5 px-4">ID Verification</th>
 <th className="py-3.5 px-4">Status</th>
 <th className="py-3.5 px-4 text-right">Actions</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-slate-100 font-medium">
 {filteredUsers.length === 0 ? (
 <tr>
 <td colSpan={8} className="py-12 text-center text-slate-400">
 No users matching your filters or search criteria.
 </td>
 </tr>
 ) : (
 filteredUsers.map((u) => {
 const adminBadge = u.adminRole ? ADMIN_ROLE_DETAILS[u.adminRole] : null;

 return (
 <tr key={u.id} className="hover:bg-slate-50/80 transition">
 {/* User Column */}
 <td className="py-3.5 px-4">
 <div className="flex items-center gap-3">
 <img
 src={u.avatar}
 alt={u.name}
 className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-200 "
 />
 <div>
 <div className="flex items-center gap-1.5">
 <span className="font-bold text-slate-900 ">{u.name}</span>
 {u.verified && <BadgeCheck className="w-3.5 h-3.5 text-indigo-600 fill-indigo-100" />}
 </div>
 <span className="text-[11px] text-slate-400">@{u.username} • {u.email}</span>
 </div>
 </div>
 </td>

 {/* Campus & Degree */}
 <td className="py-3.5 px-4">
 <p className="text-slate-800 font-semibold truncate max-w-[180px]">
 {u.college}
 </p>
 <p className="text-[10px] text-slate-400">{u.course} ({u.year})</p>
 </td>

 {/* Role & Clearance */}
 <td className="py-3.5 px-4">
 {adminBadge ? (
 <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border ${adminBadge.badgeColor}`}>
 <ShieldCheck className="w-3 h-3" />
 {adminBadge.label}
 </span>
 ) : (
 <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[10px] font-bold uppercase">
 {u.role}
 </span>
 )}
 </td>

 {/* Wallet Balance */}
 <td className="py-3.5 px-4">
 <div className="flex items-center gap-1 font-bold text-amber-600 ">
 <Coins className="w-3.5 h-3.5" />
 <span>{u.credits}</span>
 </div>
 </td>

 {/* Reputation */}
 <td className="py-3.5 px-4">
 <div className="flex items-center gap-1 text-slate-800 ">
 <span className="text-amber-500 font-bold">★</span>
 <span>{u.rating}</span>
 <span className="text-slate-400 text-[10px]">({u.reviewCount})</span>
 </div>
 </td>

 {/* ID Verification */}
 <td className="py-3.5 px-4">
 {u.verified ? (
 <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-[11px]">
 <CheckCircle2 className="w-3.5 h-3.5" /> Verified
 </span>
 ) : u.verificationStatus === 'Pending' ? (
 <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-bold text-[10px]">
 Pending Review
 </span>
 ) : (
 <span className="text-slate-400 text-[11px]">Unverified</span>
 )}
 </td>

 {/* Status */}
 <td className="py-3.5 px-4">
 <span
 className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
 u.status === 'active'
 ? 'bg-emerald-50 text-emerald-700 '
 : 'bg-rose-50 text-rose-700 '
 }`}
 >
 {u.status}
 </span>
 </td>

 {/* Actions */}
 <td className="py-3.5 px-4 text-right">
 <div className="flex items-center justify-end gap-1">
 <button
 onClick={() => setSelectedUser(u)}
 title="Inspect User Dossier"
 className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition"
 >
 <Eye className="w-4 h-4" />
 </button>

 {/* Quick ID Verify Buttons */}
 {!u.verified && (
 <button
 onClick={() => handleVerify(u, 'Verified')}
 title="Approve College ID"
 className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition"
 >
 <CheckCircle2 className="w-4 h-4" />
 </button>
 )}

 {/* Credit Adjustment shortcut */}
 {canAdjustCredits && (
 <button
 onClick={() => {
 setUserToAdjustCredits(u);
 setAdjustAmount(10);
 }}
 title="Adjust Wallet Credits"
 className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 transition"
 >
 <Coins className="w-4 h-4" />
 </button>
 )}

 {/* Role Assignment (Super Admin) */}
 {isSuperAdmin && (
 <button
 onClick={() => {
 setUserToChangeRole(u);
 setNewSelectedRole(u.adminRole || u.role);
 }}
 title="Assign Admin Roles"
 className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 transition"
 >
 <ShieldCheck className="w-4 h-4" />
 </button>
 )}

 {/* Suspend / Unsuspend */}
 {u.status === 'active' ? (
 <button
 onClick={() => setUserToSuspend(u)}
 title="Suspend User Access"
 className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition"
 >
 <UserX className="w-4 h-4" />
 </button>
 ) : (
 <button
 onClick={() => handleUnsuspend(u)}
 title="Reactivate Account"
 className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition"
 >
 <UserCheck className="w-4 h-4" />
 </button>
 )}

 {/* Delete permanently */}
 {isSuperAdmin && (
 <button
 onClick={() => setUserToDelete(u)}
 title="Permanently Purge"
 className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 transition"
 >
 <Trash2 className="w-4 h-4" />
 </button>
 )}
 </div>
 </td>
 </tr>
 );
 })
 )}
 </tbody>
 </table>
 </div>
 </div>

 {/* User Details Slide-over / Modal */}
 {selectedUser && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
 <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[90vh] overflow-y-auto">
 <div className="flex items-start justify-between">
 <div className="flex items-center gap-4">
 <img
 src={selectedUser.avatar}
 alt={selectedUser.name}
 className="w-16 h-16 rounded-2xl object-cover ring-2 ring-indigo-500/30"
 />
 <div>
 <div className="flex items-center gap-2">
 <h3 className="text-xl font-black text-slate-900 ">{selectedUser.name}</h3>
 {selectedUser.verified && <BadgeCheck className="w-5 h-5 text-indigo-600" />}
 </div>
 <p className="text-xs text-slate-500">@{selectedUser.username} • {selectedUser.email}</p>
 <p className="text-xs font-semibold text-indigo-600 mt-0.5">
 {selectedUser.badgeTitle || 'Student Member'}
 </p>
 </div>
 </div>
 <button
 onClick={() => setSelectedUser(null)}
 className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 "
 >
 <X className="w-5 h-5" />
 </button>
 </div>

 {/* Quick Stats Grid */}
 <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
 <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
 <span className="text-[10px] font-bold uppercase text-slate-400">Wallet</span>
 <p className="text-base font-black text-amber-600">🪙 {selectedUser.credits}</p>
 </div>
 <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
 <span className="text-[10px] font-bold uppercase text-slate-400">Rating</span>
 <p className="text-base font-black text-slate-900 ">★ {selectedUser.rating} ({selectedUser.reviewCount})</p>
 </div>
 <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
 <span className="text-[10px] font-bold uppercase text-slate-400">Teaching</span>
 <p className="text-base font-black text-indigo-600">{selectedUser.teachingHours} hrs</p>
 </div>
 <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
 <span className="text-[10px] font-bold uppercase text-slate-400">Joined</span>
 <p className="text-xs font-bold text-slate-700 ">{selectedUser.joinedDate}</p>
 </div>
 </div>

 {/* University & Degree Details */}
 <div className="space-y-2 text-xs">
 <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
 University Credential Record
 </h4>
 <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
 <div className="flex justify-between">
 <span className="text-slate-500">Institution:</span>
 <span className="font-bold text-slate-900 ">{selectedUser.college}</span>
 </div>
 <div className="flex justify-between">
 <span className="text-slate-500">Academic Program:</span>
 <span className="font-semibold text-slate-800 ">{selectedUser.course} ({selectedUser.year})</span>
 </div>
 <div className="flex justify-between">
 <span className="text-slate-500">Learning Mode:</span>
 <span className="font-semibold text-slate-800 ">{selectedUser.learningMode}</span>
 </div>
 {selectedUser.suspendedReason && (
 <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 ">
 <strong>Suspension Reason:</strong> {selectedUser.suspendedReason}
 </div>
 )}
 </div>
 </div>

 {/* Skills & Bio */}
 <div className="space-y-3 text-xs">
 <div>
 <span className="font-bold text-slate-700 block mb-1">Teaching Skills:</span>
 <div className="flex flex-wrap gap-1.5">
 {selectedUser.teachSkills.map((s) => (
 <span key={s} className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-semibold text-[11px]">
 {s}
 </span>
 ))}
 </div>
 </div>

 <div>
 <span className="font-bold text-slate-700 block mb-1">Learning Skills:</span>
 <div className="flex flex-wrap gap-1.5">
 {selectedUser.learnSkills.map((s) => (
 <span key={s} className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-semibold text-[11px]">
 {s}
 </span>
 ))}
 </div>
 </div>

 <div>
 <span className="font-bold text-slate-700 block mb-1">Student Bio:</span>
 <p className="text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 ">
 {selectedUser.bio || 'No bio provided.'}
 </p>
 </div>
 </div>

 <div className="flex justify-end gap-3 pt-2">
 <button
 onClick={() => setSelectedUser(null)}
 className="px-5 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 "
 >
 Close Dossier
 </button>
 </div>
 </div>
 </div>
 )}

 {/* Suspend User Confirmation Modal */}
 <ConfirmationModal
 isOpen={!!userToSuspend}
 onClose={() => setUserToSuspend(null)}
 onConfirm={handleConfirmSuspend}
 title={`Suspend Account: ${userToSuspend?.name}`}
 message="Suspending this user will immediately block their ability to book classes, upload courses, unlock content, and send peer messages."
 confirmLabel="Confirm Suspension"
 variant="danger"
 requireReason={true}
 reasonPlaceholder="Specify violation (e.g., Unsolicited message spam, Inappropriate classroom conduct)..."
 />

 {/* Delete User Confirmation Modal */}
 <ConfirmationModal
 isOpen={!!userToDelete}
 onClose={() => setUserToDelete(null)}
 onConfirm={handleConfirmDelete}
 title={`Permanently Purge User: ${userToDelete?.name}`}
 message="This action is irreversible. It permanently deletes the user account, unlocks history, and credentials from the platform."
 confirmLabel="Purge Permanently"
 variant="danger"
 />

 {/* Credit Adjustment Modal */}
 {userToAdjustCredits && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
 <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5">
 <div className="flex items-center gap-3">
 <div className="p-3 rounded-xl bg-amber-100 text-amber-600">
 <Coins className="w-6 h-6" />
 </div>
 <div>
 <h3 className="text-base font-bold text-slate-900 ">Admin Credit Adjustment</h3>
 <p className="text-xs text-slate-500">Target User: {userToAdjustCredits.name} (Balance: {userToAdjustCredits.credits})</p>
 </div>
 </div>

 <div className="space-y-3">
 <div>
 <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
 Adjustment Amount (Use negative value to deduct)
 </label>
 <input
 type="number"
 value={adjustAmount}
 onChange={(e) => setAdjustAmount(parseInt(e.target.value) || 0)}
 className="w-full text-sm px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 font-mono"
 />
 <p className="text-[11px] text-slate-400 mt-1">
 Resulting Balance: <strong>{userToAdjustCredits.credits + adjustAmount} credits</strong>
 </p>
 </div>
 </div>

 <div className="flex items-center justify-end gap-3 pt-2">
 <button
 onClick={() => setUserToAdjustCredits(null)}
 className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 "
 >
 Cancel
 </button>
 <button
 onClick={() => handleConfirmCreditAdjustment('Admin grant / correction')}
 className="px-5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-sm"
 >
 Apply Credit Change
 </button>
 </div>
 </div>
 </div>
 )}

 {/* Role Assignment Modal (Super Admin only) */}
 {userToChangeRole && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
 <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5">
 <div className="flex items-center gap-3">
 <div className="p-3 rounded-xl bg-indigo-100 text-indigo-600">
 <ShieldCheck className="w-6 h-6" />
 </div>
 <div>
 <h3 className="text-base font-bold text-slate-900 ">Assign Platform Authority Role</h3>
 <p className="text-xs text-slate-500">Configure administrative clearance for {userToChangeRole.name}</p>
 </div>
 </div>

 <div className="space-y-2">
 {[
 { id: 'user', label: 'Normal User', desc: 'Standard platform participant. Can book classes, host peer sessions, exchange skills, and publish courses.' },
 { id: 'admin', label: 'Platform Administrator', desc: 'Administrative staff. Can manage users, moderate content, resolve disputes, and configure platform settings.' },
 ].map((roleOption) => (
 <label
 key={roleOption.id}
 onClick={() => setNewSelectedRole(roleOption.id as any)}
 className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition ${
 newSelectedRole === roleOption.id
 ? 'border-indigo-600 bg-indigo-50/50 '
 : 'border-slate-200 hover:bg-slate-50 '
 }`}
 >
 <input
 type="radio"
 name="admin_role_select"
 checked={newSelectedRole === roleOption.id}
 onChange={() => setNewSelectedRole(roleOption.id as any)}
 className="mt-1 text-indigo-600"
 />
 <div>
 <span className="text-xs font-bold text-slate-900 block">{roleOption.label}</span>
 <span className="text-[11px] text-slate-500 leading-tight">{roleOption.desc}</span>
 </div>
 </label>
 ))}
 </div>

 <div className="flex items-center justify-end gap-3 pt-2">
 <button
 onClick={() => setUserToChangeRole(null)}
 className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
 >
 Cancel
 </button>
 <button
 onClick={() => handleConfirmRoleChange()}
 className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
 >
 Save Role Privilege
 </button>
 </div>
 </div>
 </div>
 )}
 </div>
 );
};
