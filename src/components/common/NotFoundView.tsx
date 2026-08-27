import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Compass,
  ArrowLeft,
  Home,
  Users,
  BookOpen,
  Video,
  MessageSquare,
  ShieldCheck,
  LifeBuoy,
} from 'lucide-react';

interface NotFoundViewProps {
  onNavigateTab: (tab: string) => void;
  isAdmin?: boolean;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ onNavigateTab, isAdmin }) => {
  const { currentUser } = useApp();
  const userIsAdmin = isAdmin || currentUser?.role === 'admin';

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="max-w-xl w-full text-center space-y-8 bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xl">
        {/* Visual Badge */}
        <div className="relative inline-flex items-center justify-center">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-indigo-500/10 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-inner">
            <Compass className="w-12 h-12 stroke-[1.5] text-indigo-600 animate-pulse" />
          </div>
          <span className="absolute -top-2 -right-2 px-2.5 py-0.5 rounded-full bg-indigo-600 text-white font-black text-xs shadow-md">
            404
          </span>
        </div>

        {/* Header Text */}
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Page Not Found
          </h1>
          <p className="text-sm sm:text-base text-slate-500 max-w-md mx-auto leading-relaxed">
            Sorry, we couldn't find the page you're looking for. The link might be outdated or the page may have moved.
          </p>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {userIsAdmin ? (
            <>
              <button
                onClick={() => onNavigateTab('admin')}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-bold shadow-sm transition flex items-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Back to Admin Dashboard</span>
              </button>
              <button
                onClick={() => onNavigateTab('dashboard')}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition flex items-center gap-2 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Student Home</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => onNavigateTab('dashboard')}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-bold shadow-sm transition flex items-center gap-2 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Go to Dashboard</span>
              </button>
              <button
                onClick={() => onNavigateTab('peers')}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold transition flex items-center gap-2 cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>Find Peers</span>
              </button>
            </>
          )}
        </div>

        {/* Helpful Shortcut Links */}
        <div className="pt-6 border-t border-slate-100 text-left">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-3 text-center">
            Or explore these active areas:
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <button
              onClick={() => onNavigateTab('peers')}
              className="p-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 font-semibold transition flex flex-col items-center gap-1.5 cursor-pointer text-center"
            >
              <Users className="w-4 h-4 text-indigo-600" />
              <span>Peers</span>
            </button>
            <button
              onClick={() => onNavigateTab('learn')}
              className="p-2.5 rounded-xl bg-slate-50 hover:bg-violet-50 hover:text-violet-700 text-slate-700 font-semibold transition flex flex-col items-center gap-1.5 cursor-pointer text-center"
            >
              <BookOpen className="w-4 h-4 text-violet-600" />
              <span>Learn Library</span>
            </button>
            <button
              onClick={() => onNavigateTab('classes')}
              className="p-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 font-semibold transition flex flex-col items-center gap-1.5 cursor-pointer text-center"
            >
              <Video className="w-4 h-4 text-indigo-600" />
              <span>Live Classes</span>
            </button>
            <button
              onClick={() => onNavigateTab('messages')}
              className="p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 font-semibold transition flex flex-col items-center gap-1.5 cursor-pointer text-center"
            >
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              <span>Messages</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
