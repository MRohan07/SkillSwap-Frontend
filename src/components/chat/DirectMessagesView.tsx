import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import {
  MessageSquare,
  Send,
  Video,
  ArrowRightLeft,
  Search,
  ExternalLink,
  CheckCheck,
  Paperclip,
  Smile,
  Image as ImageIcon,
  ShieldAlert,
} from 'lucide-react';
import { User, DirectMessage } from '../../types';
import { calculateSkillMatch } from '../../services/matchmaker';

interface DirectMessagesViewProps {
  initialPeer?: User | null;
  onOpenPortfolio: (username: string) => void;
}

export const DirectMessagesView: React.FC<DirectMessagesViewProps> = ({
  initialPeer,
  onOpenPortfolio,
}) => {
  const {
    currentUser,
    users,
    messages,
    sendDirectMessage,
    openReportModal,
    setBookClassModalUser,
    setMutualExchangeModalUser,
    showToast,
  } = useApp();

  if (!currentUser) return null;

  const otherUsers = users.filter((u) => u.id !== currentUser.id && u.status === 'active');
  const [selectedUser, setSelectedUser] = useState<User | null>(
    initialPeer || otherUsers[0] || null
  );
  const [search, setSearch] = useState('');
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialPeer) {
      setSelectedUser(initialPeer);
    } else if (!selectedUser && otherUsers.length > 0) {
      setSelectedUser(otherUsers[0]);
    }
  }, [initialPeer, otherUsers]);

  // Filter messages for current thread
  const threadMessages = (messages || []).filter(
    (m) =>
      selectedUser &&
      ((m.senderId === currentUser.id && m.receiverId === selectedUser.id) ||
        (m.senderId === selectedUser.id && m.receiverId === currentUser.id))
  );

  // Mark messages as read when opening thread
  useEffect(() => {
    if (selectedUser) {
      api.messages.markRead(selectedUser.id);
    }
  }, [selectedUser, threadMessages.length]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threadMessages.length]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !selectedUser || isSending) return;

    const textToSend = inputText.trim();
    setInputText('');
    setIsSending(true);

    try {
      await sendDirectMessage(selectedUser.id, textToSend);
    } catch {
      showToast({
        type: 'error',
        title: 'Message Failed',
        message: 'Could not deliver message to peer.',
      });
    } finally {
      setIsSending(false);
    }
  };

  const match = selectedUser ? calculateSkillMatch(currentUser, selectedUser) : null;

  const filteredPeers = otherUsers.filter((u) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.college.toLowerCase().includes(q);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden h-[calc(100vh-10rem)] min-h-[500px] flex flex-col md:flex-row">
        {/* Left Sidebar: Conversations List */}
        <div className="w-full md:w-80 border-r border-slate-200 flex flex-col bg-slate-50/50">
          {/* Header */}
          <div className="p-4 border-b border-slate-200 bg-white">
            <h2 className="text-base font-bold text-slate-900">Direct Messages</h2>
            <div className="relative mt-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search campus peers..."
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Conversations Items */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1">
            {filteredPeers.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No active peers found.
              </div>
            ) : (
              filteredPeers.map((user) => {
                const isSelected = selectedUser && user.id === selectedUser.id;
                const isMutual = calculateSkillMatch(currentUser, user).isMutual;

                // Unread messages count from this user
                const unreadFromUser = (messages || []).filter(
                  (m) => m.senderId === user.id && m.receiverId === currentUser.id && !m.read
                ).length;

                return (
                  <button
                    key={user.id}
                    onClick={() => setSelectedUser(user)}
                    className={`w-full p-3 rounded-2xl text-left flex items-start gap-3 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/80 border border-blue-200 shadow-2xs'
                        : 'hover:bg-white border border-transparent'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                      />
                      <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white absolute -bottom-0.5 -right-0.5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-900 truncate">{user.name}</h4>
                        <div className="flex items-center gap-1">
                          {unreadFromUser > 0 && (
                            <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[9px] font-bold flex items-center justify-center">
                              {unreadFromUser}
                            </span>
                          )}
                          {isMutual && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded-full">
                              0 Cr
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{user.college}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-[10px] text-blue-600 font-semibold truncate">
                          Teaches: {(user.teachSkills || []).slice(0, 2).join(', ')}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Area: Active Message Thread */}
        {selectedUser ? (
          <div className="flex-1 flex flex-col bg-white">
            {/* Thread Header */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/60">
              <div className="flex items-center gap-3">
                <img
                  src={selectedUser.avatar}
                  alt={selectedUser.name}
                  className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{selectedUser.name}</h3>
                    <span className="text-[11px] text-slate-500">@{selectedUser.username}</span>
                  </div>
                  <p className="text-[11px] text-slate-400">{selectedUser.college} • {selectedUser.course}</p>
                </div>
              </div>

              {/* Quick Action Buttons */}
              <div className="flex items-center gap-2">
                {match?.isMutual ? (
                  <button
                    onClick={() => setMutualExchangeModalUser(selectedUser)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    <span>Free Swap (0 Cr)</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setBookClassModalUser(selectedUser)}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Book Class (5 Cr)</span>
                  </button>
                )}

                <button
                  onClick={() => onOpenPortfolio(selectedUser.username)}
                  className="p-2 border border-slate-200 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors cursor-pointer"
                  title="View Portfolio"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>

                <button
                  onClick={() =>
                    openReportModal({
                      targetType: 'USER',
                      reportedUserId: selectedUser.id,
                      reportedUserName: selectedUser.name,
                      reportedUserAvatar: selectedUser.avatar,
                      reportedUserCollege: selectedUser.college,
                      targetTitle: `Chat User: ${selectedUser.name}`,
                    })
                  }
                  className="p-2 border border-slate-200 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-xl transition-colors cursor-pointer"
                  title="Report User Profile"
                >
                  <ShieldAlert className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto p-6 space-y-3.5 bg-slate-50/30">
              {threadMessages.length === 0 ? (
                <div className="text-center py-16 space-y-2">
                  <MessageSquare className="w-10 h-10 mx-auto text-slate-300" />
                  <h4 className="text-xs font-bold text-slate-700">Start a conversation with {selectedUser.name}</h4>
                  <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                    Discuss mutual skill interests, ask coding questions, or schedule a live 1-on-1 class session.
                  </p>
                </div>
              ) : (
                threadMessages.map((m) => {
                  const isMe = m.senderId === currentUser.id;
                  let timeFormatted = m.timestamp || '';
                  if (!timeFormatted || timeFormatted.includes('T') || timeFormatted.includes('-')) {
                    try {
                      const d = new Date(m.createdAt || m.timestamp || '');
                      if (!isNaN(d.getTime())) {
                        timeFormatted = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                      }
                    } catch {
                      timeFormatted = m.timestamp || 'Just now';
                    }
                  }

                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col group ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-1.5">
                        {!isMe && (
                          <button
                            onClick={() =>
                              openReportModal({
                                targetType: 'MESSAGE',
                                messageId: m.id,
                                messageSnippet: m.text,
                                messageSenderId: m.senderId,
                                messageSenderName: selectedUser.name,
                                reportedUserId: selectedUser.id,
                                reportedUserName: selectedUser.name,
                                targetTitle: `Direct Message from ${selectedUser.name}`,
                              })
                            }
                            className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 transition-opacity cursor-pointer"
                            title="Report Message"
                          >
                            <ShieldAlert className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <div
                          className={`max-w-md rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-2xs ${
                            isMe
                              ? 'bg-blue-600 text-white rounded-tr-xs'
                              : 'bg-white border border-slate-200 text-slate-800 rounded-tl-xs'
                          }`}
                        >
                          <p>{m.text}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1 px-1">
                        <span>{timeFormatted}</span>
                        {isMe && <CheckCheck className="w-3 h-3 text-blue-500" />}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input Box */}
            <form
              onSubmit={handleSend}
              className="p-4 bg-white border-t border-slate-200 flex items-center gap-3"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Message ${selectedUser.name}...`}
                className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isSending}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold disabled:opacity-40 flex items-center gap-1.5 shadow-md shadow-blue-500/20 transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
            <MessageSquare className="w-12 h-12 mb-3 text-slate-300" />
            <h3 className="text-sm font-bold text-slate-700">No conversation selected</h3>
            <p className="text-xs text-slate-500 mt-1">Select a peer from the list to start exchanging messages.</p>
          </div>
        )}
      </div>
    </div>
  );
};
