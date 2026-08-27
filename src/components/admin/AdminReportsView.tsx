import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Report, ReportEvidence } from '../../types';
import {
  ShieldAlert,
  Search,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Coins,
  Eye,
  UserX,
  Scale,
  X,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  UserCheck,
  Plus,
  RefreshCw,
  AlertCircle,
  Check,
  Send,
  HelpCircle,
  Video,
  MessageSquare,
  Sparkles,
} from 'lucide-react';

export const AdminReportsView: React.FC = () => {
  const { currentUser, showToast } = useApp();

  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'ALL' | 'NEW' | 'UNDER_REVIEW' | 'HIGH_PRIORITY' | 'RESOLVED' | 'REJECTED'>('NEW');
  const [searchQuery, setSearchQuery] = useState('');
  const [targetTypeFilter, setTargetTypeFilter] = useState<string>('ALL');

  // Active investigation report
  const [inspectingReport, setInspectingReport] = useState<Report | null>(null);
  const [inspectingContext, setInspectingContext] = useState<any>(null);

  // Evidence lightbox preview
  const [previewEvidence, setPreviewEvidence] = useState<ReportEvidence | null>(null);

  // Admin note input
  const [adminNote, setAdminNote] = useState('');
  const [resolutionText, setResolutionText] = useState('');
  const [refundAmount, setRefundAmount] = useState<number>(1);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.admin.getReports();
      if (res.success && res.reports) {
        setReports(res.reports);
        if (inspectingReport) {
          const updated = res.reports.find((r) => r.id === inspectingReport.id) || null;
          setInspectingReport(updated);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleOpenInspection = async (report: Report) => {
    setInspectingReport(report);
    setAdminNote(report.adminNotes || '');
    setResolutionText(report.resolution || '');
    setRefundAmount(report.coursePrice || report.transactionAmount || 1);

    try {
      const res = await api.admin.getReportById(report.id);
      if (res.success) {
        setInspectingContext(res.context);
      }
    } catch {
      setInspectingContext(null);
    }
  };

  const handleExecuteAction = async (action: string, extraData?: any) => {
    if (!inspectingReport) return;
    setActionInProgress(action);

    try {
      const res = await api.admin.reportAction(inspectingReport.id, action, {
        notes: adminNote,
        resolution: resolutionText,
        ...extraData,
      });

      if (res.success) {
        showToast({
          type: 'success',
          title: `Action Executed: ${action}`,
          message: res.message || `Report ${inspectingReport.id} updated.`,
        });
        await fetchReports();
      } else {
        showToast({
          type: 'error',
          title: 'Action Failed',
          message: 'Could not execute moderation action.',
        });
      }
    } catch (e: any) {
      showToast({
        type: 'error',
        title: 'Error',
        message: e?.message || 'Moderation request failed.',
      });
    } finally {
      setActionInProgress(null);
    }
  };

  const handleRefund = async () => {
    if (!inspectingReport) return;
    setActionInProgress('REFUND');

    try {
      const res = await api.admin.reportAction(inspectingReport.id, 'REFUND_CREDITS', {
        refundAmount,
        notes: adminNote || `Refund issued for ${inspectingReport.targetTitle}`,
        userId: inspectingReport.reporterId,
      });

      if (res.success) {
        showToast({
          type: 'reward',
          title: `Refund Issued! 🪙 (+${refundAmount} Credits)`,
          message: `Credits refunded to ${inspectingReport.reporterName} and transaction recorded.`,
        });
        await fetchReports();
      }
    } finally {
      setActionInProgress(null);
    }
  };

  const filteredReports = reports.filter((r) => {
    if (activeTab === 'NEW' && r.status !== 'SUBMITTED' && r.status !== 'NEW') return false;
    if (activeTab === 'UNDER_REVIEW' && r.status !== 'UNDER_REVIEW' && r.status !== 'NEED_MORE_INFORMATION') return false;
    if (activeTab === 'HIGH_PRIORITY' && r.priority !== 'HIGH' && r.priority !== 'CRITICAL') return false;
    if (activeTab === 'RESOLVED' && r.status !== 'RESOLVED') return false;
    if (activeTab === 'REJECTED' && r.status !== 'REJECTED') return false;

    if (targetTypeFilter !== 'ALL' && r.targetType !== targetTypeFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        r.id.toLowerCase().includes(q) ||
        (r.targetTitle && r.targetTitle.toLowerCase().includes(q)) ||
        (r.reporterName && r.reporterName.toLowerCase().includes(q)) ||
        (r.reportedUserName && r.reportedUserName.toLowerCase().includes(q)) ||
        (r.reason && r.reason.toLowerCase().includes(q)) ||
        (r.description && r.description.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'CRITICAL':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-600 text-white animate-pulse">CRITICAL</span>;
      case 'HIGH':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-800 border border-rose-300">HIGH</span>;
      case 'LOW':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-100 text-slate-700">LOW</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 border border-amber-300">MEDIUM</span>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'RESOLVED':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Resolved</span>;
      case 'UNDER_REVIEW':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">Under Review</span>;
      case 'NEED_MORE_INFORMATION':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">Info Needed</span>;
      case 'REJECTED':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">Rejected</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800">New Submitted</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold uppercase tracking-wider mb-2">
            <ShieldAlert className="w-3.5 h-3.5" />
            Safety & Moderation Center
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Safety Reports & Dispute Investigation
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Investigate reported users, courses, live classes, timestamped issues, and process verified credit refunds.
          </p>
        </div>

        <button
          onClick={fetchReports}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'NEW', label: 'New Submitted' },
          { id: 'UNDER_REVIEW', label: 'Under Review' },
          { id: 'HIGH_PRIORITY', label: 'High Priority' },
          { id: 'RESOLVED', label: 'Resolved' },
          { id: 'REJECTED', label: 'Rejected / Closed' },
          { id: 'ALL', label: 'All Cases' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search report ID (e.g. REP-10425), reporter, target user, keyword..."
            className="w-full pl-9 pr-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
          />
        </div>

        <select
          value={targetTypeFilter}
          onChange={(e) => setTargetTypeFilter(e.target.value)}
          className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none"
        >
          <option value="ALL">All Target Types</option>
          <option value="USER">User / Peer Profile</option>
          <option value="COURSE">Recorded Course</option>
          <option value="VIDEO_TIMESTAMP">Video Timestamp</option>
          <option value="LIVE_CLASS">Live Class</option>
          <option value="MESSAGE">Direct Message</option>
          <option value="CLASS_FILE">Classroom File</option>
          <option value="REVIEW">Course / Teacher Review</option>
          <option value="TRANSACTION">Credit Transaction</option>
        </select>
      </div>

      {/* Reports Table / Grid */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        {filteredReports.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            No moderation reports match the selected filters.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredReports.map((report) => (
              <div
                key={report.id}
                className="p-4 sm:p-5 hover:bg-slate-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200 text-xs">
                      {report.id}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-slate-100 text-slate-700">
                      {report.targetType}
                    </span>
                    {getPriorityBadge(report.priority)}
                    {getStatusBadge(report.status)}
                    {report.refundStatus === 'REFUNDED' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Refunded +{report.refundedCredits || 1} Cr
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm truncate">
                    {report.targetTitle || report.reportedUserName || 'Reported Entity'}
                  </h3>

                  <p className="text-xs text-rose-600 font-semibold">
                    Violation: {report.reason}
                  </p>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    "{report.description}"
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-1">
                    <span>Reporter: <strong className="text-slate-700">{report.reporterName}</strong></span>
                    {report.reportedUserName && (
                      <span>Target: <strong className="text-slate-700">{report.reportedUserName}</strong></span>
                    )}
                    {report.videoTimestamp && (
                      <span className="text-rose-700 font-bold bg-rose-50 px-1.5 py-0.2 rounded">
                        Timestamp: {report.videoTimestamp}
                      </span>
                    )}
                    <span>Filed: {new Date(report.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleOpenInspection(report)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Investigate</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* INVESTIGATION DETAIL MODAL */}
      {/* ========================================================================= */}
      {inspectingReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150"
          onClick={() => setInspectingReport(null)}
        >
          <div
            className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 max-h-[92vh] flex flex-col transform transition-all"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-slate-900 px-6 py-4.5 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white leading-snug">Case Investigation: {inspectingReport.id}</h3>
                    {getStatusBadge(inspectingReport.status)}
                    {getPriorityBadge(inspectingReport.priority)}
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Filed on {new Date(inspectingReport.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setInspectingReport(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Investigation Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6 text-xs text-slate-800">
              {/* Row 1: Reporter vs Reported Target Context */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Reporter Card */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                    1. Reporting User:
                  </span>
                  <div className="flex items-center gap-3">
                    <img
                      src={inspectingReport.reporterAvatar || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200'}
                      alt={inspectingReport.reporterName}
                      className="w-11 h-11 rounded-xl object-cover border border-slate-200"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-slate-900 text-xs">{inspectingReport.reporterName}</h4>
                      <p className="text-[11px] text-slate-500 truncate">{inspectingReport.reporterEmail}</p>
                      <p className="text-[10px] text-slate-400 truncate">{inspectingReport.reporterCollege || 'Verified Student'}</p>
                    </div>
                  </div>
                </div>

                {/* Reported Target Card */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                    2. Reported Target / Entity:
                  </span>
                  <div className="flex items-center gap-3">
                    {inspectingReport.reportedUserAvatar ? (
                      <img
                        src={inspectingReport.reportedUserAvatar}
                        alt="Reported"
                        className="w-11 h-11 rounded-xl object-cover border border-slate-200"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
                        {inspectingReport.targetType === 'COURSE' ? <Video className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-slate-900 text-xs">{inspectingReport.targetTitle || inspectingReport.reportedUserName || 'Target Item'}</h4>
                      <p className="text-[11px] text-slate-500">Type: <strong className="uppercase">{inspectingReport.targetType}</strong></p>
                      {inspectingReport.reportedUserName && (
                        <p className="text-[10px] text-slate-400">User: {inspectingReport.reportedUserName}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2: Violation Reason & Full Statement */}
              <div className="p-4 bg-rose-50/60 border border-rose-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-800">
                    Violation Category:
                  </span>
                  <span className="px-2 py-0.5 rounded font-bold text-rose-700 bg-rose-100 text-xs">
                    {inspectingReport.reason}
                  </span>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-rose-200/80 text-xs text-slate-800 leading-relaxed">
                  "{inspectingReport.description}"
                </div>
              </div>

              {/* Row 3: Contextual Metadata (Video Timestamp / Class details / Transaction / Message) */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                  Associated Context & Artifacts:
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {inspectingReport.videoTimestamp && (
                    <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                      <span className="text-[10px] text-slate-400 font-bold block">Video Timestamp</span>
                      <p className="font-mono font-bold text-rose-600 text-xs">{inspectingReport.videoTimestamp}</p>
                      <p className="text-[10px] text-slate-500">Course: {inspectingReport.courseTitle || 'Prerecorded'}</p>
                    </div>
                  )}

                  {inspectingReport.coursePrice !== undefined && (
                    <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                      <span className="text-[10px] text-slate-400 font-bold block">Course Price</span>
                      <p className="font-bold text-amber-600 text-xs">{inspectingReport.coursePrice} Credits</p>
                      <p className="text-[10px] text-slate-500">Eligible for Admin Refund</p>
                    </div>
                  )}

                  {inspectingReport.classTeacherName && (
                    <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                      <span className="text-[10px] text-slate-400 font-bold block">Live Class Instructor</span>
                      <p className="font-bold text-slate-800 text-xs">{inspectingReport.classTeacherName}</p>
                      <p className="text-[10px] text-slate-500">Learner: {inspectingReport.classLearnerName || 'Participant'}</p>
                    </div>
                  )}

                  {inspectingReport.filename && (
                    <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                      <span className="text-[10px] text-slate-400 font-bold block">Attached File</span>
                      <p className="font-bold text-blue-600 text-xs truncate">{inspectingReport.filename}</p>
                    </div>
                  )}
                </div>

                {/* Message Snippet */}
                {inspectingReport.messageSnippet && (
                  <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1">
                    <span className="text-[10px] text-slate-400 font-bold block">Reported Direct Message</span>
                    <p className="italic text-xs text-slate-800">"{inspectingReport.messageSnippet}"</p>
                  </div>
                )}
              </div>

              {/* Row 4: Evidence File Lightbox */}
              {inspectingReport.evidence && inspectingReport.evidence.length > 0 && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                    Evidence Attachments ({inspectingReport.evidence.length}):
                  </span>
                  <div className="flex flex-wrap gap-3">
                    {inspectingReport.evidence.map((ev, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-white rounded-xl border border-slate-200 flex items-center gap-3"
                      >
                        <ImageIcon className="w-5 h-5 text-blue-600" />
                        <div className="min-w-0">
                          <p className="font-bold text-xs text-slate-900 truncate">{ev.filename || 'Proof.png'}</p>
                          <p className="text-[10px] text-slate-400">Submitted by reporter</p>
                        </div>
                        {ev.fileUrl && (
                          <a
                            href={ev.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                            title="Open Full File"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Row 5: Admin Notes & Resolution Input */}
              <div className="space-y-3 p-4 bg-blue-50/50 border border-blue-200 rounded-2xl">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-900 block">
                  Administration Notes & Resolution:
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Internal Investigation Notes:
                    </label>
                    <textarea
                      value={adminNote}
                      onChange={(e) => setAdminNote(e.target.value)}
                      placeholder="Notes for fellow moderators..."
                      rows={3}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Resolution Message (Sent to Reporter):
                    </label>
                    <textarea
                      value={resolutionText}
                      onChange={(e) => setResolutionText(e.target.value)}
                      placeholder="Explain the outcome to the reporting student..."
                      rows={3}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer: Action Buttons */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
              {/* Left Actions: Refund & User Status */}
              <div className="flex flex-wrap items-center gap-2">
                {inspectingReport.refundStatus !== 'REFUNDED' && (
                  <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-300 p-1 rounded-xl">
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={refundAmount}
                      onChange={(e) => setRefundAmount(Number(e.target.value))}
                      className="w-12 px-2 py-1 bg-white border border-amber-200 rounded-lg text-xs font-bold text-amber-900"
                    />
                    <button
                      onClick={handleRefund}
                      disabled={actionInProgress === 'REFUND'}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <Coins className="w-3 h-3" />
                      <span>Refund Credits</span>
                    </button>
                  </div>
                )}

                {inspectingReport.reportedUserId && (
                  <button
                    onClick={() => handleExecuteAction('SUSPEND_USER')}
                    className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Suspend User
                  </button>
                )}

                {inspectingReport.courseId && (
                  <button
                    onClick={() => handleExecuteAction('REMOVE_COURSE')}
                    className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Remove Course
                  </button>
                )}
              </div>

              {/* Right Actions: Workflow Status */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleExecuteAction('REQUEST_INFO')}
                  className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Request Info
                </button>

                <button
                  onClick={() => handleExecuteAction('UNDER_REVIEW')}
                  className="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Mark Under Review
                </button>

                <button
                  onClick={() => handleExecuteAction('REJECT')}
                  className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Reject / Close
                </button>

                <button
                  onClick={() => handleExecuteAction('RESOLVE')}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Resolve Case</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
