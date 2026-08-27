import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Review } from '../../types';
import {
  Star,
  Search,
  EyeOff,
  Trash2,
} from 'lucide-react';
import { ConfirmationModal } from './ConfirmationModal';

export const AdminReviewsView: React.FC = () => {
  const { reviews, refreshAppData, showToast } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [reviewToModerate, setReviewToModerate] = useState<{ review: Review; action: 'HIDE' | 'DELETE' } | null>(null);

  const filteredReviews = reviews.filter((r) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        r.reviewerName.toLowerCase().includes(q) ||
        (r.targetUserName && r.targetUserName.toLowerCase().includes(q)) ||
        r.comment.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleConfirmModerate = async (_reason?: string) => {
    if (!reviewToModerate) return;
    const action = reviewToModerate.action === 'DELETE' ? 'delete' : 'hide';
    await api.admin.reviewAction(reviewToModerate.review.id, action);
    await refreshAppData();

    showToast({
      type: 'info',
      title: 'Review Moderated',
      message: `Review #${reviewToModerate.review.id} action: ${reviewToModerate.action}.`,
    });
    setReviewToModerate(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 ">
            Peer Feedback & Review Moderation
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Ensure fairness and respectful dialogue in peer feedback, suppress abusive comments, and audit rating integrity.
          </p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search reviews by student, mentor, or comment text..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 font-medium focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-hidden transition-all"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filteredReviews.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-400 text-xs">
            No reviews matching your search.
          </div>
        ) : (
          filteredReviews.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2">
                  <div className="flex items-center text-amber-500 font-bold text-xs">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i}>{i < r.rating ? '★' : '☆'}</span>
                    ))}
                  </div>
                  <span className="text-xs text-slate-400 font-medium">({r.rating}/5)</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-xs text-slate-500">{r.createdAt}</span>
                </div>

                <p className="text-xs text-slate-700 font-medium italic">
                  "{r.comment}"
                </p>

                <p className="text-[11px] text-slate-400">
                  From <strong className="text-slate-700 ">{r.reviewerName}</strong>
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setReviewToModerate({ review: r, action: 'HIDE' })}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <EyeOff className="w-3.5 h-3.5" /> Redact / Hide
                </button>

                <button
                  onClick={() => setReviewToModerate({ review: r, action: 'DELETE' })}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmationModal
        isOpen={!!reviewToModerate}
        onClose={() => setReviewToModerate(null)}
        onConfirm={handleConfirmModerate}
        title={`Moderate Review by ${reviewToModerate?.review.reviewerName}`}
        message={`Action: ${reviewToModerate?.action}. This action will be logged in the immutable audit trail.`}
        confirmLabel="Execute Moderation"
        variant="danger"
        requireReason={true}
        reasonPlaceholder="Violation reason (e.g. Hate speech, Spam, False accusation)..."
      />
    </div>
  );
};
