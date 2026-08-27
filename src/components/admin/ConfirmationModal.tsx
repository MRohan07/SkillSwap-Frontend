import React, { useState } from 'react';
import { AlertTriangle, ShieldAlert, CheckCircle2, X } from 'lucide-react';

interface ConfirmationModalProps {
 isOpen: boolean;
 onClose: () => void;
 onConfirm: (reason?: string) => void;
 title: string;
 message: string;
 confirmLabel?: string;
 cancelLabel?: string;
 variant?: 'danger' | 'warning' | 'primary' | 'success';
 requireReason?: boolean;
 reasonPlaceholder?: string;
 isLoading?: boolean;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
 isOpen,
 onClose,
 onConfirm,
 title,
 message,
 confirmLabel = 'Confirm Action',
 cancelLabel = 'Cancel',
 variant = 'danger',
 requireReason = false,
 reasonPlaceholder = 'Please state the administrative reason for this action...',
 isLoading = false,
}) => {
 const [reason, setReason] = useState('');
 const [error, setError] = useState('');

 if (!isOpen) return null;

 const handleConfirm = () => {
 if (requireReason && !reason.trim()) {
 setError('An administrative reason is required for the audit log.');
 return;
 }
 setError('');
 onConfirm(reason);
 };

 const getVariantStyles = () => {
 switch (variant) {
 case 'danger':
 return {
 icon: <AlertTriangle className="w-6 h-6 text-rose-600" />,
 iconBg: 'bg-rose-100',
 btnBg: 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs shadow-rose-600/20',
 border: 'border-rose-200',
 };
 case 'warning':
 return {
 icon: <ShieldAlert className="w-6 h-6 text-amber-600" />,
 iconBg: 'bg-amber-100',
 btnBg: 'bg-amber-600 hover:bg-amber-700 text-white shadow-xs shadow-amber-600/20',
 border: 'border-amber-200',
 };
 case 'success':
 return {
 icon: <CheckCircle2 className="w-6 h-6 text-emerald-600" />,
 iconBg: 'bg-emerald-100',
 btnBg: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs shadow-emerald-600/20',
 border: 'border-emerald-200',
 };
 default:
 return {
 icon: <ShieldAlert className="w-6 h-6 text-indigo-600" />,
 iconBg: 'bg-indigo-100',
 btnBg: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs shadow-indigo-600/20',
 border: 'border-indigo-200',
 };
 }
 };

 const styles = getVariantStyles();

 return (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
 <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5">
 <div className="flex items-start justify-between gap-4">
 <div className="flex items-center gap-3">
 <div className={`p-3 rounded-2xl ${styles.iconBg}`}>{styles.icon}</div>
 <div>
 <h3 className="text-base sm:text-lg font-bold text-slate-900">{title}</h3>
 <p className="text-xs text-slate-500 font-medium">Administrative Security Verification</p>
 </div>
 </div>
 <button
 onClick={onClose}
 className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
 >
 <X className="w-5 h-5" />
 </button>
 </div>

 <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{message}</p>

 {requireReason && (
 <div className="space-y-1.5">
 <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
 Reason / Resolution Notes (Logged to Audit Trail) <span className="text-rose-500">*</span>
 </label>
 <textarea
 rows={3}
 value={reason}
 onChange={(e) => {
 setReason(e.target.value);
 if (error) setError('');
 }}
 placeholder={reasonPlaceholder}
 className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
 />
 {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}
 </div>
 )}

 <div className="flex items-center justify-end gap-3 pt-2">
 <button
 type="button"
 onClick={onClose}
 disabled={isLoading}
 className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-100 border border-slate-200 transition cursor-pointer"
 >
 {cancelLabel}
 </button>
 <button
 type="button"
 onClick={handleConfirm}
 disabled={isLoading}
 className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-xs transition flex items-center gap-2 ${styles.btnBg} disabled:opacity-50 cursor-pointer`}
 >
 {isLoading ? 'Processing...' : confirmLabel}
 </button>
 </div>
 </div>
 </div>
 );
};
