import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PlatformSettings } from '../../types';
import {
 Settings,
 Coins,
 Shield,
 Upload,
 AlertTriangle,
 Save,
 CheckCircle2,
 Lock,
} from 'lucide-react';
import { ConfirmationModal } from './ConfirmationModal';
import { hasPermission } from '../../services/adminPermissions';

export const AdminSettingsView: React.FC = () => {
  const { currentUser, showToast } = useApp();
  const [settings, setSettings] = useState<PlatformSettings>({
    startingCredits: 50,
    defaultClassCreditCost: 5,
    minCourseCreditPrice: 1,
    maxCourseCreditPrice: 50,
    maxVideoUploadSizeMb: 500,
    maxAttachmentSizeMb: 50,
    allowedVideoFormats: ['mp4', 'webm', 'mov'],
    requireCourseApproval: true,
    requireStudentVerificationForTeaching: false,
    requireEmailVerification: false,
    maintenanceMode: false,
  });
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const canEditSettings = currentUser?.role === 'admin';

  const handleSave = (_reason?: string) => {
    showToast({
      type: 'success',
      title: 'Settings Saved',
      message: 'Global platform configuration updated.',
    });
    setShowConfirmModal(false);
  };

 return (
 <div className="space-y-6 animate-in fade-in duration-200">
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
 <div>
 <h2 className="text-xl sm:text-2xl font-black text-slate-900 ">
 Global Platform Governance & Economy Settings
 </h2>
 <p className="text-xs sm:text-sm text-slate-500 mt-1">
 Configure system-wide credit rates, course upload constraints, file types, security verifications, and operational modes.
 </p>
 </div>

 {canEditSettings && (
 <button
 onClick={() => setShowConfirmModal(true)}
 className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
 >
 <Save className="w-4 h-4" /> Save Configuration
 </button>
 )}
 </div>

 {!canEditSettings && (
 <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-800 text-xs flex items-center gap-3">
 <Lock className="w-5 h-5 shrink-0" />
 <span>Read-only View: You do not possess <strong>MANAGE_SETTINGS</strong> clearance (Super Admin only).</span>
 </div>
 )}

 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
 {/* Economic Model */}
 <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
 <div className="flex items-center gap-2 pb-3 border-b border-slate-100 ">
 <Coins className="w-5 h-5 text-amber-500" />
 <h3 className="font-bold text-slate-900 text-sm">Credit Economy & Tokenomics</h3>
 </div>

 <div className="space-y-3 text-xs">
 <div>
 <label className="block font-semibold text-slate-700 mb-1">
 New Student Signup Grant (Credits)
 </label>
 <input
 type="number"
 disabled={!canEditSettings}
 value={settings.startingCredits}
 onChange={(e) => setSettings({ ...settings, startingCredits: parseInt(e.target.value) || 0 })}
 className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono"
 />
 </div>

 <div>
 <label className="block font-semibold text-slate-700 mb-1">
 Default 1-on-1 Class Hourly Fee (Credits)
 </label>
 <input
 type="number"
 disabled={!canEditSettings}
 value={settings.defaultClassCreditCost}
 onChange={(e) => setSettings({ ...settings, defaultClassCreditCost: parseInt(e.target.value) || 0 })}
 className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono"
 />
 </div>

 <div className="grid grid-cols-2 gap-2">
 <div>
 <label className="block font-semibold text-slate-700 mb-1">Min Course Price</label>
 <input
 type="number"
 disabled={!canEditSettings}
 value={settings.minCourseCreditPrice}
 onChange={(e) => setSettings({ ...settings, minCourseCreditPrice: parseInt(e.target.value) || 0 })}
 className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono"
 />
 </div>
 <div>
 <label className="block font-semibold text-slate-700 mb-1">Max Course Price</label>
 <input
 type="number"
 disabled={!canEditSettings}
 value={settings.maxCourseCreditPrice}
 onChange={(e) => setSettings({ ...settings, maxCourseCreditPrice: parseInt(e.target.value) || 0 })}
 className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono"
 />
 </div>
 </div>
 </div>
 </div>

 {/* Upload & Storage Limits */}
 <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
 <div className="flex items-center gap-2 pb-3 border-b border-slate-100 ">
 <Upload className="w-5 h-5 text-indigo-500" />
 <h3 className="font-bold text-slate-900 text-sm">Media Uploads & Storage Policy</h3>
 </div>

 <div className="space-y-3 text-xs">
 <div>
 <label className="block font-semibold text-slate-700 mb-1">
 Max Pre-Recorded Course Video Size (MB)
 </label>
 <input
 type="number"
 disabled={!canEditSettings}
 value={settings.maxVideoUploadSizeMb}
 onChange={(e) => setSettings({ ...settings, maxVideoUploadSizeMb: parseInt(e.target.value) || 0 })}
 className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono"
 />
 </div>

 <div>
 <label className="block font-semibold text-slate-700 mb-1">
 Max Study Resource Attachment Size (MB)
 </label>
 <input
 type="number"
 disabled={!canEditSettings}
 value={settings.maxAttachmentSizeMb}
 onChange={(e) => setSettings({ ...settings, maxAttachmentSizeMb: parseInt(e.target.value) || 0 })}
 className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono"
 />
 </div>

 <div>
 <label className="block font-semibold text-slate-700 mb-1">
 Allowed Video Formats (Comma-separated)
 </label>
 <input
 type="text"
 disabled={!canEditSettings}
 value={settings.allowedVideoFormats.join(', ')}
 onChange={(e) =>
 setSettings({
 ...settings,
 allowedVideoFormats: e.target.value.split(',').map((s) => s.trim()),
 })
 }
 className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-mono"
 />
 </div>
 </div>
 </div>

 {/* Security & Verification Gate */}
 <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
 <div className="flex items-center gap-2 pb-3 border-b border-slate-100 ">
 <Shield className="w-5 h-5 text-emerald-500" />
 <h3 className="font-bold text-slate-900 text-sm">Security & Quality Gates</h3>
 </div>

 <div className="space-y-3 text-xs">
 <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
 <div>
 <span className="font-bold text-slate-900 block">Course Review Approval Gate</span>
 <span className="text-[11px] text-slate-500">Require moderator clearance before new courses go live</span>
 </div>
 <input
 type="checkbox"
 disabled={!canEditSettings}
 checked={settings.requireCourseApproval}
 onChange={(e) => setSettings({ ...settings, requireCourseApproval: e.target.checked })}
 className="w-4 h-4 text-indigo-600 rounded"
 />
 </label>

 <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
 <div>
 <span className="font-bold text-slate-900 block">University Identity Verification Gate</span>
 <span className="text-[11px] text-slate-500">Require verified college ID badge to teach classes</span>
 </div>
 <input
 type="checkbox"
 disabled={!canEditSettings}
 checked={settings.requireStudentVerificationForTeaching}
 onChange={(e) => setSettings({ ...settings, requireStudentVerificationForTeaching: e.target.checked })}
 className="w-4 h-4 text-indigo-600 rounded"
 />
 </label>

 <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 cursor-pointer">
 <div>
 <span className="font-bold text-slate-900 block">Email Verification Requirement</span>
 <span className="text-[11px] text-slate-500">Mandate .edu email confirmation upon registration</span>
 </div>
 <input
 type="checkbox"
 disabled={!canEditSettings}
 checked={settings.requireEmailVerification}
 onChange={(e) => setSettings({ ...settings, requireEmailVerification: e.target.checked })}
 className="w-4 h-4 text-indigo-600 rounded"
 />
 </label>
 </div>
 </div>

 {/* Operational Emergency Modes */}
 <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
 <div className="flex items-center gap-2 pb-3 border-b border-slate-100 ">
 <AlertTriangle className="w-5 h-5 text-rose-500" />
 <h3 className="font-bold text-slate-900 text-sm">Operational State & Maintenance</h3>
 </div>

 <div className="space-y-3 text-xs">
 <label className="flex items-center justify-between p-3 rounded-xl bg-rose-50/50 border border-rose-200 cursor-pointer">
 <div>
 <span className="font-bold text-rose-900 block">Platform Maintenance Mode</span>
 <span className="text-[11px] text-rose-600 ">Lock non-admin interactions during major upgrades</span>
 </div>
 <input
 type="checkbox"
 disabled={!canEditSettings}
 checked={settings.maintenanceMode}
 onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
 className="w-4 h-4 text-rose-600 rounded"
 />
 </label>
 </div>
 </div>
 </div>

 <ConfirmationModal
 isOpen={showConfirmModal}
 onClose={() => setShowConfirmModal(false)}
 onConfirm={handleSave}
 title="Commit Global Platform Configuration Changes"
 message="Saving these parameters modifies system-wide economic variables, storage limits, and security constraints."
 confirmLabel="Commit Changes"
 variant="warning"
 requireReason={true}
 reasonPlaceholder="Mandatory justification for settings audit log..."
 />
 </div>
 );
};
