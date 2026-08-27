import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PlatformAnnouncement } from '../../types';
import {
 Megaphone,
 Plus,
 Trash2,
 CheckCircle2,
 XCircle,
 Clock,
 AlertTriangle,
 Send,
 X,
} from 'lucide-react';

export const AdminAnnouncementsView: React.FC = () => {
  const { announcements: initialAnnouncements, showToast } = useApp();
  const [announcements, setAnnouncements] = useState<PlatformAnnouncement[]>(initialAnnouncements || []);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [newAudience, setNewAudience] = useState<PlatformAnnouncement['targetAudience']>('ALL');
  const [newPriority, setNewPriority] = useState<PlatformAnnouncement['priority']>('NORMAL');

  const handleToggleActive = (id: string) => {
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === id ? { ...a, active: !a.active } : a))
    );
    showToast({
      type: 'info',
      title: 'Broadcast Updated',
      message: 'Announcement visibility updated.',
    });
  };

  const handleDelete = (id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    showToast({
      type: 'info',
      title: 'Broadcast Deleted',
      message: 'Announcement removed from student dashboard.',
    });
  };

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newMessage.trim()) return;

    const newAnn: PlatformAnnouncement = {
      id: 'ann_' + Date.now(),
      title: newTitle.trim(),
      content: newMessage.trim(),
      message: newMessage.trim(),
      targetAudience: newAudience,
      priority: newPriority,
      active: true,
      createdAt: 'Just now',
    };

    setAnnouncements((prev) => [newAnn, ...prev]);
    setShowCreateModal(false);
    setNewTitle('');
    setNewMessage('');

    showToast({
      type: 'success',
      title: 'Broadcast Published',
      message: `Announcement published to ${newAudience} students.`,
    });
  };

 return (
 <div className="space-y-6 animate-in fade-in duration-200">
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
 <div>
 <h2 className="text-xl sm:text-2xl font-black text-slate-900 ">
 Campus Broadcasts & Platform Announcements
 </h2>
 <p className="text-xs sm:text-sm text-slate-500 mt-1">
 Push real-time banners and notifications to all students, mentors, creators, or specific college campus cohorts.
 </p>
 </div>

 <button
 onClick={() => setShowCreateModal(true)}
 className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
 >
 <Plus className="w-4 h-4" />
 Create Broadcast
 </button>
 </div>

 <div className="space-y-3">
 {announcements.map((ann) => (
 <div
 key={ann.id}
 className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
 >
 <div className="space-y-1.5 max-w-2xl">
 <div className="flex items-center gap-2">
 <span
 className={`px-2 py-0.5 rounded text-[10px] font-bold ${
 ann.priority === 'URGENT'
 ? 'bg-rose-100 text-rose-700 '
 : ann.priority === 'HIGH'
 ? 'bg-amber-100 text-amber-700 '
 : 'bg-slate-100 text-slate-600 '
 }`}
 >
 {ann.priority}
 </span>
 <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold">
 Audience: {ann.targetAudience}
 </span>
 <span className="text-xs text-slate-400">• {ann.createdAt}</span>
 </div>

 <h4 className="font-bold text-slate-900 text-sm">{ann.title}</h4>
 <p className="text-xs text-slate-600 leading-relaxed">{ann.message}</p>
 </div>

 <div className="flex items-center gap-2 shrink-0">
 <button
 onClick={() => handleToggleActive(ann.id)}
 className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
 ann.active
 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
 : 'bg-slate-100 text-slate-500 border border-slate-200'
 }`}
 >
 {ann.active ? 'Active Banner' : 'Inactive'}
 </button>

 <button
 onClick={() => handleDelete(ann.id)}
 className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-slate-100 transition"
 >
 <Trash2 className="w-4 h-4" />
 </button>
 </div>
 </div>
 ))}
 </div>

 {showCreateModal && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
 <form onSubmit={handleCreateAnnouncement} className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
 <div className="flex justify-between items-center">
 <h3 className="text-base font-bold text-slate-900 ">Publish Broadcast Announcement</h3>
 <button type="button" onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
 <X className="w-5 h-5" />
 </button>
 </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1 uppercase">Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Campus Hackathon Payouts Live"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 font-medium focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-hidden transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-slate-700 mb-1 uppercase">Target Audience</label>
                <select
                  value={newAudience}
                  onChange={(e) => setNewAudience(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-semibold focus:bg-white focus:border-indigo-500 focus:outline-hidden"
                >
                  <option value="ALL">All Users</option>
                  <option value="STUDENTS">Students Only</option>
                  <option value="TEACHERS">Teachers Only</option>
                  <option value="CREATORS">Content Creators</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1 uppercase">Priority Banner</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-semibold focus:bg-white focus:border-indigo-500 focus:outline-hidden"
                >
                  <option value="NORMAL">Normal</option>
                  <option value="HIGH">High (Notice)</option>
                  <option value="URGENT">Urgent (Red Alert)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1 uppercase">Message Content *</label>
              <textarea
                rows={3}
                required
                placeholder="Type the broadcast message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 font-medium focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-hidden transition-all"
              />
            </div>
          </div>

 <div className="flex justify-end gap-2 pt-2">
 <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100">
 Cancel
 </button>
 <button type="submit" className="px-5 py-2 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm">
 Publish Broadcast
 </button>
 </div>
 </form>
 </div>
 )}
 </div>
 );
};
