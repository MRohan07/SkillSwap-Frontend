import React, { useState } from 'react';
import { User, MatchScoreResult } from '../../types';
import {
  Sparkles,
  MessageSquare,
  Video,
  Star,
  ExternalLink,
  GraduationCap,
  CheckCircle,
  ArrowRightLeft,
  UserPlus,
  UserCheck,
  ShieldAlert,
  Clock,
  Check,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface PeerCardProps {
  user: User;
  match: MatchScoreResult;
  onOpenMessage: (user: User) => void;
  onOpenPortfolio: (username: string) => void;
}

export const PeerCard: React.FC<PeerCardProps> = ({
  user,
  match,
  onOpenMessage,
  onOpenPortfolio,
}) => {
  const {
    currentUser,
    setBookClassModalUser,
    setMutualExchangeModalUser,
    sendPeerRequest,
    cancelSessionRequest,
    acceptSessionRequest,
    declineSessionRequest,
    openReportModal,
    requests,
    connections,
    sessions,
  } = useApp();

  const [isSendingReq, setIsSendingReq] = useState(false);
  const [isCancellingSession, setIsCancellingSession] = useState(false);
  const [isAcceptingSession, setIsAcceptingSession] = useState(false);
  const [isDecliningSession, setIsDecliningSession] = useState(false);

  // Check connection status
  const isConnected = (connections || []).some(
    (c) =>
      currentUser &&
      ((c.userId1 === currentUser.id && c.userId2 === user.id) ||
        (c.userId1 === user.id && c.userId2 === currentUser.id))
  );

  const hasPendingPeerRequest = (requests || []).some(
    (r) =>
      currentUser &&
      r.requesterId === currentUser.id &&
      r.receiverId === user.id &&
      r.status === 'PENDING'
  );

  // Check active pending session/proposal between currentUser and this peer
  const activePendingSession = (sessions || []).find(
    (s) =>
      s.status === 'PENDING' &&
      ((s.learnerId === currentUser?.id && s.teacherId === user.id) ||
        (s.teacherId === currentUser?.id && s.learnerId === user.id))
  );

  const activeScheduledSession = (sessions || []).find(
    (s) =>
      s.status === 'SCHEDULED' &&
      ((s.learnerId === currentUser?.id && s.teacherId === user.id) ||
        (s.teacherId === currentUser?.id && s.learnerId === user.id))
  );

  const hasSentProposal = activePendingSession && activePendingSession.learnerId === currentUser?.id;
  const hasReceivedProposal = activePendingSession && activePendingSession.teacherId === currentUser?.id;

  const handleSendRequest = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isSendingReq) return;
    setIsSendingReq(true);
    try {
      await sendPeerRequest(user.id);
    } finally {
      setIsSendingReq(false);
    }
  };

  const handleCancelProposal = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!activePendingSession || isCancellingSession) return;
    setIsCancellingSession(true);
    try {
      await cancelSessionRequest(activePendingSession.id);
    } finally {
      setIsCancellingSession(false);
    }
  };

  const handleAcceptProposal = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!activePendingSession || isAcceptingSession) return;
    setIsAcceptingSession(true);
    try {
      await acceptSessionRequest(activePendingSession.id);
    } finally {
      setIsAcceptingSession(false);
    }
  };

  const handleDeclineProposal = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!activePendingSession || isDecliningSession) return;
    setIsDecliningSession(true);
    try {
      await declineSessionRequest(activePendingSession.id);
    } finally {
      setIsDecliningSession(false);
    }
  };

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 bg-white flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-md ${
        match.isMutual
          ? 'border-emerald-300 ring-2 ring-emerald-100'
          : match.score >= 80
          ? 'border-blue-200'
          : 'border-slate-200'
      }`}
    >
      {/* Top Banner if Mutual Match */}
      {match.isMutual && (
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-4 py-1.5 text-xs font-bold flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-200" />
            100% Mutual Skill Match!
          </span>
          <span className="bg-white/20 px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider font-semibold">
            Free 0 Cr Skill Swap
          </span>
        </div>
      )}

      <div className="p-5 flex-1 flex flex-col">
        {/* User Header */}
        <div className="flex items-start gap-3.5">
          <div className="relative">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-14 h-14 rounded-2xl object-cover border-2 border-slate-100 shadow-xs"
            />
            {user.verified && (
              <CheckCircle className="w-4 h-4 text-blue-600 bg-white rounded-full absolute -bottom-1 -right-1" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm truncate">{user.name}</h3>
              <div className="flex items-center gap-1 text-amber-500 text-xs font-bold bg-amber-50 px-1.5 py-0.5 rounded-md">
                <Star className="w-3 h-3 fill-amber-400" />
                <span>{user.rating}</span>
              </div>
            </div>

            <p className="text-xs text-slate-500 font-medium">@{user.username}</p>

            <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-1">
              <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{user.college}</span>
            </div>
          </div>
        </div>

        {/* Bio */}
        {user.bio && (
          <p className="text-xs text-slate-600 mt-3 line-clamp-2 leading-relaxed">
            {user.bio}
          </p>
        )}

        {/* Skills Breakdown */}
        <div className="mt-4 space-y-2.5 flex-1">
          {/* Can Teach */}
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Can Teach:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(user.teachSkills || []).map((skill) => {
                const isMatch = (match.theyCanTeachYou || []).includes(skill);
                return (
                  <span
                    key={skill}
                    className={`text-xs px-2 py-0.5 rounded-md font-medium ${
                      isMatch
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {skill} {isMatch && '★'}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Wants to learn */}
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Wants to Learn:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(user.learnSkills || []).map((skill) => {
                const isMatch = (match.canTeachThem || []).includes(skill);
                return (
                  <span
                    key={skill}
                    className={`text-xs px-2 py-0.5 rounded-md font-medium ${
                      isMatch
                        ? 'bg-blue-100 text-blue-800 border border-blue-300 font-bold'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {skill} {isMatch && '★'}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-3.5 bg-slate-50 border-t border-slate-100 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          {/* Main Action: Mutual Free Exchange vs Class Booking */}
          {activeScheduledSession ? (
            <span className="flex-1 py-2 px-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs">
              <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Connected</span>
            </span>
          ) : hasSentProposal ? (
            <div className="flex-1 flex items-center gap-1.5">
              <span className="flex-1 py-2 px-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold flex items-center justify-center gap-1 shadow-xs">
                <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                <span className="truncate">Proposal Pending</span>
              </span>
              <button
                type="button"
                onClick={handleCancelProposal}
                disabled={isCancellingSession}
                className="py-2 px-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                title="Cancel Request"
              >
                <X className="w-3.5 h-3.5" />
                <span className="text-[11px]">{isCancellingSession ? '...' : 'Cancel'}</span>
              </button>
            </div>
          ) : hasReceivedProposal ? (
            <div className="flex-1 flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleAcceptProposal}
                disabled={isAcceptingSession}
                className="flex-1 py-2 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" />
                <span className="truncate">{isAcceptingSession ? 'Accepting...' : 'Accept'}</span>
              </button>
              <button
                type="button"
                onClick={handleDeclineProposal}
                disabled={isDecliningSession}
                className="py-2 px-2.5 rounded-xl border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : match.isMutual ? (
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); setMutualExchangeModalUser(user); }}
              className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Skill Swap (0 Cr)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={(e) => { e.preventDefault(); setBookClassModalUser(user); }}
              className="flex-1 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Book Class (5 Cr)</span>
            </button>
          )}

          {/* Connection Request Button */}
          {isConnected ? (
            <span
              className="py-2 px-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-1"
              title="Connected Peer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Connected</span>
            </span>
          ) : hasPendingPeerRequest ? (
            <span
              className="py-2 px-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold flex items-center gap-1"
              title="Request Pending"
            >
              <span className="hidden sm:inline">Pending</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={handleSendRequest}
              disabled={isSendingReq}
              className="py-2 px-3 rounded-xl border border-blue-200 bg-blue-50/60 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
              title="Send Connection Request"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Connect</span>
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/60">
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); onOpenMessage(user); }}
            className="flex-1 py-1.5 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
            <span>Message</span>
          </button>

          <button
            type="button"
            onClick={(e) => { e.preventDefault(); onOpenPortfolio(user.username); }}
            className="py-1.5 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            title="View Public Portfolio"
          >
            <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
            <span>Profile</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              openReportModal({
                targetType: 'PEER',
                reportedUserId: user.id,
                reportedUserName: user.name,
                reportedUserAvatar: user.avatar,
                reportedUserCollege: user.college,
                targetTitle: `Peer Profile: ${user.name}`,
              });
            }}
            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
            title="Report Peer Profile"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
