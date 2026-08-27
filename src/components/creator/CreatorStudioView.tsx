import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UploadCourseModal } from '../courses/UploadCourseModal';
import {
  Upload,
  Coins,
  Video,
  Users,
  Star,
  PlusCircle,
  TrendingUp,
  BarChart3,
  CheckCircle2,
  Clock,
  Sparkles,
  Eye,
  Trash2,
} from 'lucide-react';
import { api } from '../../services/api';

interface CreatorStudioViewProps {
  onWatchCourse: (courseId: string) => void;
}

export const CreatorStudioView: React.FC<CreatorStudioViewProps> = ({ onWatchCourse }) => {
  const { currentUser, courses, refreshAppData, showToast } = useApp();
  if (!currentUser) return null;
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  const myCourses = courses.filter((c) => c.creatorId === currentUser.id);

  const totalUnlocks = myCourses.reduce((acc, c) => acc + (c.unlocks || 0), 0);
  const totalEarnedCredits = myCourses.reduce((acc, c) => acc + (c.unlocks || 0) * (c.creditPrice || 0), 0);

  const handleDeleteCourse = async (courseId: string) => {
    const res = await api.courses.delete(courseId);
    if (res.success) {
      await refreshAppData();
      showToast({
        type: 'info',
        title: 'Course Removed',
        message: 'The course has been deleted from the public library.',
      });
    } else {
      showToast({
        type: 'error',
        title: 'Delete Failed',
        message: res.error || 'Failed to delete course.',
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/30 border border-indigo-400/30 text-indigo-200 text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Student Creator Studio
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Creator Dashboard & Content Analytics
          </h1>
          <p className="text-slate-300 text-sm mt-2 leading-relaxed">
            Upload coding tutorials, algorithm solutions, and courses. Monetize with internal credits and grow your peer teaching reputation.
          </p>
        </div>

        <button
          onClick={() => setUploadModalOpen(true)}
          className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-lg shadow-indigo-500/30 active:scale-95 transition-all flex items-center gap-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Upload New Content
        </button>
      </div>

      {/* Analytics KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Total Content</span>
            <Video className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{myCourses.length}</p>
          <p className="text-[11px] text-slate-400">Published educational items</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Total Unlocks</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{totalUnlocks}</p>
          <p className="text-[11px] text-emerald-600 font-semibold">Peers learning from you</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Credits Earned</span>
            <Coins className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-600">+{totalEarnedCredits}</p>
          <p className="text-[11px] text-slate-400">Internal peer currency</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold uppercase tracking-wider">Instructor Rating</span>
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-slate-900">{currentUser.rating}</p>
          <p className="text-[11px] text-slate-400">{currentUser.reviewCount} total reviews</p>
        </div>
      </div>

      {/* Uploaded Courses Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Your Educational Content</h3>
            <p className="text-xs text-slate-500">Manage pricing, status, and view student engagement metrics</p>
          </div>

          <button
            onClick={() => setUploadModalOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold text-xs transition-colors flex items-center gap-1.5"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Add Course
          </button>
        </div>

        {myCourses.length === 0 ? (
          <div className="text-center py-16 p-6 space-y-3">
            <Upload className="w-12 h-12 mx-auto text-slate-300" />
            <h4 className="text-sm font-bold text-slate-800">You haven't uploaded any content yet</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Share your knowledge in Java, Python, LeetCode, or React and earn credits when peers unlock it.
            </p>
            <button
              onClick={() => setUploadModalOpen(true)}
              className="mt-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors"
            >
              Upload Your First Tutorial
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Course & Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Unlocks</th>
                  <th className="py-3 px-4">Rating</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myCourses.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={c.thumbnail}
                          alt={c.title}
                          className="w-12 h-8 rounded-lg object-cover border border-slate-200"
                        />
                        <div>
                          <p className="font-bold text-slate-900 line-clamp-1">{c.title}</p>
                          <p className="text-[10px] text-indigo-600 font-semibold">{c.category} • {c.difficulty}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                        {c.creditPrice === 0 ? 'Free' : `🪙 ${c.creditPrice} Credits`}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          c.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : c.status === 'PENDING_REVIEW'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">{c.unlocks} students</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1 font-bold text-amber-800">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{c.rating}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onWatchCourse(c.id)}
                          className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Preview Course"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCourse(c.id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Course"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Creator Tips Banner */}
      <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-5 flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
          💡
        </div>
        <div className="text-xs space-y-1">
          <h4 className="font-bold text-indigo-950">How to Maximize Your Credit Earnings:</h4>
          <p className="text-indigo-800 leading-relaxed">
            1. Create 15-to-30 minute focused coding tutorials on topics frequently asked in campus interviews (e.g. Dynamic Programming, SQL indexing).
            <br />
            2. Price your introductory lessons for 1 credit to gain initial traction and 5-star ratings.
            <br />
            3. Link your recorded courses in peer chat when discussing study topics!
          </p>
        </div>
      </div>

      <UploadCourseModal isOpen={uploadModalOpen} onClose={() => setUploadModalOpen(false)} />
    </div>
  );
};
