import React, { useState } from 'react';
import {
  X,
  Calendar,
  Clock,
  Video,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  Send,
  ArrowLeft,
  Star,
  Coins,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { User } from '../../types';

interface BookClassModalProps {
  onClassRequested?: (sessionId: string) => void;
}

const BookClassDialog: React.FC<{
  targetUser: User;
  currentUser: User;
  onClose: () => void;
  onSuccess: (sessionId: string) => void;
}> = ({ targetUser, currentUser, onClose, onSuccess }) => {
  const { showToast, refreshAppData } = useApp();

  const [selectedSkill, setSelectedSkill] = useState<string>(
    (targetUser.teachSkills && targetUser.teachSkills[0]) || 'General Tutoring'
  );
  const [date, setDate] = useState('Tomorrow');
  const [time, setTime] = useState('5:00 PM - 6:00 PM');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const cost = 5;
  const hasEnoughCredits = currentUser.credits >= cost;

  const handleSendRequest = async () => {
    if (!hasEnoughCredits) {
      showToast({
        type: 'error',
        title: 'Insufficient Credits',
        message: `You need 5 credits to request a 1-on-1 class (Current balance: ${currentUser.credits} credits).`,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await api.classes.request({
        teacherId: targetUser.id,
        skill: selectedSkill,
        type: 'ONE_ON_ONE',
        date,
        time,
        notes: notes.trim() || `Live 1-on-1 tutoring session in ${selectedSkill}.`,
      });

      if (result.success && result.session) {
        await refreshAppData();
        showToast({
          type: 'reward',
          title: 'Class Booking Request Sent! 📅',
          message: `Request delivered to ${targetUser.name}. They will receive an alert to accept.`,
        });
        onSuccess(result.session.id);
      } else {
        showToast({
          type: 'error',
          title: 'Request Failed',
          message: result.error || 'Failed to submit appointment request.',
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header with Back Button */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h3 className="text-base font-bold text-slate-900">Request 1-on-1 Live Class</h3>
              <p className="text-xs text-slate-500">Book an appointment with peer tutor</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Teacher profile pill & Form */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          <div className="flex items-center gap-3 p-3 bg-blue-50/60 border border-blue-100 rounded-xl">
            <img
              src={targetUser.avatar}
              alt={targetUser.name}
              className="w-12 h-12 rounded-xl object-cover border border-blue-200"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 truncate">{targetUser.name}</h4>
                <span className="text-xs font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  {targetUser.rating} ({targetUser.reviewCount})
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate">{targetUser.college}</p>
            </div>
          </div>

          {/* Skill Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Subject / Skill to Learn:
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(targetUser.teachSkills || ['Tutoring']).map((skill) => {
                const isSelected = selectedSkill === skill;
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => setSelectedSkill(skill)}
                    className={`px-3 py-2 text-xs font-semibold rounded-lg border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-200'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Preferred Date:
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
                Preferred Time:
              </label>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-500 focus:outline-none"
              >
                <option value="4:00 PM - 5:00 PM">4:00 PM - 5:00 PM</option>
                <option value="5:00 PM - 6:00 PM">5:00 PM - 6:00 PM</option>
                <option value="6:00 PM - 7:00 PM">6:00 PM - 7:00 PM</option>
                <option value="7:00 PM - 8:00 PM">7:00 PM - 8:00 PM</option>
                <option value="8:00 PM - 9:00 PM">8:00 PM - 9:00 PM</option>
              </select>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Learning Goals / Message:
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Can you explain Inheritance, Interfaces, and polymorphic method overriding with code examples?"
              rows={3}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Cost Summary Pill */}
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-600" />
              <div>
                <p className="text-xs font-bold text-slate-900">Standard 1-on-1 Class Fee</p>
                <p className="text-[10px] text-slate-500">5 credits transferred to tutor upon completion</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-sm font-black text-amber-700">5 Credits</span>
              <p className="text-[10px] text-slate-500">Balance: {currentUser.credits} Cr</p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-xl transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSendRequest}
            disabled={isSubmitting || !hasEnoughCredits}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 disabled:opacity-50 flex items-center gap-2 transition-all cursor-pointer"
          >
            {isSubmitting ? (
              <span>Submitting Request...</span>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Confirm & Send Request (5 Cr)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export const BookClassModal: React.FC<BookClassModalProps> = ({ onClassRequested }) => {
  const { bookClassModalUser, setBookClassModalUser, currentUser } = useApp();

  if (!bookClassModalUser || !currentUser) return null;

  return (
    <BookClassDialog
      targetUser={bookClassModalUser}
      currentUser={currentUser}
      onClose={() => setBookClassModalUser(null)}
      onSuccess={(sessionId) => {
        setBookClassModalUser(null);
        if (onClassRequested) {
          onClassRequested(sessionId);
        }
      }}
    />
  );
};
