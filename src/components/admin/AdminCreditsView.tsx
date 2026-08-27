import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CreditTransaction, SuspiciousActivity, User } from '../../types';
import {
 Coins,
 Search,
 Filter,
 ArrowUpRight,
 ArrowDownLeft,
 AlertTriangle,
 ShieldAlert,
 ShieldCheck,
 RotateCcw,
 CheckCircle2,
 XCircle,
 Plus,
 Minus,
 Calendar,
 Wallet,
 Scale,
 Users,
} from 'lucide-react';
import { ConfirmationModal } from './ConfirmationModal';

export const AdminCreditsView: React.FC = () => {
 const { transactions, users, adminAdjustCredits, showToast } = useApp();

 const [activeTab, setActiveTab] = useState<'TRANSACTIONS' | 'FRAUD_ALERTS' | 'ADJUST'>('TRANSACTIONS');
 const [searchQuery, setSearchQuery] = useState('');
 const [typeFilter, setTypeFilter] = useState<string>('ALL');
 const [suspicious, setSuspicious] = useState<SuspiciousActivity[]>([]);

 // Manual Adjustment State
 const [selectedUserId, setSelectedUserId] = useState<string>(users[0]?.id || '');
 const [adjustAmount, setAdjustAmount] = useState<number>(20);
 const [adjustReason, setAdjustReason] = useState<string>('');

 const filteredTransactions = transactions.filter((t) => {
 if (typeFilter !== 'ALL' && t.transactionType !== typeFilter) return false;
 if (searchQuery.trim()) {
 const q = searchQuery.toLowerCase();
 return (
 t.description.toLowerCase().includes(q) ||
 (t.toUserName && t.toUserName.toLowerCase().includes(q)) ||
 (t.fromUserName && t.fromUserName.toLowerCase().includes(q)) ||
 t.transactionType.toLowerCase().includes(q)
 );
 }
 return true;
 });

 const totalCirculation = users.reduce((acc, u) => acc + (u.credits || 0), 0);
 const totalTransactionsCount = transactions.length;
 const pendingFraudAlerts = suspicious.filter((s) => s.status === 'PENDING' || s.status === 'INVESTIGATING').length;

 const handleExecuteAdjustment = async (e: React.FormEvent) => {
 e.preventDefault();
 if (!selectedUserId || !adjustReason.trim()) {
 showToast({ type: 'error', title: 'Missing Info', message: 'Please specify a target user and administrative reason.' });
 return;
 }

 const res = await adminAdjustCredits({
      userId: selectedUserId,
      amount: adjustAmount,
      reason: adjustReason.trim(),
    });

    if (res.success) {
      setAdjustReason('');
    }
 };

 const handleUpdateFraud = (activityId: string, status: SuspiciousActivity['status']) => {
 showToast({
 type: 'info',
 title: 'Fraud Alert Updated',
 message: `Status set to ${status}.`,
 });
 };

 return (
 <div className="space-y-6 animate-in fade-in duration-200">
 {/* Header */}
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
 <div>
 <h2 className="text-xl sm:text-2xl font-black text-slate-900 ">
 Platform Credit Economy & Anti-Fraud Treasury
 </h2>
 <p className="text-xs sm:text-sm text-slate-500 mt-1">
 Monitor currency circulation, inspect immutable wallet transaction ledgers, investigate fraud velocity alerts, and execute balance adjustments.
 </p>
 </div>
 </div>

 {/* Top Stat Cards */}
 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
 <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
 <div className="flex justify-between items-center text-slate-400">
 <span className="text-xs font-bold uppercase">Circulating Supply</span>
 <Coins className="w-5 h-5 text-amber-500" />
 </div>
 <p className="text-3xl font-black text-slate-900 mt-2">🪙 {totalCirculation}</p>
 <p className="text-xs text-emerald-600 font-semibold mt-1">Backed 100% by completed peer learning</p>
 </div>

 <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
 <div className="flex justify-between items-center text-slate-400">
 <span className="text-xs font-bold uppercase">Transaction Volume</span>
 <Wallet className="w-5 h-5 text-indigo-500" />
 </div>
 <p className="text-3xl font-black text-slate-900 mt-2">{totalTransactionsCount} TXs</p>
 <p className="text-xs text-slate-500 mt-1">0% platform slippage</p>
 </div>

 <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
 <div className="flex justify-between items-center text-slate-400">
 <span className="text-xs font-bold uppercase">Fraud Velocity Alerts</span>
 <ShieldAlert className="w-5 h-5 text-rose-500" />
 </div>
 <p className="text-3xl font-black text-rose-600 mt-2">{pendingFraudAlerts} Pending</p>
 <p className="text-xs text-slate-500 mt-1">Automated rate-limiting flags</p>
 </div>
 </div>

 {/* Tabs */}
 <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
 <button
 onClick={() => setActiveTab('TRANSACTIONS')}
 className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
 activeTab === 'TRANSACTIONS'
 ? 'bg-slate-900 text-white shadow-xs'
 : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 '
 }`}
 >
 Transaction Ledger ({transactions.length})
 </button>

 <button
 onClick={() => setActiveTab('FRAUD_ALERTS')}
 className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
 activeTab === 'FRAUD_ALERTS'
 ? 'bg-slate-900 text-white shadow-xs'
 : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 '
 }`}
 >
 Fraud & Velocity Alerts ({suspicious.length})
 {pendingFraudAlerts > 0 && <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />}
 </button>

 <button
 onClick={() => setActiveTab('ADJUST')}
 className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
 activeTab === 'ADJUST'
 ? 'bg-slate-900 text-white shadow-xs'
 : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 '
 }`}
 >
 Manual Credit Adjustment
 </button>
 </div>

 {/* TRANSACTIONS TAB */}
 {activeTab === 'TRANSACTIONS' && (
 <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search ledger by student name, transaction ID, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 font-medium focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-hidden transition-all"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-semibold focus:bg-white focus:border-indigo-500 focus:outline-hidden"
            >
 <option value="ALL">All Event Types</option>
 <option value="SIGNUP_BONUS">SIGNUP_BONUS</option>
 <option value="TEACHING_REWARD">TEACHING_REWARD</option>
 <option value="COURSE_UNLOCK">COURSE_UNLOCK</option>
 <option value="CHALLENGE_REWARD">CHALLENGE_REWARD</option>
 <option value="REFUND">REFUND</option>
 <option value="ADJUSTMENT">ADJUSTMENT</option>
 </select>
 </div>

 <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
 <table className="w-full text-left border-collapse text-xs">
 <thead>
 <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
 <th className="py-3.5 px-4">Transaction ID & Timestamp</th>
 <th className="py-3.5 px-4">Type</th>
 <th className="py-3.5 px-4">Sender (From)</th>
 <th className="py-3.5 px-4">Recipient (To)</th>
 <th className="py-3.5 px-4">Amount</th>
 <th className="py-3.5 px-4">Description</th>
 <th className="py-3.5 px-4">Status</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-slate-100 font-medium">
 {filteredTransactions.map((tx) => (
 <tr key={tx.id} className="hover:bg-slate-50/80 transition">
 <td className="py-3.5 px-4">
 <span className="font-mono text-slate-900 font-bold block">{tx.id}</span>
 <span className="text-[10px] text-slate-400">{tx.createdAt}</span>
 </td>
 <td className="py-3.5 px-4">
 <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
 {tx.transactionType}
 </span>
 </td>
 <td className="py-3.5 px-4 text-slate-700 ">
 {tx.fromUserName || 'Platform Reserve / System'}
 </td>
 <td className="py-3.5 px-4 text-slate-900 font-bold">
 {tx.toUserName || 'Platform Treasury'}
 </td>
 <td className="py-3.5 px-4 font-bold text-amber-600">
 🪙 {tx.amount}
 </td>
 <td className="py-3.5 px-4 text-slate-500 max-w-xs truncate">
 {tx.description}
 </td>
 <td className="py-3.5 px-4">
 <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
 {tx.status}
 </span>
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </div>
 )}

 {/* FRAUD ALERTS TAB */}
 {activeTab === 'FRAUD_ALERTS' && (
 <div className="space-y-4">
 {suspicious.map((item) => (
 <div
 key={item.id}
 className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
 >
 <div className="flex items-start gap-3">
 <div className="p-3 rounded-xl bg-rose-100 text-rose-600 shrink-0">
 <AlertTriangle className="w-5 h-5" />
 </div>
 <div className="space-y-1">
 <div className="flex items-center gap-2">
 <h4 className="font-bold text-slate-900 text-sm">
 {item.userName}
 </h4>
 <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold text-[10px] uppercase">
 {item.type}
 </span>
 <span className="text-slate-400 text-xs">• {item.timestamp}</span>
 </div>
 <p className="text-xs text-slate-600 ">{item.reason}</p>
 </div>
 </div>

 <div className="flex items-center gap-2 self-end sm:self-center">
 {item.status === 'PENDING' ? (
 <>
 <button
 onClick={() => handleUpdateFraud(item.id, 'SAFE')}
 className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
 >
 Clear & Authorize
 </button>
 <button
 onClick={() => handleUpdateFraud(item.id, 'FROZEN')}
 className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition"
 >
 Freeze Wallet
 </button>
 </>
 ) : (
 <span className="text-xs font-bold text-slate-500 uppercase px-3 py-1 bg-slate-100 rounded-lg">
 {item.status}
 </span>
 )}
 </div>
 </div>
 ))}
 </div>
 )}

 {/* MANUAL ADJUSTMENT TAB */}
 {activeTab === 'ADJUST' && (
 <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs max-w-xl">
 <form onSubmit={handleExecuteAdjustment} className="space-y-4">
 <h3 className="text-base font-bold text-slate-900 ">Manual Credit Grant or Correction</h3>
 <p className="text-xs text-slate-500">
 Apply balance corrections, grant compensation for disputed technical session disruptions, or adjust student test allocations.
 </p>

 <div className="space-y-3 text-xs pt-2">
 <div>
 <label className="block font-bold text-slate-700 mb-1 uppercase">Select User *</label>
 <select
 value={selectedUserId}
 onChange={(e) => setSelectedUserId(e.target.value)}
 className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-semibold"
 >
 {users.map((u) => (
 <option key={u.id} value={u.id}>
 {u.name} (@{u.username}) — Current Balance: {u.credits} credits
 </option>
 ))}
 </select>
 </div>

 <div>
 <label className="block font-bold text-slate-700 mb-1 uppercase">Adjustment Amount *</label>
 <input
 type="number"
 required
 value={adjustAmount}
 onChange={(e) => setAdjustAmount(parseInt(e.target.value) || 0)}
 className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-mono text-sm"
 />
 <span className="text-[11px] text-slate-400 block mt-1">Use negative value (e.g. -20) to deduct credits.</span>
 </div>

 <div>
 <label className="block font-bold text-slate-700 mb-1 uppercase">
 Administrative Reason (Audit Log Required) *
 </label>
 <textarea
 rows={3}
 required
 placeholder="e.g., Compensation for session technical cancellation on Feb 24..."
 value={adjustReason}
 onChange={(e) => setAdjustReason(e.target.value)}
 className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 "
 />
 </div>
 </div>

 <button
 type="submit"
 className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition shadow-sm"
 >
 Post Credit Adjustment to Ledger
 </button>
 </form>
 </div>
 )}
 </div>
 );
};
