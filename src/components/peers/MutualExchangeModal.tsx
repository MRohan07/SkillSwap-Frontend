import React, { useState } from 'react';
import {
  X,
  Calendar,
  Clock,
  Sparkles,
  ArrowRightLeft,
  ShieldCheck,
  Send,
  CheckCircle2,
  ArrowLeft,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { calculateSkillMatch } from '../../services/matchmaker';
import { User } from '../../types';

interface MutualExchangeModalProps {
  onExchangeRequested?: (sessionId: string) => void;
}

const MutualExchangeDialog: React.FC<{
  targetUser: User;
  currentUser: User;
  onClose: () => void;
  onSuccess: (sessionId: string) => void;
}> = ({ targetUser, currentUser, onClose, onSuccess }) => {
  const { showToast, refreshAppData } = useApp();

  const match = calculateSkillMatch(currentUser, targetUser);

  const initialMySkill =
    (match.canTeachThem && match.canTeachThem[0]) ||
    (currentUser.teachSkills && currentUser.teachSkills[0]) ||
    'Python';

  const initialTheirSkill =
    (match.theyCanTeachYou && match.theyCanTeachYou[0]) ||
    (targetUser.teachSkills && targetUser.teachSkills[0]) ||
    'Java';

  const [myTeachingSkill, setMyTeachingSkill] = useState<string>(initialMySkill);
  const [theirTeachingSkill, setTheirTeachingSkill] = useState<string>(initialTheirSkill);
  const [date, setDate] = useState('Tomorrow');
  const [time, setTime] = useState('5:00 PM - 7:00 PM (2 Hours)');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSendRequest = async (e?: React.MouseEvent | React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await api.classes.request({
        teacherId: targetUser.id,
        skill: `${theirTeachingSkill} ↔ ${myTeachingSkill}`,
        type: 'MUTUAL_EXCHANGE',
        date,
        time,
        notes: notes.trim() || `Mutual Skill Swap: I teach you ${myTeachingSkill}, you teach me ${theirTeachingSkill}.`,
        isMutualExchange: true,
      });

      if (res.success && (res.session || res.request)) {
        const createdSession = res.session || res.request!;
        await refreshAppData();
        showToast({
          type: 'success',
          title: 'Proposal Sent',
          message: `Free exchange proposal sent to ${targetUser.name}.`,
        });
        onSuccess(createdSession.id);
      } else {
        showToast({
          type: 'error',
          title: 'Unable to send exchange proposal',
          message: res.error || 'Please try again.',
        });
      }
    } catch {
      showToast({
        type: 'error',
        title: 'Unable to send exchange proposal',
        message: 'Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header with Back button */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 text-white relative shrink-0">
          <div className="flex items-center justify-between gap-2 mb-3">
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); onClose(); }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold backdrop-blur-md transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={(e) => { e.preventDefault(); onClose(); }}
              className="p-1.5 text-white/80 hover:text-white rounded-full hover:bg-white/20 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-white/20">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-lg font-black tracking-tight">100% Mutual Skill Swap Proposal</h3>
              <p className="text-xs text-emerald-100 font-medium">0 Credits • Free Peer-to-Peer Two-Way Class</p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1 text-slate-800 text-xs">
          {/* Two-Way Exchange Visualizer */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative">
              {/* Left Column: You Teach */}
              <div className="space-y-1.5 bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs">
                <div className="flex items-center gap-2">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-7 h-7 rounded-lg object-cover border"
                  />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 block">
                      You Teach ({currentUser.name})
                    </span>
                  </div>
                </div>
                <select
                  value={myTeachingSkill}
                  onChange={(e) => setMyTeachingSkill(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-emerald-50/70 border border-emerald-300 rounded-lg text-xs font-bold text-emerald-950 focus:outline-none"
                >
                  {(currentUser.teachSkills || ['Python']).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Right Column: They Teach */}
              <div className="space-y-1.5 bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs">
                <div className="flex items-center gap-2">
                  <img
                    src={targetUser.avatar}
                    alt={targetUser.name}
                    className="w-7 h-7 rounded-lg object-cover border"
                  />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block">
                      They Teach ({targetUser.name})
                    </span>
                  </div>
                </div>
                <select
                  value={theirTeachingSkill}
                  onChange={(e) => setTheirTeachingSkill(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-blue-50/70 border border-blue-300 rounded-lg text-xs font-bold text-blue-950 focus:outline-none"
                >
                  {(targetUser.teachSkills || ['Java']).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Date & Time Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Suggested Date:
              </label>
              <select
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-500 focus:outline-none"
              >
                <option value="Today">Today</option>
                <option value="Tomorrow">Tomorrow</option>
                <option value="This Friday">This Friday</option>
                <option value="This Saturday">This Saturday</option>
                <option value="This Sunday">This Sunday</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Proposed Time:
              </label>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-500 focus:outline-none"
              >
                <option value="4:00 PM - 6:00 PM (2 Hours)">4:00 PM - 6:00 PM (2 Hours)</option>
                <option value="5:00 PM - 7:00 PM (2 Hours)">5:00 PM - 7:00 PM (2 Hours)</option>
                <option value="6:00 PM - 8:00 PM (2 Hours)">6:00 PM - 8:00 PM (2 Hours)</option>
                <option value="7:00 PM - 9:00 PM (2 Hours)">7:00 PM - 9:00 PM (2 Hours)</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Custom Exchange Agenda:
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={`e.g. 1st Hour: I'll teach ${myTeachingSkill} fundamentals. 2nd Hour: You walk me through ${theirTeachingSkill} design patterns.`}
              rows={3}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Zero Credits Badge */}
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <div>
                <p className="text-xs font-bold text-slate-900">Zero Transaction Fees</p>
                <p className="text-[10px] text-slate-500">Mutual skill matches require 0 credits from either student wallet.</p>
              </div>
            </div>
            <span className="px-3 py-1 bg-emerald-600 text-white font-black text-xs rounded-lg">
              0 Credits
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); onClose(); }}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSendRequest}
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/20 disabled:opacity-50 flex items-center gap-2 transition-all cursor-pointer"
          >
            {isSubmitting ? (
              <span>Sending Proposal...</span>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Send Free Exchange Proposal (0 Cr)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export const MutualExchangeModal: React.FC<MutualExchangeModalProps> = ({ onExchangeRequested }) => {
  const { mutualExchangeModalUser, setMutualExchangeModalUser, currentUser } = useApp();

  if (!mutualExchangeModalUser || !currentUser) return null;

  return (
    <MutualExchangeDialog
      targetUser={mutualExchangeModalUser}
      currentUser={currentUser}
      onClose={() => setMutualExchangeModalUser(null)}
      onSuccess={(sessionId) => {
        setMutualExchangeModalUser(null);
        if (onExchangeRequested) {
          onExchangeRequested(sessionId);
        }
      }}
    />
  );
};
