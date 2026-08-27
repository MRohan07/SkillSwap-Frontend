import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SupportTicket } from '../../types';
import {
 Headphones,
 Search,
 Filter,
 CheckCircle2,
 Clock,
 Send,
 AlertCircle,
 MessageSquare,
 X,
 User,
} from 'lucide-react';

export const AdminSupportView: React.FC = () => {
  const { currentUser, tickets: appTickets, showToast } = useApp();
  const [tickets, setTickets] = useState<SupportTicket[]>(appTickets || []);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState('');
  const [activeTab, setActiveTab] = useState<'OPEN' | 'ALL' | 'RESOLVED'>('OPEN');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTickets = tickets.filter((t) => {
    if (activeTab === 'OPEN' && t.status !== 'OPEN' && t.status !== 'IN_PROGRESS') return false;
    if (activeTab === 'RESOLVED' && t.status !== 'RESOLVED' && t.status !== 'CLOSED') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        t.subject.toLowerCase().includes(q) ||
        t.userName.toLowerCase().includes(q) ||
        t.userEmail.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;

    const newMsg = {
      id: 'msg_' + Date.now(),
      senderId: currentUser?.id || 'admin',
      senderName: (currentUser?.name || 'Admin') + ' (Support)',
      isAdmin: true,
      message: replyText.trim(),
      createdAt: 'Just now',
    };

    setTickets((prev) =>
      prev.map((t) =>
        t.id === selectedTicket.id
          ? { ...t, messages: [...t.messages, newMsg] }
          : t
      )
    );

    setSelectedTicket((prev) =>
      prev ? { ...prev, messages: [...prev.messages, newMsg] } : null
    );
    setReplyText('');

    showToast({
      type: 'success',
      title: 'Reply Sent',
      message: 'Your response was sent to the student.',
    });
  };

  const handleUpdateStatus = (status: SupportTicket['status']) => {
    if (!selectedTicket) return;
    setTickets((prev) =>
      prev.map((t) => (t.id === selectedTicket.id ? { ...t, status } : t))
    );
    setSelectedTicket((prev) => (prev ? { ...prev, status } : null));

    showToast({
      type: 'info',
      title: 'Status Updated',
      message: `Ticket marked as ${status}.`,
    });
  };

 return (
 <div className="space-y-6 animate-in fade-in duration-200">
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
 <div>
 <h2 className="text-xl sm:text-2xl font-black text-slate-900 ">
 Campus Helpdesk & Student Inquiries
 </h2>
 <p className="text-xs sm:text-sm text-slate-500 mt-1">
 Resolve student technical issues, payout inquiries, and onboarding questions.
 </p>
 </div>
 </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search tickets by user, email, subject, category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 font-medium focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-hidden transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('OPEN')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'OPEN'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            Open ({tickets.filter((t) => t.status === 'OPEN' || t.status === 'IN_PROGRESS').length})
          </button>
          <button
            onClick={() => setActiveTab('ALL')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'ALL'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            All ({tickets.length})
          </button>
        </div>
      </div>

 <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
 {/* Ticket List */}
 <div className="lg:col-span-1 space-y-2">
 {filteredTickets.map((t) => (
 <div
 key={t.id}
 onClick={() => setSelectedTicket(t)}
 className={`p-4 rounded-2xl border transition cursor-pointer space-y-2 ${
 selectedTicket?.id === t.id
 ? 'border-indigo-600 bg-indigo-50/60 '
 : 'bg-white border-slate-200 hover:bg-slate-50 '
 }`}
 >
 <div className="flex justify-between items-start">
 <span
 className={`px-2 py-0.5 rounded text-[10px] font-bold ${
 t.priority === 'URGENT'
 ? 'bg-rose-100 text-rose-700'
 : t.priority === 'HIGH'
 ? 'bg-amber-100 text-amber-700'
 : 'bg-slate-100 text-slate-600'
 }`}
 >
 {t.priority}
 </span>
 <span className="text-[10px] text-slate-400 font-mono">{t.status}</span>
 </div>
 <h4 className="font-bold text-slate-900 text-xs line-clamp-1">{t.subject}</h4>
 <p className="text-[11px] text-slate-500">From {t.userName} • {t.createdAt}</p>
 </div>
 ))}
 </div>

 {/* Thread View */}
 <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between min-h-[480px]">
 {selectedTicket ? (
 <div className="space-y-4 flex flex-col justify-between h-full">
 <div className="space-y-4">
 <div className="flex justify-between items-start pb-4 border-b border-slate-100 ">
 <div>
 <h3 className="font-bold text-slate-900 text-base">{selectedTicket.subject}</h3>
 <p className="text-xs text-slate-500">
 User: <strong>{selectedTicket.userName}</strong> ({selectedTicket.userEmail}) • Category: {selectedTicket.category}
 </p>
 </div>
 <div className="flex gap-2">
 <button
 onClick={() => handleUpdateStatus(selectedTicket.status === 'RESOLVED' ? 'OPEN' : 'RESOLVED')}
 className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
 >
 {selectedTicket.status === 'RESOLVED' ? 'Reopen Ticket' : 'Mark Resolved'}
 </button>
 </div>
 </div>

 {/* Message Log */}
 <div className="space-y-3 max-h-72 overflow-y-auto pr-2">
 {selectedTicket.messages.map((m) => (
 <div
 key={m.id}
 className={`p-3.5 rounded-2xl text-xs space-y-1 ${
 m.isAdmin
 ? 'bg-indigo-50 text-indigo-950 ml-6 border border-indigo-200 '
 : 'bg-slate-100 text-slate-800 mr-6'
 }`}
 >
 <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
 <span>{m.senderName}</span>
 <span>{m.createdAt}</span>
 </div>
 <p className="leading-relaxed">{m.message}</p>
 </div>
 ))}
 </div>
 </div>

              {/* Reply Form */}
              <form onSubmit={handleSendReply} className="flex gap-2 pt-4 border-t border-slate-100">
                <input
                  type="text"
                  placeholder="Type an official support resolution reply..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="flex-1 text-xs px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 font-medium focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-hidden transition-all"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" /> Reply
                </button>
              </form>
 </div>
 ) : (
 <div className="flex items-center justify-center h-full text-slate-400 text-xs">
 Select a support ticket on the left to review message thread and respond.
 </div>
 )}
 </div>
 </div>
 </div>
 );
};
