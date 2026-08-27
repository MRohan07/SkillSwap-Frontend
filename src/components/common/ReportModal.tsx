import React, { useState } from 'react';
import {
  X,
  ShieldAlert,
  Upload,
  AlertCircle,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  Clock,
  Video,
  User as UserIcon,
  MessageSquare,
  Coins,
  Star,
  Layers,
  ArrowRight,
  ShieldCheck,
  Send,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { ReportContext, ReportTargetType } from '../../types';

const CONTEXT_REASONS: Record<ReportTargetType, string[]> = {
  USER: [
    'Harassment or Abusive Behavior',
    'Fake Account or Impersonation',
    'Inappropriate Profile Content',
    'Spam or Unsolicited Promotion',
    'Misleading Academic Information',
    'Scam or Fraudulent Activity',
    'Other Policy Violation',
  ],
  PEER: [
    'Harassment or Abusive Behavior',
    'Fake Account or Impersonation',
    'Inappropriate Profile Content',
    'Spam or Unsolicited Promotion',
    'Misleading Academic Information',
    'Scam or Fraudulent Activity',
    'Other Policy Violation',
  ],
  LIVE_CLASS: [
    'Harassment or Verbal Abuse',
    'Inappropriate Behavior on Camera/Mic',
    'Abusive Language or Offensive Conduct',
    'Inappropriate Content Displayed',
    'Technical Problem or Disruption',
    'Unauthorized Activity or Cheating',
    'Tutor Absence / No Show',
    'Other Class Violation',
  ],
  CLASS_SUMMARY: [
    'Teacher did not attend (No Show)',
    'Learner did not attend (No Show)',
    'Inappropriate behavior during session',
    'Class was misrepresented / Wrong topic',
    'Class was not useful as advertised',
    'Payment / Escrow Credit Problem',
    'Technical disruption prevented class',
    'Harassment or Offensive Conduct',
    'Other Session Issue',
  ],
  COURSE: [
    'Misleading course description / title',
    'Inappropriate or offensive content',
    'Copyright or plagiarism concern',
    'Poor / incorrect educational content',
    'Spam or low-effort filler',
    'Fake course or broken video links',
    'Course does not match preview',
    'Technical video playback problem',
    'Other Course Issue',
  ],
  VIDEO_TIMESTAMP: [
    'Incorrect / False educational explanation',
    'Inappropriate or offensive video snippet',
    'Copyrighted / plagiarized material at this time',
    'Broken / corrupted video segment',
    'Misleading statement or code error',
    'Audio inaudible or missing',
    'Other timestamp issue',
  ],
  REVIEW: [
    'Spam or promotional content',
    'Abusive language or profanity',
    'Fake review / Review manipulation',
    'Misleading or false statements',
    'Personal attack or harassment',
    'Other review violation',
  ],
  MESSAGE: [
    'Harassment or threatening language',
    'Spam or phishing link',
    'Threatening or intimidating message',
    'Inappropriate content or proposal',
    'Commercial scam or solicitation',
    'Other message violation',
  ],
  CLASS_CHAT: [
    'Harassment in live chat',
    'Spam or disruptive messages',
    'Profanity or abusive language',
    'Cheating or unauthorized sharing',
    'Other live chat issue',
  ],
  CLASS_FILE: [
    'Malicious file or dangerous link',
    'Inappropriate or offensive material',
    'Copyright violation / Stolen material',
    'Wrong file / Corrupted document',
    'Spam / Irrelevant upload',
    'Other file issue',
  ],
  TRANSACTION: [
    'Charged incorrectly for class or course',
    'Charged twice for single unlock',
    'Class did not occur but credits deducted',
    'Wrong amount calculated',
    'Unauthorized transaction',
    'Other payment / wallet dispute',
  ],
  REQUEST: [
    'Inappropriate connection proposal',
    'Spam or automated bot request',
    'Harassment or stalking behavior',
    'Unwanted solicitation',
    'Other request issue',
  ],
  CLASS_REQUEST: [
    'Inappropriate class request topic',
    'Spam or unreasonable demands',
    'Harassment in booking message',
    'Fake profile requesting session',
    'Other class request issue',
  ],
  NOTIFICATION: [
    'Suspicious notification content',
    'Incorrect credit calculation alert',
    'Spam / Phishing notification',
    'Other notification issue',
  ],
  GENERAL: [
    'Website problem or UI glitch',
    'Broken page or link error',
    'System bug or unexpected crash',
    'Security or privacy concern',
    'Feedback or feature recommendation',
    'Other general issue',
  ],
};

export const ReportModal: React.FC = () => {
  const { currentUser, reportModalContext, closeReportModal, showToast, refreshAppData } = useApp();

  const [reason, setReason] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [evidenceFileName, setEvidenceFileName] = useState<string>('');
  const [evidenceFileData, setEvidenceFileData] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [submittedReportId, setSubmittedReportId] = useState<string | null>(null);

  if (!reportModalContext || !currentUser) return null;

  const targetType = reportModalContext.targetType || 'GENERAL';
  const reasonsList = CONTEXT_REASONS[targetType] || CONTEXT_REASONS.GENERAL;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('Proof image or document must be under 5MB.');
      return;
    }

    setEvidenceFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setEvidenceFileData(reader.result as string);
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFile = () => {
    setEvidenceFileName('');
    setEvidenceFileData('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!reason.trim()) {
      setError('Please select an issue category.');
      return;
    }

    if (!description.trim() || description.trim().length < 8) {
      setError('Please provide at least 8 characters describing the issue.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload: any = {
        targetType: reportModalContext.targetType,
        targetId: reportModalContext.targetId,
        targetTitle: reportModalContext.targetTitle,
        reportedUserId: reportModalContext.reportedUserId,
        reportedUserName: reportModalContext.reportedUserName,
        reportedUserAvatar: reportModalContext.reportedUserAvatar,
        reportedUserCollege: reportModalContext.reportedUserCollege,
        courseId: reportModalContext.courseId,
        courseTitle: reportModalContext.courseTitle,
        coursePrice: reportModalContext.coursePrice,
        videoId: reportModalContext.videoId,
        videoTimestamp: reportModalContext.videoTimestamp,
        classId: reportModalContext.classId,
        classTitle: reportModalContext.classTitle,
        classTeacherName: reportModalContext.classTeacherName,
        classLearnerName: reportModalContext.classLearnerName,
        classDate: reportModalContext.classDate,
        classTime: reportModalContext.classTime,
        classStatus: reportModalContext.classStatus,
        messageId: reportModalContext.messageId,
        messageSnippet: reportModalContext.messageSnippet,
        fileId: reportModalContext.fileId,
        filename: reportModalContext.filename,
        reviewId: reportModalContext.reviewId,
        reviewComment: reportModalContext.reviewComment,
        transactionId: reportModalContext.transactionId,
        transactionAmount: reportModalContext.transactionAmount,
        requestId: reportModalContext.requestId,
        notificationId: reportModalContext.notificationId,
        reason: reason.trim(),
        description: description.trim(),
        evidenceUrl: evidenceFileData || undefined,
        evidence: evidenceFileData
          ? [
              {
                id: 'ev_' + Date.now(),
                type: 'image',
                filename: evidenceFileName || 'screenshot_evidence.png',
                description: 'User submitted proof',
                uploadedBy: currentUser.name,
                createdAt: new Date().toISOString(),
                fileUrl: evidenceFileData,
              },
            ]
          : [],
      };

      const res = await api.reports.submit(payload);

      if (res.success && res.report) {
        setSubmittedReportId(res.report.id);
        await refreshAppData();
        showToast({
          type: 'success',
          title: `Report Submitted (${res.report.id}) 🛡️`,
          message: 'Our safety administration team will investigate and take appropriate action.',
        });
      } else {
        setError(res.error || 'Failed to submit report. Please try again.');
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to submit report. Please check your network connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseAndReset = () => {
    setReason('');
    setDescription('');
    setEvidenceFileName('');
    setEvidenceFileData('');
    setSubmittedReportId(null);
    setError('');
    closeReportModal();
  };

  // Compute modal title and context pill
  const getModalHeader = () => {
    switch (targetType) {
      case 'USER':
      case 'PEER':
        return {
          title: `Report User — ${reportModalContext.reportedUserName || 'Student'}`,
          subtitle: 'Help keep our student learning community safe and respectful',
        };
      case 'COURSE':
        return {
          title: `Report Course — ${reportModalContext.courseTitle || 'Prerecorded Tutorial'}`,
          subtitle: `Created by ${reportModalContext.courseCreatorName || 'Instructor'} (${reportModalContext.coursePrice || 1} Credit)`,
        };
      case 'VIDEO_TIMESTAMP':
        return {
          title: `Report Issue at Timestamp [${reportModalContext.videoTimestamp || '00:00'}]`,
          subtitle: `Course: ${reportModalContext.courseTitle || 'Prerecorded Video'}`,
        };
      case 'LIVE_CLASS':
        return {
          title: `Report Issue During Live Class`,
          subtitle: `Class: ${reportModalContext.classTitle || 'Live Session'} • Teacher: ${reportModalContext.classTeacherName || 'Host'}`,
        };
      case 'CLASS_SUMMARY':
        return {
          title: `Report Completed Session / Attendance`,
          subtitle: `Session: ${reportModalContext.classTitle || 'Class'} • Date: ${reportModalContext.classDate || 'Recently'}`,
        };
      case 'MESSAGE':
      case 'CLASS_CHAT':
        return {
          title: `Report Message`,
          subtitle: `Sent by ${reportModalContext.messageSenderName || 'Peer'}`,
        };
      case 'CLASS_FILE':
        return {
          title: `Report Shared Classroom File`,
          subtitle: `File: ${reportModalContext.filename || 'Document'}`,
        };
      case 'TRANSACTION':
        return {
          title: `Report Credit Transaction Dispute`,
          subtitle: `Amount: ${reportModalContext.transactionAmount || 0} Credits • ${reportModalContext.transactionDescription || 'Transaction'}`,
        };
      case 'REQUEST':
      case 'CLASS_REQUEST':
        return {
          title: `Report Request Proposal`,
          subtitle: `From: ${reportModalContext.requestSenderName || 'Peer'}`,
        };
      case 'REVIEW':
        return {
          title: `Report Review`,
          subtitle: `Review by ${reportModalContext.reviewerName || 'Student'}`,
        };
      default:
        return {
          title: 'Report an Issue / Help & Support',
          subtitle: 'Report a technical bug, website problem, or platform concern',
        };
    }
  };

  const header = getModalHeader();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150"
      onClick={handleCloseAndReset}
    >
      <div
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 max-h-[92vh] flex flex-col transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="bg-slate-900 px-6 py-4.5 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white leading-snug">{header.title}</h3>
              <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{header.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCloseAndReset}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        {submittedReportId ? (
          /* Confirmation State */
          <div className="p-8 text-center space-y-5 flex-1 flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h4 className="text-lg font-black text-slate-900">Report Successfully Submitted</h4>
              <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                Thank you for helping us protect the SkillSwap learning community. Your report has been logged with full context and assigned to platform administrators for investigation.
              </p>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl w-full max-w-sm text-left space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">Report Reference ID:</span>
                <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                  {submittedReportId}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">Initial Status:</span>
                <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                  Under Review
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">Target Item:</span>
                <span className="font-bold text-slate-800 truncate max-w-44">
                  {reportModalContext.targetTitle || reportModalContext.reportedUserName || 'Attached Item'}
                </span>
              </div>
            </div>

            <button
              onClick={handleCloseAndReset}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer"
            >
              Done & Return
            </button>
          </div>
        ) : (
          /* Report Submission Form */
          <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1 text-slate-800 text-xs">
            {/* Auto-identified Context Card */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                Automatically Attached Context:
              </span>

              <div className="flex items-center gap-3">
                {reportModalContext.reportedUserAvatar ? (
                  <img
                    src={reportModalContext.reportedUserAvatar}
                    alt="Target"
                    className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                    {targetType === 'COURSE' ? <Video className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold text-slate-900 truncate">
                    {reportModalContext.targetTitle || reportModalContext.reportedUserName || 'General Issue'}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                    {reportModalContext.reportedUserName && (
                      <span>User: <strong>{reportModalContext.reportedUserName}</strong></span>
                    )}
                    {reportModalContext.videoTimestamp && (
                      <span className="px-1.5 py-0.2 bg-rose-100 text-rose-800 font-bold rounded flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Timestamp: {reportModalContext.videoTimestamp}
                      </span>
                    )}
                    {reportModalContext.coursePrice !== undefined && (
                      <span>Price: {reportModalContext.coursePrice} Cr</span>
                    )}
                    {reportModalContext.transactionAmount !== undefined && (
                      <span>Amount: {reportModalContext.transactionAmount} Cr</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Message or Review Snippet */}
              {(reportModalContext.messageSnippet || reportModalContext.reviewComment) && (
                <div className="p-2.5 bg-white border border-slate-200/80 rounded-xl text-[11px] text-slate-700 italic">
                  "{reportModalContext.messageSnippet || reportModalContext.reviewComment}"
                </div>
              )}
            </div>

            {/* Error Banner */}
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center gap-2 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Reason Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Select Reason / Issue Category: <span className="text-rose-600">*</span>
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:bg-white focus:border-blue-500 focus:outline-none"
              >
                <option value="">-- Choose violation reason --</option>
                {reasonsList.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            {/* Description Textarea */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Detailed Explanation: <span className="text-rose-600">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain clearly what happened or describe the problem so administrators can investigate effectively..."
                rows={4}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none"
              />
              <p className="text-[10px] text-slate-400 mt-1">Minimum 8 characters. Please be accurate and objective.</p>
            </div>

            {/* Evidence File Upload */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Upload Evidence / Screenshot (Optional):
              </label>

              {evidenceFileName ? (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <ImageIcon className="w-4 h-4 text-blue-600 shrink-0" />
                    <span className="text-xs font-bold text-blue-900 truncate">{evidenceFileName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                    title="Remove file"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-2xl p-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer bg-slate-50/50 hover:bg-blue-50/30 transition-all text-center">
                  <Upload className="w-5 h-5 text-slate-400" />
                  <span className="text-xs font-bold text-slate-700">Click to upload screenshot or proof file</span>
                  <span className="text-[10px] text-slate-400">PNG, JPG, PDF up to 5MB</span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Modal Actions */}
            <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-100 shrink-0">
              <button
                type="button"
                onClick={handleCloseAndReset}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting || !reason.trim() || description.trim().length < 8}
                className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/20 transition-all flex items-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <span>Submitting Case...</span>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Report to Admin</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
