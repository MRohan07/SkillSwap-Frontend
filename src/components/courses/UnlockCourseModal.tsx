import React, { useState } from 'react';
import {
  X,
  Lock,
  Unlock,
  Coins,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Download,
  Film,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ContentItem } from '../../types';
import { CoverArtwork } from '../common/CoverArtwork';

interface UnlockCourseModalProps {
  course: ContentItem | null;
  onClose: () => void;
  onConfirmUnlock: (courseId: string) => Promise<void>;
}

export const UnlockCourseModal: React.FC<UnlockCourseModalProps> = ({
  course,
  onClose,
  onConfirmUnlock,
}) => {
  const { currentUser, setReferralModalOpen } = useApp();
  const [isProcessing, setIsProcessing] = useState(false);

  if (!course) return null;

  const price = course.creditPrice || 0;
  const userCredits = currentUser.credits || 0;
  const hasEnoughCredits = userCredits >= price;
  const remainingCredits = userCredits - price;

  const handleConfirm = async () => {
    if (!hasEnoughCredits) return;
    setIsProcessing(true);
    await onConfirmUnlock(course.id);
    setIsProcessing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-stone-800 flex items-center justify-between bg-stone-900 text-white shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 transition-colors cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Confirmation Required
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">Unlock Course with Credits</h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-white rounded-xl hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Details */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs text-stone-700">
          {/* Course Preview Pill */}
          <div className="flex items-start gap-3.5 p-3.5 bg-stone-50 border border-stone-200 rounded-2xl">
            <div className="w-24 h-16 rounded-xl overflow-hidden shrink-0 border border-stone-300">
              <CoverArtwork
                thumbnail={course.thumbnail}
                title={course.title}
                category={course.category}
                difficulty={course.difficulty}
                aspectRatio="video"
              />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold bg-stone-200 text-stone-800 px-2 py-0.5 rounded-md inline-block mb-1">
                {course.category} • {course.difficulty}
              </span>
              <h4 className="text-xs sm:text-sm font-bold text-stone-900 line-clamp-2 leading-snug">
                {course.title}
              </h4>
              <p className="text-[11px] text-stone-500 mt-0.5 truncate">
                By {course.creatorName} ({course.creatorCollege})
              </p>
            </div>
          </div>

          {/* Credit Math & Wallet Balance Breakdown */}
          <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600">
              Wallet Transaction Summary
            </h4>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-stone-600">Course Price:</span>
                <span className="font-bold text-amber-900 flex items-center gap-1 text-sm">
                  <Coins className="w-4 h-4 text-amber-600" />
                  <span>{price} {price === 1 ? 'Credit' : 'Credits'}</span>
                </span>
              </div>

              <div className="flex items-center justify-between border-t border-amber-200/60 pt-2">
                <span className="text-stone-600">Your Current Balance:</span>
                <span className="font-bold text-stone-900">🪙 {userCredits} Credits</span>
              </div>

              <div className="flex items-center justify-between border-t border-amber-200/60 pt-2">
                <span className="font-bold text-stone-800">Balance After Unlock:</span>
                <span
                  className={`font-bold ${
                    hasEnoughCredits ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  🪙 {hasEnoughCredits ? remainingCredits : 'Insufficient'} Credits
                </span>
              </div>
            </div>

            {!hasEnoughCredits && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>You need {price - userCredits} more credit(s) to unlock.</span>
                </div>
                <p className="text-[11px] text-rose-700">
                  Earn credits immediately by hosting a masterclass, solving challenges, or inviting campus classmates.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setReferralModalOpen(true);
                  }}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs"
                >
                  Refer Friends (+25 Credits Each)
                </button>
              </div>
            )}
          </div>

          {/* Included Features */}
          <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-2xl space-y-2 text-xs">
            <h5 className="font-bold text-stone-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              What is included in this unlock:
            </h5>
            <div className="space-y-1.5 text-stone-600 text-[11px]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Full access to HD video chapters and player</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Downloadable lecture notes, PDF summaries, and project code</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Permanent lifetime access in your learning library</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>Credits go directly to student instructor <strong>{course.creatorName}</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-stone-700 text-xs font-bold transition-all cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back / Cancel
          </button>

          <button
            type="button"
            disabled={!hasEnoughCredits || isProcessing}
            onClick={handleConfirm}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-md active:scale-95 transition-all flex items-center gap-2 cursor-pointer ${
              hasEnoughCredits
                ? 'bg-stone-900 hover:bg-black text-white'
                : 'bg-stone-400 cursor-not-allowed'
            }`}
          >
            <Unlock className="w-4 h-4 text-amber-400" />
            {isProcessing ? 'Unlocking...' : `Confirm & Unlock (${price} Credits)`}
          </button>
        </div>
      </div>
    </div>
  );
};
