import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Challenge, ChallengeSubmission } from '../../types';
import {
 Code,
 Search,
 Filter,
 CheckCircle2,
 XCircle,
 Plus,
 Coins,
 Eye,
 Award,
 Terminal,
 FileCheck2,
 X,
} from 'lucide-react';
import { ConfirmationModal } from './ConfirmationModal';

export const AdminChallengesView: React.FC = () => {
  const { challenges, submissions, currentUser, refreshAppData, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'SUBMISSIONS' | 'CHALLENGES'>('SUBMISSIONS');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState<ChallengeSubmission | null>(null);

  // New Challenge Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Algorithms');
  const [newDifficulty, setNewDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [newReward, setNewReward] = useState<number>(30);
  const [newDesc, setNewDesc] = useState('');

  const filteredSubmissions = (submissions || []).filter((s) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (s.userName && s.userName.toLowerCase().includes(q)) ||
        (s.language && s.language.toLowerCase().includes(q)) ||
        (s.challengeId && s.challengeId.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleApprovePayout = (sub: ChallengeSubmission) => {
    showToast({
      type: 'success',
      title: 'Submission Approved',
      message: `25 credits payout approved and deposited to ${sub.userName || 'student'}.`,
    });
    setSelectedSubmission(null);
  };

  const handleCreateChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setShowCreateModal(false);
    setNewTitle('');
    setNewDesc('');
    showToast({
      type: 'success',
      title: 'Challenge Created',
      message: `"${newTitle}" published for student coding practice.`,
    });
  };

 return (
 <div className="space-y-6 animate-in fade-in duration-200">
 {/* Header */}
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
 <div>
 <h2 className="text-xl sm:text-2xl font-black text-slate-900 ">
 Campus Coding Challenges & Verification
 </h2>
 <p className="text-xs sm:text-sm text-slate-500 mt-1">
 Review student code submissions, verify unit test executions, release credit rewards, and publish new algorithm challenges.
 </p>
 </div>

 <button
 onClick={() => setShowCreateModal(true)}
 className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
 >
 <Plus className="w-4 h-4" />
 Create Challenge
 </button>
 </div>

 {/* Tabs */}
 <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
 <button
 onClick={() => setActiveTab('SUBMISSIONS')}
 className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
 activeTab === 'SUBMISSIONS'
 ? 'bg-slate-900 text-white shadow-xs'
 : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 '
 }`}
 >
 Student Submissions ({submissions.length})
 </button>

 <button
 onClick={() => setActiveTab('CHALLENGES')}
 className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
 activeTab === 'CHALLENGES'
 ? 'bg-slate-900 text-white shadow-xs'
 : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 '
 }`}
 >
 Published Challenges ({challenges.length})
 </button>
 </div>

      {/* SUBMISSIONS TAB */}
      {activeTab === 'SUBMISSIONS' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Search submissions by student, language, or challenge ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 font-medium focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-hidden transition-all"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
 <table className="w-full text-left border-collapse text-xs">
 <thead>
 <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
 <th className="py-3.5 px-4">Student</th>
 <th className="py-3.5 px-4">Challenge ID</th>
 <th className="py-3.5 px-4">Language</th>
 <th className="py-3.5 px-4">Submitted At</th>
 <th className="py-3.5 px-4">Test Result</th>
 <th className="py-3.5 px-4 text-right">Actions</th>
 </tr>
 </thead>
 <tbody className="divide-y divide-slate-100 font-medium">
 {filteredSubmissions.map((sub) => (
 <tr key={sub.id} className="hover:bg-slate-50/80 transition">
 <td className="py-3.5 px-4 font-bold text-slate-900 ">{sub.userName}</td>
 <td className="py-3.5 px-4 text-slate-600 font-mono">{sub.challengeId}</td>
 <td className="py-3.5 px-4">
 <span className="px-2 py-0.5 rounded bg-slate-100 font-mono text-[10px] uppercase font-bold">
 {sub.language}
 </span>
 </td>
 <td className="py-3.5 px-4 text-slate-400">{sub.submittedAt}</td>
 <td className="py-3.5 px-4">
 <span
 className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
 sub.passed
 ? 'bg-emerald-50 text-emerald-700 '
 : 'bg-rose-50 text-rose-700 '
 }`}
 >
 {sub.passed ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
 {sub.passed ? 'Passed All Tests' : 'Failed Tests'}
 </span>
 </td>
 <td className="py-3.5 px-4 text-right">
 <button
 onClick={() => setSelectedSubmission(sub)}
 className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1 ml-auto"
 >
 <Eye className="w-3.5 h-3.5" /> Inspect Code
 </button>
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </div>
 )}

 {/* CHALLENGES TAB */}
 {activeTab === 'CHALLENGES' && (
 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
 {challenges.map((c) => (
 <div
 key={c.id}
 className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3"
 >
 <div className="flex justify-between items-start">
 <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
 {c.category}
 </span>
 <span className="font-bold text-amber-600 text-xs flex items-center gap-1">
 <Coins className="w-3.5 h-3.5" /> +{c.creditReward} Credits
 </span>
 </div>
 <h4 className="font-bold text-slate-900 text-sm">{c.title}</h4>
 <p className="text-xs text-slate-500 line-clamp-2">{c.description}</p>
 <div className="flex justify-between items-center text-xs text-slate-400 pt-2 border-t border-slate-100 ">
 <span>{c.participantsCount} Solved</span>
 <span className="font-semibold text-indigo-600">{c.difficulty}</span>
 </div>
 </div>
 ))}
 </div>
 )}

 {/* Code Inspector Modal */}
 {selectedSubmission && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
 <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
 <div className="flex justify-between items-start">
 <div>
 <h3 className="text-base font-bold text-slate-900 ">
 Submission Review: {selectedSubmission.userName}
 </h3>
 <p className="text-xs text-slate-500">Challenge: {selectedSubmission.challengeId} • Language: {selectedSubmission.language}</p>
 </div>
 <button onClick={() => setSelectedSubmission(null)} className="text-slate-400 hover:text-slate-600">
 <X className="w-5 h-5" />
 </button>
 </div>

 <div className="rounded-2xl bg-slate-950 p-4 font-mono text-xs text-emerald-400 overflow-x-auto border border-slate-800 max-h-72">
 <pre>{selectedSubmission.code}</pre>
 </div>

 <div className="flex items-center justify-between pt-2">
 <span className="text-xs text-slate-500">Status: {selectedSubmission.passed ? 'Verified Passing' : 'Failed'}</span>
 <div className="flex gap-2">
 <button
 onClick={() => setSelectedSubmission(null)}
 className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 "
 >
 Close
 </button>
 <button
 onClick={() => handleApprovePayout(selectedSubmission)}
 className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center gap-1.5"
 >
 <Coins className="w-3.5 h-3.5" /> Approve Payout (+25 Credits)
 </button>
 </div>
 </div>
 </div>
 </div>
 )}

 {/* Create Challenge Modal */}
 {showCreateModal && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
 <form onSubmit={handleCreateChallenge} className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
 <div className="flex justify-between items-center">
 <h3 className="text-base font-bold text-slate-900 ">Create Coding Challenge</h3>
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
 placeholder="e.g. Reverse Linked List"
 value={newTitle}
 onChange={(e) => setNewTitle(e.target.value)}
 className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 "
 />
 </div>

 <div className="grid grid-cols-2 gap-2">
 <div>
 <label className="block font-bold text-slate-700 mb-1 uppercase">Difficulty</label>
 <select
 value={newDifficulty}
 onChange={(e) => setNewDifficulty(e.target.value as any)}
 className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 "
 >
 <option value="Easy">Easy</option>
 <option value="Medium">Medium</option>
 <option value="Hard">Hard</option>
 </select>
 </div>
 <div>
 <label className="block font-bold text-slate-700 mb-1 uppercase">Reward Credits</label>
 <input
 type="number"
 value={newReward}
 onChange={(e) => setNewReward(parseInt(e.target.value) || 20)}
 className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 font-mono"
 />
 </div>
 </div>

 <div>
 <label className="block font-bold text-slate-700 mb-1 uppercase">Description / Problem Statement</label>
 <textarea
 rows={3}
 placeholder="Explain requirements and test edge cases..."
 value={newDesc}
 onChange={(e) => setNewDesc(e.target.value)}
 className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-slate-900 "
 />
 </div>
 </div>

 <div className="flex justify-end gap-2 pt-2">
 <button
 type="button"
 onClick={() => setShowCreateModal(false)}
 className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
 >
 Cancel
 </button>
 <button
 type="submit"
 className="px-5 py-2 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
 >
 Publish Challenge
 </button>
 </div>
 </form>
 </div>
 )}
 </div>
 );
};
