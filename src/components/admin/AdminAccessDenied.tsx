import React, { useState } from 'react';
import { ShieldAlert, ArrowLeft, Lock, Mail, KeyRound, ShieldCheck, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface AdminAccessDeniedProps {
 onReturnToApp?: () => void;
 onBackToHome?: () => void;
 onSwitchToAdmin?: () => void;
 requiredRole?: string;
}

export const AdminAccessDenied: React.FC<AdminAccessDeniedProps> = ({
 onReturnToApp,
 onBackToHome,
 onSwitchToAdmin,
}) => {
 const { adminLogin, showToast, setCurrentTab } = useApp();
 const [email, setEmail] = useState('');
 const [password, setPassword] = useState('');
 const [error, setError] = useState('');
 const [isSubmitting, setIsSubmitting] = useState(false);

 const handleReturn = () => {
 if (onReturnToApp) onReturnToApp();
 else if (onBackToHome) onBackToHome();
 else setCurrentTab('dashboard');
 };

 const handleAdminLogin = async (e: React.FormEvent) => {
 e.preventDefault();
 setError('');

 if (!email.trim() || !password) {
 setError('Please enter your administrator credentials.');
 return;
 }

 setIsSubmitting(true);
 try {
 const res = await adminLogin(email.trim(), password.trim());
 if (res.success && res.user) {
 showToast({
 type: 'reward',
 title: 'Admin Access Verified 🛡️',
 message: `Welcome, ${res.user.name}. Administrator control center unlocked.`,
 });
 if (onSwitchToAdmin) {
 onSwitchToAdmin();
 } else {
 setCurrentTab('admin');
 }
 } else {
 setError(res.error || 'Authentication failed. Please verify administrator credentials.');
 }
 } finally {
 setIsSubmitting(false);
 }
 };

 return (
 <div className="min-h-[80vh] flex items-center justify-center p-4">
 <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 text-center space-y-6 animate-in zoom-in-95 duration-200">
 <div className="w-16 h-16 mx-auto rounded-3xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shadow-inner">
 <Lock className="w-8 h-8" />
 </div>

 <div className="space-y-1.5">
 <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold uppercase tracking-wider">
 <ShieldAlert className="w-3.5 h-3.5" />
 Administrator Access Required
 </div>
 <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
 Restricted Control Panel
 </h1>
 <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
 You do not have permission to view this section. Please sign in with a verified platform administrator account.
 </p>
 </div>

 {/* Admin Login Form with no demo credentials */}
 <form onSubmit={handleAdminLogin} className="space-y-3.5 text-left bg-slate-50 p-4 rounded-2xl border border-slate-200">
 {error && (
 <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-semibold flex items-center gap-2">
 <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
 <span>{error}</span>
 </div>
 )}

 <div>
 <label className="block text-xs font-bold text-slate-700 mb-1">
 Admin Email Address
 </label>
 <div className="relative">
 <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
 <input
 type="email"
 required
 value={email}
 onChange={(e) => setEmail(e.target.value)}
 placeholder="Enter administrator email"
 className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:bg-white focus:border-indigo-600 focus:outline-hidden"
 />
 </div>
 </div>

 <div>
 <label className="block text-xs font-bold text-slate-700 mb-1">
 Admin Password
 </label>
 <div className="relative">
 <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
 <input
 type="password"
 required
 value={password}
 onChange={(e) => setPassword(e.target.value)}
 placeholder="Enter administrator password"
 className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 font-medium focus:bg-white focus:border-indigo-600 focus:outline-hidden"
 />
 </div>
 </div>

 <button
 type="submit"
 disabled={isSubmitting}
 className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
 >
 <ShieldCheck className="w-4 h-4" />
 <span>{isSubmitting ? 'Authenticating...' : 'Sign In as Administrator'}</span>
 </button>
 </form>

 <div className="pt-2">
 <button
 type="button"
 onClick={handleReturn}
 className="text-xs font-bold text-indigo-600 hover:underline flex items-center justify-center gap-1 mx-auto cursor-pointer"
 >
 <ArrowLeft className="w-3.5 h-3.5" />
 <span>Return to Student Dashboard</span>
 </button>
 </div>
 </div>
 </div>
 );
};
