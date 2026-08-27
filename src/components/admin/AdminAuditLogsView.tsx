import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FileText,
  Search,
  Download,
} from 'lucide-react';

export const AdminAuditLogsView: React.FC = () => {
  const { logs } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('ALL');

  const filteredLogs = (logs || []).filter((log) => {
    if (actionFilter !== 'ALL' && !log.action.includes(actionFilter)) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        log.action.toLowerCase().includes(q) ||
        log.adminName.toLowerCase().includes(q) ||
        (log.adminEmail && log.adminEmail.toLowerCase().includes(q)) ||
        (log.reason && log.reason.toLowerCase().includes(q)) ||
        (log.targetName && log.targetName.toLowerCase().includes(q)) ||
        log.targetType.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleExportCsv = () => {
    const headers = 'ID,Admin Name,Admin Email,Action,Target Type,Target ID,Reason,CreatedAt\n';
    const rows = (logs || [])
      .map(
        (l) =>
          `"${l.id}","${l.adminName}","${l.adminEmail || ''}","${l.action}","${l.targetType}","${l.targetId}","${l.reason || ''}","${l.createdAt}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skillswap-audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 ">
            Immutable Administrative Audit Trail
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Complete compliance logging of all moderator actions, user suspensions, role changes, credit adjustments, and course reviews.
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="px-4 py-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
        >
          <Download className="w-4 h-4" /> Export CSV Ledger
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search audit trail by admin email, action type, justification reason, or target ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 font-medium focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-hidden transition-all"
          />
        </div>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-semibold focus:bg-white focus:border-indigo-500 focus:outline-hidden"
        >
          <option value="ALL">All Actions</option>
          <option value="SUSPEND">Suspensions</option>
          <option value="UNSUSPEND">Reinstatements</option>
          <option value="VERIFY">Verifications</option>
          <option value="CREDIT">Credit Adjustments & Refunds</option>
          <option value="COURSE">Course Moderation</option>
          <option value="DISPUTE">Dispute Mediation</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
              <th className="py-3.5 px-4">Timestamp</th>
              <th className="py-3.5 px-4">Admin Operator</th>
              <th className="py-3.5 px-4">Action</th>
              <th className="py-3.5 px-4">Target Entity</th>
              <th className="py-3.5 px-4">Mandatory Justification / Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400">
                  No audit logs recorded yet.
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3.5 px-4">
                    <span className="font-mono text-slate-900 font-bold block text-[11px]">{new Date(log.createdAt).toLocaleString()}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-slate-900 block">{log.adminName}</span>
                    <span className="text-[10px] text-slate-500">{log.adminEmail}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold ${
                        log.action.includes('DELETE') || log.action.includes('SUSPEND') || log.action.includes('REJECT')
                          ? 'bg-rose-50 text-rose-700 '
                          : log.action.includes('APPROVE') || log.action.includes('VERIFY')
                          ? 'bg-emerald-50 text-emerald-700 '
                          : 'bg-indigo-50 text-indigo-700 '
                      }`}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="text-slate-800 font-bold block">
                      {log.targetName || log.targetType}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">ID: {log.targetId}</span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 max-w-sm">
                    {log.reason ? (
                      <span className="italic">"{log.reason}"</span>
                    ) : (
                      <span className="text-slate-400 text-[11px]">System automated</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
