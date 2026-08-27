import React, { useEffect, useState } from 'react';
import {
  X,
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  HelpCircle,
  Video,
  User,
  MessageSquare,
  Coins,
  RefreshCw,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Report } from '../../types';

export const MyReportsModal: React.FC = () => {
  const { myReportsModalOpen, setMyReportsModalOpen, currentUser } = useApp();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.reports.getMyReports();
      if (res.success && res.reports) {
        setReports(res.reports);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (myReportsModalOpen) {
      fetchReports();
    }
  }, [myReportsModalOpen]);

  if (!myReportsModalOpen || !currentUser) return null;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'RESOLVED':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 flex items-center gap-1 border border-emerald-300">
            <CheckCircle2 className="w-3 h-3" />
            Resolved
          </span>
        );
      case 'UNDER_REVIEW':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 flex items-center gap-1 border border-amber-300">
            <Clock className="w-3 h-3 animate-spin" />
            Under Review
          </span>
        );
      case 'NEED_MORE_INFORMATION':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800 flex items-center gap-1 border border-blue-300">
            <HelpCircle className="w-3 h-3" />
            Info Needed
          </span>
        );
      case 'REJECTED':
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-700 flex items-center gap-1 border border-slate-300">
            Closed
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-indigo-100 text-indigo-800 flex items-center gap-1 border border-indigo-300">
            <Clock className="w-3 h-3" />
            Submitted
          </span>
        );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150"
      onClick={() => setMyReportsModalOpen(false)}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 max-h-[92vh] flex flex-col transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="bg-slate-900 px-6 py-4.5 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white leading-snug">My Submitted Reports</h3>
              <p className="text-xs text-slate-400 mt-0.5">Track case status, investigation updates, and admin resolutions</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchReports}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => setMyReportsModalOpen(false)}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs text-slate-800">
          {reports.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-700">No Reports Filed</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                You haven't submitted any policy or safety reports. If you ever encounter an issue or dispute, you can file a report from any user profile, course, or live session.
              </p>
            </div>
          ) : (
            reports.map((rep) => (
              <div
                key={rep.id}
                className="bg-slate-50 hover:bg-white border border-slate-200 rounded-2xl p-4 transition-all shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200 text-xs">
                      {rep.id}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-slate-200 text-slate-700">
                      {rep.targetType}
                    </span>
                  </div>
                  {getStatusBadge(rep.status)}
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 text-xs">
                    Target: {rep.targetTitle || rep.reportedUserName || 'Reported Entity'}
                  </h4>
                  <p className="text-[11px] text-rose-600 font-semibold mt-0.5">
                    Reason: {rep.reason}
                  </p>
                  <p className="text-[11px] text-slate-600 mt-1 leading-relaxed bg-white p-2.5 rounded-xl border border-slate-100">
                    "{rep.description}"
                  </p>
                </div>

                {/* Video Timestamp or Attached Details */}
                <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                  {rep.videoTimestamp && (
                    <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 font-bold border border-rose-200 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Reported at Timestamp: {rep.videoTimestamp}
                    </span>
                  )}
                  {rep.refundStatus === 'REFUNDED' && (
                    <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold border border-emerald-200 flex items-center gap-1">
                      <Coins className="w-3 h-3" />
                      +{rep.refundedCredits || 1} Credits Refunded
                    </span>
                  )}
                  <span className="text-slate-400">
                    Filed: {new Date(rep.createdAt).toLocaleDateString()} at {new Date(rep.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {/* Admin Resolution Note */}
                {(rep.resolution || rep.adminNotes) && (
                  <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1">
                    <span className="text-[10px] font-extrabold text-blue-800 uppercase tracking-wider block">
                      Moderation Update:
                    </span>
                    <p className="text-[11px] text-blue-900 leading-relaxed font-medium">
                      {rep.resolution || rep.adminNotes}
                    </p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-slate-500">
            Total Filed: <strong>{reports.length}</strong> cases
          </span>
          <button
            onClick={() => setMyReportsModalOpen(false)}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
