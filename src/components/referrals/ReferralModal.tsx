import React, { useState } from 'react';
import {
  X,
  Gift,
  Copy,
  CheckCircle2,
  Users,
  Coins,
  Sparkles,
  ArrowRight,
  Share2,
  Award,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface ReferralModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReferralModal: React.FC<ReferralModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, redeemReferralCode, showToast } = useApp();
  const [claimedCodeInput, setClaimedCodeInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const referralCode = currentUser.referralCode || `${currentUser.username.slice(0, 4).toUpperCase()}25`;
  const inviteUrl = `${window.location.origin}/join?ref=${referralCode}`;
  const totalEarnedCredits = (currentUser.referralCount || 0) * 25;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(referralCode);
    setCopied(true);
    showToast({
      type: 'success',
      title: 'Code Copied! 📋',
      message: `Referral code "${referralCode}" copied to clipboard.`,
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    showToast({
      type: 'success',
      title: 'Invite Link Copied! 🔗',
      message: 'Share this link with campus friends to earn +25 credits.',
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClaimCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimedCodeInput.trim()) return;

    setIsSubmitting(true);
    const res = await redeemReferralCode(claimedCodeInput.trim());
    setIsSubmitting(false);

    if (res.success) {
      showToast({
        type: 'reward',
        title: 'Referral Claimed! 🎁',
        message: '+25 Credits have been credited to your Credit Wallet!',
      });
      setClaimedCodeInput('');
    } else {
      showToast({
        type: 'error',
        title: 'Claim Failed',
        message: res.error || 'Invalid referral code.',
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl shadow-inner">
              🎁
            </div>
            <div>
              <h2 className="text-xl font-bold">Refer Friends, Earn 25 Credits</h2>
              <p className="text-xs text-amber-100">
                Give 25 credits, get 25 credits for every campus classmate who joins!
              </p>
            </div>
          </div>

          {/* Quick Stats Banner */}
          <div className="grid grid-cols-2 gap-3 mt-5">
            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 border border-white/20">
              <span className="text-[11px] font-medium text-amber-100 block">Invited Students</span>
              <span className="text-2xl font-black">{currentUser.referralCount || 0}</span>
              <span className="text-[10px] text-amber-200 ml-1">Friends joined</span>
            </div>
            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 border border-white/20">
              <span className="text-[11px] font-medium text-amber-100 block">Referral Credits Earned</span>
              <span className="text-2xl font-black">+{totalEarnedCredits}</span>
              <span className="text-[10px] text-emerald-200 ml-1">🪙 Credits</span>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Your Unique Code Card */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Your Personal Referral Code:
            </label>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-3">
              <div>
                <span className="text-2xl font-mono font-black text-indigo-700 tracking-wider">
                  {referralCode}
                </span>
                <p className="text-[11px] text-slate-500 mt-0.5">Share with students across universities</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyCode}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                >
                  {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Code'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Share Link */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Direct Invite Link:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={inviteUrl}
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 font-mono focus:outline-hidden"
              />
              <button
                onClick={handleCopyLink}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Copy Link</span>
              </button>
            </div>
          </div>

          {/* Redeem Code Section (If user hasn't redeemed one yet) */}
          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
              Redeem a Friend's Referral Code:
            </h3>
            {currentUser.referredBy ? (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  You have already claimed your welcome referral bonus (+25 credits).
                </span>
              </div>
            ) : (
              <form onSubmit={handleClaimCode} className="flex gap-2">
                <input
                  type="text"
                  value={claimedCodeInput}
                  onChange={(e) => setClaimedCodeInput(e.target.value.toUpperCase())}
                  placeholder="Enter 6-digit code (e.g. HANI25)"
                  className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold uppercase tracking-wider focus:bg-white focus:border-indigo-500 focus:outline-hidden"
                />
                <button
                  type="submit"
                  disabled={isSubmitting || !claimedCodeInput.trim()}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>Claim +25 Cr</span>
                </button>
              </form>
            )}
          </div>

          {/* How It Works Explainer */}
          <div className="p-3 bg-amber-50/70 border border-amber-200/60 rounded-2xl space-y-1 text-[11px] text-amber-900">
            <div className="font-bold flex items-center gap-1.5 text-amber-950">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>How SkillSwap Referral Program Works:</span>
            </div>
            <p>1. Send your referral code or invitation link to classmates.</p>
            <p>2. When they create an account, they get <strong>+25 Bonus Credits</strong>.</p>
            <p>3. You instantly receive <strong>+25 Credits</strong> in your Credit Wallet.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
