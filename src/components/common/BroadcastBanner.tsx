import React, { useState, useMemo } from 'react';
import {
  Megaphone,
  AlertTriangle,
  X,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Info,
  Flame,
  Clock,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PlatformAnnouncement } from '../../types';

export const BroadcastBanner: React.FC = () => {
  const { announcements, currentUser } = useApp();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const activeAnnouncements = useMemo(() => {
    return (announcements || []).filter((a) => {
      if (!a.active) return false;
      if (dismissedIds.includes(a.id)) return false;
      if (a.targetAudience === 'ALL') return true;
      if (a.targetAudience === 'STUDENTS' && (!currentUser || currentUser.role !== 'admin')) return true;
      if (a.targetAudience === 'CREATORS') return true;
      if (a.targetAudience === 'TEACHERS' && currentUser && currentUser.teachSkills.length > 0) return true;
      return true;
    });
  }, [announcements, dismissedIds, currentUser]);

  if (activeAnnouncements.length === 0) return null;

  const current = activeAnnouncements[currentIndex % activeAnnouncements.length];
  const isExpanded = expandedId === current.id;

  const handleDismiss = (id: string) => {
    setDismissedIds((prev) => [...prev, id]);
    if (currentIndex >= activeAnnouncements.length - 1) {
      setCurrentIndex(0);
    }
  };

  const getPriorityTheme = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return {
          bg: 'bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 text-white shadow-md shadow-rose-900/10',
          badge: 'bg-white/20 text-white border border-white/30',
          icon: AlertTriangle,
        };
      case 'HIGH':
        return {
          bg: 'bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white shadow-md shadow-amber-900/10',
          badge: 'bg-white/20 text-white border border-white/30',
          icon: Flame,
        };
      default:
        return {
          bg: 'bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 text-white shadow-md shadow-blue-900/10',
          badge: 'bg-white/20 text-white border border-white/30',
          icon: Megaphone,
        };
    }
  };

  const theme = getPriorityTheme(current.priority);
  const Icon = theme.icon;
  const messageBody = current.content || current.message || '';

  return (
    <div className={`w-full relative z-40 transition-all ${theme.bg}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex items-center justify-between gap-3 text-xs">
          {/* Left: Icon & Badge */}
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
              <Icon className="w-3.5 h-3.5 text-white animate-pulse" />
            </div>

            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider ${theme.badge}`}>
                {current.priority === 'URGENT' ? 'Urgent Alert' : current.priority === 'HIGH' ? 'Important Notice' : 'Campus Broadcast'}
              </span>

              <span className="font-extrabold text-white text-xs sm:text-sm truncate">
                {current.title}
              </span>

              {!isExpanded && messageBody && (
                <span className="hidden md:inline text-white/90 text-xs truncate max-w-lg font-normal">
                  — {messageBody}
                </span>
              )}
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {messageBody && (
              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? null : current.id)}
                className="px-2 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold transition cursor-pointer"
              >
                {isExpanded ? 'Hide Details' : 'Read More'}
              </button>
            )}

            {activeAnnouncements.length > 1 && (
              <div className="flex items-center gap-1 bg-white/10 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => setCurrentIndex((prev) => (prev > 0 ? prev - 1 : activeAnnouncements.length - 1))}
                  className="p-1 hover:bg-white/20 rounded text-white"
                  title="Previous broadcast"
                >
                  <ChevronLeft className="w-3 h-3" />
                </button>
                <span className="text-[10px] font-mono font-bold px-1 text-white/90">
                  {currentIndex + 1}/{activeAnnouncements.length}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentIndex((prev) => (prev < activeAnnouncements.length - 1 ? prev + 1 : 0))}
                  className="p-1 hover:bg-white/20 rounded text-white"
                  title="Next broadcast"
                >
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => handleDismiss(current.id)}
              className="p-1.5 rounded-lg hover:bg-white/20 text-white/80 hover:text-white transition cursor-pointer"
              title="Dismiss banner"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Expandable Content Area */}
        {isExpanded && messageBody && (
          <div className="mt-2.5 pt-2.5 border-t border-white/20 text-xs text-white/95 leading-relaxed flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-1 duration-150">
            <p className="max-w-3xl font-medium">{messageBody}</p>
            <div className="flex items-center gap-3 text-[11px] text-white/80 shrink-0 font-medium">
              {current.authorName && <span>By {current.authorName}</span>}
              <span>• {new Date(current.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
