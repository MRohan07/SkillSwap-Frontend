import React, { useState } from 'react';
import {
  X,
  ArrowDownLeft,
  ArrowUpRight,
  Sparkles,
  ShieldCheck,
  CheckCircle,
  Coins,
  RefreshCw,
  Award,
  Gift,
  Share2,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TransactionType } from '../../types';

export const WalletModal: React.FC = () => {
  const { currentUser, transactions, walletModalOpen, setWalletModalOpen, setReferralModalOpen, openReportModal } = useApp();
  const [filter, setFilter] = useState<'ALL' | 'EARNED' | 'SPENT'>('ALL');

  if (!walletModalOpen) return null;

  // Filter transactions for this user
  const userTransactions = transactions.filter(
    (t) => t.fromUserId === currentUser.id || t.toUserId === currentUser.id
  );

  const filteredTransactions = userTransactions.filter((tx) => {
    const isIncome = tx.toUserId === currentUser.id;
    if (filter === 'EARNED') return isIncome;
    if (filter === 'SPENT') return !isIncome;
    return true;
  });

  const totalEarned = userTransactions
    .filter((t) => t.toUserId === currentUser.id && t.transactionType !== 'INITIAL_CREDIT')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalSpent = userTransactions
    .filter((t) => t.fromUserId === currentUser.id)
    .reduce((acc, t) => acc + t.amount, 0);

  const getTxIcon = (type: TransactionType, isIncome: boolean) => {
    if (type === 'INITIAL_CREDIT') return <Sparkles className="w-4 h-4 text-amber-600" />;
    if (type === 'CHALLENGE_REWARD') return <Award className="w-4 h-4 text-indigo-600" />;
    if (type === 'REFUND') return <RefreshCw className="w-4 h-4 text-sky-600" />;
    if (type === 'REFERRAL_BONUS') return <Gift className="w-4 h-4 text-emerald-600" />;
    if (isIncome) return <ArrowDownLeft className="w-4 h-4 text-emerald-600" />;
    return <ArrowUpRight className="w-4 h-4 text-rose-600" />;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white relative">
          <button
            onClick={() => setWalletModalOpen(false)}
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shadow-inner">
              🪙
            </div>
            <div>
              <h2 className="text-xl font-bold">Credit Wallet</h2>
              <p className="text-xs text-amber-100">
                SkillSwap Internal Currency, Teacher Settlements & Peer Escrow Ledger
              </p>
            </div>
          </div>

          {/* Balance Cards */}
          <div className="grid grid-cols-3 gap-3 mt-6">
            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 border border-white/20">
              <span className="text-[11px] font-medium text-amber-100 block">Current Balance</span>
              <span className="text-2xl font-black tracking-tight">{currentUser.credits}</span>
              <span className="text-[10px] text-amber-200 ml-1">Credits</span>
            </div>
            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 border border-white/20">
              <span className="text-[11px] font-medium text-amber-100 block">Total Earned</span>
              <span className="text-2xl font-black tracking-tight">+{totalEarned}</span>
              <span className="text-[10px] text-emerald-200 ml-1">By teaching & courses</span>
            </div>
            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 border border-white/20">
              <span className="text-[11px] font-medium text-amber-100 block">Total Spent</span>
              <span className="text-2xl font-black tracking-tight">−{totalSpent}</span>
              <span className="text-[10px] text-rose-200 ml-1">On learning</span>
            </div>
          </div>
        </div>

        {/* Refer Friends Bonus Banner */}
        <div className="p-3 bg-amber-50/90 border-b border-amber-200 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-amber-900">
            <Gift className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Refer a Friend:</strong> Both get <strong>+25 Free Credits</strong> instantly!
            </span>
          </div>
          <button
            onClick={() => {
              setWalletModalOpen(false);
              setReferralModalOpen(true);
            }}
            className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs transition-colors shrink-0 cursor-pointer"
          >
            Invite & Earn →
          </button>
        </div>

        {/* Platform Economy Rules Banner */}
        <div className="p-3 bg-slate-50 border-b border-slate-200 text-xs text-slate-600 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span>
              <strong>Mutual Exchange:</strong> 0 Cr (Free)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
            <span>
              <strong>Recorded Courses:</strong> 1–3 Cr
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
            <span>
              <strong>1-on-1 Class:</strong> 5 Cr
            </span>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">Transaction History</h3>
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setFilter('ALL')}
              className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                filter === 'ALL' ? 'bg-white shadow-xs text-slate-900 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              All ({userTransactions.length})
            </button>
            <button
              onClick={() => setFilter('EARNED')}
              className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                filter === 'EARNED' ? 'bg-white shadow-xs text-emerald-700 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Earned
            </button>
            <button
              onClick={() => setFilter('SPENT')}
              className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                filter === 'SPENT' ? 'bg-white shadow-xs text-rose-700 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Spent
            </button>
          </div>
        </div>

        {/* Transactions List */}
        <div className="flex-1 overflow-y-auto p-4 divide-y divide-slate-100">
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <Coins className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-600">No transactions found</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Earn credits by creating courses or teaching 1-on-1 live classes!
              </p>
            </div>
          ) : (
            filteredTransactions.map((tx) => {
              const isIncome = tx.toUserId === currentUser.id;
              return (
                <div key={tx.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        isIncome ? 'bg-emerald-50' : 'bg-rose-50'
                      }`}
                    >
                      {getTxIcon(tx.transactionType, isIncome)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{tx.description}</p>
                      <p className="text-[11px] text-slate-400">
                        {new Date(tx.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        •{' '}
                        <span className="font-medium uppercase text-[10px] text-slate-500">
                          {tx.transactionType.replace(/_/g, ' ')}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span
                        className={`text-sm font-extrabold ${
                          isIncome ? 'text-emerald-600' : 'text-slate-800'
                        }`}
                      >
                        {isIncome ? `+${tx.amount}` : `−${tx.amount}`}
                      </span>
                      <span className="text-xs text-slate-400 ml-1">Credits</span>
                      <div className="text-[10px] font-semibold text-emerald-600 flex items-center justify-end gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Verified
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        openReportModal({
                          targetType: 'TRANSACTION',
                          transactionId: tx.id,
                          transactionAmount: tx.amount,
                          transactionType: tx.transactionType,
                          transactionDescription: tx.description,
                          targetTitle: `Transaction: ${tx.description} (${tx.amount} Cr)`,
                        })
                      }
                      className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                      title="Dispute or Report Transaction"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1.5 font-medium text-slate-600">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            Atomic Escrow Protection & Double-Spend Prevention
          </span>
          <button
            onClick={() => setWalletModalOpen(false)}
            className="px-5 py-2 bg-slate-900 text-white rounded-xl font-bold text-xs hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
