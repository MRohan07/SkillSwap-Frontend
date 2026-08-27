import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Session, ClassDispute } from '../../types';
import {
 GraduationCap,
 Scale,
 Search,
 Filter,
 CheckCircle2,
 XCircle,
 AlertTriangle,
 Clock,
 Coins,
 Calendar,
 Users,
 MessageSquare,
 ShieldCheck,
 RotateCcw,
 Eye,
 X,
} from 'lucide-react';
import { ConfirmationModal } from './ConfirmationModal';

export const AdminClassesView: React.FC = () => {
  const { sessions, disputes, cancelSessionRequest, refreshAppData, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'DISPUTES' | 'ALL_CLASSES' | 'UPCOMING'>('DISPUTES');
  const [searchQuery, setSearchQuery] = useState('');

  // Dispute inspection / resolution modal
  const [selectedDispute, setSelectedDispute] = useState<ClassDispute | null>(null);
  const [disputeAction, setDisputeAction] = useState<'RESOLVED_REFUND' | 'RESOLVED_RELEASED' | 'REJECTED' | null>(null);
  const [sessionToCancel, setSessionToCancel] = useState<Session | null>(null);

  const openDisputes = (disputes || []).filter((d) => d.status === 'OPEN' || d.status === 'UNDER_REVIEW');

  const filteredSessions = sessions.filter((s) => {
    if (activeTab === 'UPCOMING' && s.status !== 'SCHEDULED' && s.status !== 'IN_PROGRESS') return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        s.teacherName.toLowerCase().includes(q) ||
        s.learnerName.toLowerCase().includes(q) ||
        s.skill.toLowerCase().includes(q) ||
        (s.title && s.title.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleResolveDisputeConfirm = async (reason?: string) => {
    if (!selectedDispute || !disputeAction) return;

    showToast({
      type: 'success',
      title: 'Dispute Resolved',
      message: `Dispute #${selectedDispute.id} settled with action: ${disputeAction}.`,
    });
    setSelectedDispute(null);
    setDisputeAction(null);
  };

  const handleConfirmCancelClass = async (_reason?: string) => {
    if (!sessionToCancel) return;
    await cancelSessionRequest(sessionToCancel.id);
    showToast({
      type: 'info',
      title: 'Class Cancelled',
      message: `Session cancelled and credits refunded to learner.`,
    });
    setSessionToCancel(null);
  };

 return (
 <div className="space-y-6 animate-in fade-in duration-200">
 {/* Header */}
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
 <div>
 <h2 className="text-xl sm:text-2xl font-black text-slate-900 ">
 Peer Classes & Live Dispute Mediation
 </h2>
 <p className="text-xs sm:text-sm text-slate-500 mt-1">
 Oversee 1-on-1 skill swaps, group peer masterclasses, verify escrow settlement, and mediate class attendance grievances.
 </p>
 </div>
 </div>

 {/* Tabs */}
 <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
 <button
 onClick={() => setActiveTab('DISPUTES')}
 className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
 activeTab === 'DISPUTES'
 ? 'bg-slate-900 text-white shadow-xs'
 : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 '
 }`}
 >
 <Scale className="w-4 h-4 text-purple-500" />
 Dispute Resolution Queue ({openDisputes.length})
 {openDisputes.length > 0 && <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />}
 </button>

 <button
 onClick={() => setActiveTab('ALL_CLASSES')}
 className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
 activeTab === 'ALL_CLASSES'
 ? 'bg-slate-900 text-white shadow-xs'
 : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 '
 }`}
 >
 All Sessions ({sessions.length})
 </button>

 <button
 onClick={() => setActiveTab('UPCOMING')}
 className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
 activeTab === 'UPCOMING'
 ? 'bg-slate-900 text-white shadow-xs'
 : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 '
 }`}
 >
 Active / Scheduled ({sessions.filter((s) => s.status === 'SCHEDULED' || s.status === 'IN_PROGRESS').length})
 </button>
 </div>

 {/* DISPUTES QUEUE */}
 {activeTab === 'DISPUTES' && (
 <div className="space-y-4">
 {disputes.length === 0 ? (
 <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-400">
 <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
 <p className="font-semibold text-slate-700 ">All class sessions operating smoothly.</p>
 <p className="text-xs text-slate-400 mt-1">No open escrow disputes or teacher no-show claims.</p>
 </div>
 ) : (
 disputes.map((d) => (
 <div
 key={d.id}
 className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
 >
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
 <div className="flex items-center gap-3">
 <div className="p-3 rounded-xl bg-purple-100 text-purple-600">
 <Scale className="w-5 h-5" />
 </div>
 <div>
 <div className="flex items-center gap-2">
 <h3 className="font-bold text-slate-900 text-sm sm:text-base">
 {d.sessionTitle}
 </h3>
 <span
 className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
 d.status === 'OPEN'
 ? 'bg-rose-100 text-rose-700 '
 : d.status.startsWith('RESOLVED')
 ? 'bg-emerald-100 text-emerald-700 '
 : 'bg-slate-100 text-slate-600'
 }`}
 >
 {d.status}
 </span>
 </div>
 <p className="text-xs text-slate-500">
 Dispute filed by <strong className="text-slate-700 ">{d.learnerName}</strong> against mentor <strong className="text-slate-700 ">{d.teacherName}</strong> • {d.createdAt}
 </p>
 </div>
 </div>

 <div className="flex items-center gap-2">
 <div className="text-right">
 <span className="text-amber-600 font-bold text-xs flex items-center gap-1 justify-end">
 <Coins className="w-3.5 h-3.5" />
 {d.credits} Escrow Credits
 </span>
 </div>
 </div>
 </div>

 {/* Dispute Dossier / Evidence comparison */}
 <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
 <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200 space-y-1.5">
 <div className="flex justify-between font-bold text-rose-800 ">
 <span>Learner Complaint (Grievance):</span>
 <span className="text-[10px] uppercase font-mono">{d.disputeReason}</span>
 </div>
 <p className="text-slate-700 text-xs italic">
 "{d.learnerStatement}"
 </p>
 </div>

 <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-1.5">
 <div className="flex justify-between font-bold text-indigo-800 ">
 <span>Teacher / Mentor Statement:</span>
 <span className="text-[10px] text-slate-400">Response</span>
 </div>
 <p className="text-slate-700 text-xs italic">
 "{d.teacherStatement || 'Teacher has not yet submitted rebuttal.'}"
 </p>
 </div>
 </div>

 {/* Resolution Footer */}
 {d.status === 'OPEN' || d.status === 'UNDER_REVIEW' ? (
 <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 ">
 <span className="text-xs text-slate-500">
 Administrative Action: Decide escrow credit release or refund
 </span>

 <div className="flex items-center gap-2">
 <button
 onClick={() => {
 setSelectedDispute(d);
 setDisputeAction('RESOLVED_REFUND');
 }}
 className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
 >
 <RotateCcw className="w-3.5 h-3.5" />
 Full Refund to Learner ({d.credits} credits)
 </button>

 <button
 onClick={() => {
 setSelectedDispute(d);
 setDisputeAction('RESOLVED_RELEASED');
 }}
 className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
 >
 <CheckCircle2 className="w-3.5 h-3.5" />
 Release Credits to Teacher
 </button>

 <button
 onClick={() => {
 setSelectedDispute(d);
 setDisputeAction('REJECTED');
 }}
 className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold"
 >
 Reject Claim
 </button>
 </div>
 </div>
 ) : (
 <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex justify-between items-center text-slate-600 ">
 <span>
 Resolved by <strong>{d.resolvedBy}</strong> on {d.resolvedAt}
 </span>
 <span className="italic font-medium">"{d.resolutionNotes}"</span>
 </div>
 )}
 </div>
 ))
 )}
 </div>
 )}

 {/* ALL SESSIONS TABLE */}
 {activeTab !== 'DISPUTES' && (
 <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search classes by mentor, learner, topic..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 font-medium focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-hidden transition-all"
              />
            </div>
          </div>

 <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
 <table className="w-full text-left border-collapse text-xs">
 <thead>
 <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
 <th className="py-3.5 px-4">Class Topic / Skill</th>
 <th className="py-3.5 px-4">Format</th>
 <th className="py-3.5 px-4">Teacher / Mentor</th>
 <th className="py-3.5 px-4">Learner(s)</th>
 <th className="py-3.5 px-4">Scheduled Time</th>
 <th className="py-3.5 px-4">Escrow</th>
 <th className="py-3.5 px-4">Status</th>
 <th className="py-3.5 px-4 text-right">Actions</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-slate-100 font-medium">
 {filteredSessions.map((s) => (
 <tr key={s.id} className="hover:bg-slate-50/80 transition">
 <td className="py-3.5 px-4">
 <span className="font-bold text-slate-900 block">{s.title || s.skill}</span>
 <span className="text-[10px] text-slate-400">Duration: {s.durationMinutes} mins</span>
 </td>
 <td className="py-3.5 px-4">
 <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
 {s.type === 'MUTUAL_EXCHANGE' ? 'Mutual Swap' : s.type === 'GROUP_CLASS' ? 'Group Class' : '1-on-1 Class'}
 </span>
 </td>
 <td className="py-3.5 px-4 font-semibold text-slate-800 ">{s.teacherName}</td>
 <td className="py-3.5 px-4 text-slate-600 ">
 {s.type === 'GROUP_CLASS' ? `${s.participantIds?.length || 1} Enrolled` : s.learnerName}
 </td>
 <td className="py-3.5 px-4 text-slate-500">
 {s.date} at {s.time}
 </td>
 <td className="py-3.5 px-4 font-bold text-amber-600">
 {s.creditCost > 0 ? `🪙 ${s.creditCost}` : 'Free Swap'}
 </td>
 <td className="py-3.5 px-4">
 <span
 className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
 s.status === 'COMPLETED'
 ? 'bg-emerald-50 text-emerald-700 '
 : s.status === 'IN_PROGRESS'
 ? 'bg-indigo-50 text-indigo-700 '
 : s.status === 'CANCELLED'
 ? 'bg-rose-50 text-rose-700 '
 : 'bg-amber-50 text-amber-700 '
 }`}
 >
 {s.status}
 </span>
 </td>
 <td className="py-3.5 px-4 text-right">
 {s.status === 'SCHEDULED' && (
 <button
 onClick={() => setSessionToCancel(s)}
 className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-bold transition"
 >
 Cancel & Refund
 </button>
 )}
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </div>
 )}

 {/* Resolve Dispute Modal */}
 <ConfirmationModal
 isOpen={!!selectedDispute && !!disputeAction}
 onClose={() => {
 setSelectedDispute(null);
 setDisputeAction(null);
 }}
 onConfirm={handleResolveDisputeConfirm}
 title={`Confirm Dispute Resolution: ${disputeAction}`}
 message={
 disputeAction === 'RESOLVED_REFUND'
 ? `Learner will receive a full refund of ${selectedDispute?.credits} credits back to their wallet.`
 : disputeAction === 'RESOLVED_RELEASED'
 ? `Teacher will receive the escrow release payout of ${selectedDispute?.credits} credits.`
 : 'Dispute will be marked as rejected.'
 }
 confirmLabel="Execute Settlement"
 variant={disputeAction === 'RESOLVED_REFUND' ? 'danger' : 'success'}
 requireReason={true}
 reasonPlaceholder="Mandatory administrative justification for escrow ledger audit..."
 />

 {/* Cancel Session Modal */}
 <ConfirmationModal
 isOpen={!!sessionToCancel}
 onClose={() => setSessionToCancel(null)}
 onConfirm={handleConfirmCancelClass}
 title={`Cancel Class Session: ${sessionToCancel?.title || sessionToCancel?.skill}`}
 message="Cancelling this session will return any held escrow credits back to enrolled learners."
 confirmLabel="Cancel & Issue Refunds"
 variant="danger"
 requireReason={true}
 reasonPlaceholder="Specify reason for cancellation..."
 />
 </div>
 );
};
