import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ContentItem } from '../../types';
import {
 Video,
 Search,
 Filter,
 CheckCircle2,
 XCircle,
 Play,
 FileText,
 Star,
 Flame,
 Award,
 Sparkles,
 Eye,
 Trash2,
 AlertTriangle,
 Clock,
 Coins,
 Download,
 X,
 ExternalLink,
} from 'lucide-react';
import { ConfirmationModal } from './ConfirmationModal';

interface AdminContentViewProps {
 onWatchCourse?: (courseId: string) => void;
}

export const AdminContentView: React.FC<AdminContentViewProps> = ({ onWatchCourse }) => {
  const { courses, adminCourseAction, refreshAppData, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Preview & Action Modals
  const [previewCourse, setPreviewCourse] = useState<ContentItem | null>(null);
  const [courseToReject, setCourseToReject] = useState<ContentItem | null>(null);
  const [courseToDelete, setCourseToDelete] = useState<ContentItem | null>(null);

  const filteredCourses = courses.filter((c) => {
    if (activeTab === 'PENDING' && c.status !== 'PENDING_REVIEW') return false;
    if (activeTab === 'APPROVED' && c.status !== 'APPROVED') return false;
    if (activeTab === 'REJECTED' && c.status !== 'REJECTED') return false;

    if (selectedCategory !== 'ALL' && c.category !== selectedCategory) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        c.title.toLowerCase().includes(q) ||
        c.creatorName.toLowerCase().includes(q) ||
        (c.creatorCollege && c.creatorCollege.toLowerCase().includes(q)) ||
        (c.skillTag && c.skillTag.toLowerCase().includes(q)) ||
        c.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pendingCount = courses.filter((c) => c.status === 'PENDING_REVIEW').length;
  const approvedCount = courses.filter((c) => c.status === 'APPROVED').length;
  const rejectedCount = courses.filter((c) => c.status === 'REJECTED').length;

  const handleApprove = async (course: ContentItem) => {
    await adminCourseAction(course.id, 'approve');
  };

  const handleConfirmReject = async (reason?: string) => {
    if (!courseToReject) return;
    await adminCourseAction(courseToReject.id, 'reject', reason || 'Quality standards revision needed');
    setCourseToReject(null);
  };

  const handleToggleBadge = (course: ContentItem, badgeKey: 'isFeatured' | 'isTrending' | 'isStaffPick' | 'isRecommended') => {
    showToast({
      type: 'info',
      title: 'Badge Spotlight',
      message: `${badgeKey} updated for "${course.title}".`,
    });
  };

  const handleConfirmDelete = async (reason?: string) => {
    if (!courseToDelete) return;
    await adminCourseAction(courseToDelete.id, 'delete', reason || 'Admin moderation deletion');
    setCourseToDelete(null);
  };

 return (
 <div className="space-y-6 animate-in fade-in duration-200">
 {/* Header */}
 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
 <div>
 <h2 className="text-xl sm:text-2xl font-black text-slate-900 ">
 Pre-Recorded Course Moderation & Editorial
 </h2>
 <p className="text-xs sm:text-sm text-slate-500 mt-1">
 Review submitted student peer courses, verify video audio/screen recording quality, inspect downloadable attachments, and curate featured content.
 </p>
 </div>
 </div>

 {/* Tabs */}
 <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
 <button
 onClick={() => setActiveTab('PENDING')}
 className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
 activeTab === 'PENDING'
 ? 'bg-slate-900 text-white shadow-xs'
 : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 '
 }`}
 >
 Pending Review Queue ({pendingCount})
 {pendingCount > 0 && <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />}
 </button>

 <button
 onClick={() => setActiveTab('ALL')}
 className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
 activeTab === 'ALL'
 ? 'bg-slate-900 text-white shadow-xs'
 : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 '
 }`}
 >
 All Catalog ({courses.length})
 </button>

 <button
 onClick={() => setActiveTab('APPROVED')}
 className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
 activeTab === 'APPROVED'
 ? 'bg-slate-900 text-white shadow-xs'
 : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 '
 }`}
 >
 Approved & Live ({approvedCount})
 </button>

 <button
 onClick={() => setActiveTab('REJECTED')}
 className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
 activeTab === 'REJECTED'
 ? 'bg-slate-900 text-white shadow-xs'
 : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200 '
 }`}
 >
 Rejected / Requires Changes ({rejectedCount})
 </button>
 </div>

      {/* Search Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search courses by title, creator name, campus, skill..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 font-medium focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-hidden transition-all"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-semibold focus:bg-white focus:border-indigo-500 focus:outline-hidden"
        >
 <option value="ALL">All Categories</option>
 <option value="Web Development">Web Development</option>
 <option value="Data Structures & Algorithms">Data Structures & Algorithms</option>
 <option value="AI & Machine Learning">AI & Machine Learning</option>
 <option value="System Design">System Design</option>
 </select>
 </div>

 {/* Courses List */}
 <div className="space-y-4">
 {filteredCourses.length === 0 ? (
 <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-400">
 No courses found matching this view.
 </div>
 ) : (
 filteredCourses.map((c) => (
 <div
 key={c.id}
 className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-slate-300 transition space-y-4"
 >
 <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
 {/* Left Thumbnail & Info */}
 <div className="flex items-start gap-4">
 <div className="relative w-32 h-20 rounded-xl overflow-hidden bg-slate-800 shrink-0 group">
 <img
 src={c.thumbnail}
 alt={c.title}
 className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
 />
 <button
 onClick={() => setPreviewCourse(c)}
 className="absolute inset-0 bg-slate-950/40 flex items-center justify-center text-white opacity-90 group-hover:opacity-100 transition"
 >
 <Play className="w-6 h-6 fill-white text-white" />
 </button>
 <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-mono text-white">
 {c.duration}
 </span>
 </div>

 <div className="space-y-1">
 <div className="flex flex-wrap items-center gap-2">
 <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
 {c.category}
 </span>
 <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-bold">
 {c.skillTag}
 </span>
 <span
 className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
 c.status === 'APPROVED'
 ? 'bg-emerald-50 text-emerald-700 '
 : c.status === 'PENDING_REVIEW'
 ? 'bg-amber-50 text-amber-700 '
 : 'bg-rose-50 text-rose-700 '
 }`}
 >
 {c.status}
 </span>
 </div>

 <h3 className="font-bold text-slate-900 text-sm sm:text-base">{c.title}</h3>
 <p className="text-xs text-slate-500">
 Uploaded by <strong className="text-slate-700 ">{c.creatorName}</strong> ({c.creatorCollege}) • {c.createdAt}
 </p>
 </div>
 </div>

 {/* Right Quick Metrics & Status */}
 <div className="flex items-center gap-4 text-xs font-semibold text-slate-600 ">
 <div className="text-right">
 <span className="text-amber-600 font-bold flex items-center gap-1 justify-end">
 <Coins className="w-3.5 h-3.5" />
 {c.creditCost} Credits Unlock
 </span>
 <span className="text-[11px] text-slate-400">
 {c.unlocks || 0} unlocks • {c.views || 0} views
 </span>
 </div>
 </div>
 </div>

 {/* Description & Resources */}
 <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-2">
 <p className="line-clamp-2">{c.description}</p>
 {c.attachments && c.attachments.length > 0 && (
 <div className="flex items-center gap-2 pt-1 border-t border-slate-200/60 text-[11px] text-slate-500">
 <FileText className="w-3.5 h-3.5 text-indigo-500" />
 <span>Downloadable Assets: <strong>{c.attachments.length} files</strong> ({c.attachments.map((a) => a.name).join(', ')})</span>
 </div>
 )}
 {c.rejectionReason && (
 <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[11px]">
 <strong>Rejection Notes:</strong> {c.rejectionReason}
 </div>
 )}
 </div>

 {/* Footer Controls: Review Actions & Spotlight Badges */}
 <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100 ">
 {/* Spotlight Editorial Badges */}
 <div className="flex items-center gap-1.5">
 <span className="text-[10px] font-bold text-slate-400 uppercase mr-1">Spotlight:</span>
 <button
 onClick={() => handleToggleBadge(c, 'isFeatured')}
 className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition flex items-center gap-1 ${
 c.isFeatured
 ? 'bg-amber-50 border-amber-300 text-amber-700 '
 : 'border-slate-200 text-slate-400 hover:text-slate-600'
 }`}
 >
 <Star className="w-3 h-3" /> Featured
 </button>

 <button
 onClick={() => handleToggleBadge(c, 'isTrending')}
 className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition flex items-center gap-1 ${
 c.isTrending
 ? 'bg-rose-50 border-rose-300 text-rose-700 '
 : 'border-slate-200 text-slate-400 hover:text-slate-600'
 }`}
 >
 <Flame className="w-3 h-3" /> Trending
 </button>

 <button
 onClick={() => handleToggleBadge(c, 'isStaffPick')}
 className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition flex items-center gap-1 ${
 c.isStaffPick
 ? 'bg-purple-50 border-purple-300 text-purple-700 '
 : 'border-slate-200 text-slate-400 hover:text-slate-600'
 }`}
 >
 <Award className="w-3 h-3" /> Staff Pick
 </button>
 </div>

 {/* Primary Action Buttons */}
 <div className="flex items-center gap-2">
 <button
 onClick={() => setPreviewCourse(c)}
 className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-semibold flex items-center gap-1.5"
 >
 <Eye className="w-3.5 h-3.5" /> Inspect Video
 </button>

 {c.status !== 'APPROVED' && (
 <button
 onClick={() => handleApprove(c)}
 className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
 >
 <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Publish
 </button>
 )}

 {c.status !== 'REJECTED' && (
 <button
 onClick={() => setCourseToReject(c)}
 className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold transition flex items-center gap-1.5"
 >
 <XCircle className="w-3.5 h-3.5" /> Reject / Notes
 </button>
 )}

 <button
 onClick={() => setCourseToDelete(c)}
 className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-slate-100 transition"
 title="Delete Course"
 >
 <Trash2 className="w-4 h-4" />
 </button>
 </div>
 </div>
 </div>
 ))
 )}
 </div>

 {/* Video Preview Modal */}
 {previewCourse && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs animate-in fade-in duration-200">
 <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
 <div className="flex justify-between items-start">
 <div>
 <h3 className="text-lg font-bold text-slate-900 ">{previewCourse.title}</h3>
 <p className="text-xs text-slate-500">Instructor: {previewCourse.creatorName} ({previewCourse.creatorCollege})</p>
 </div>
 <button
 onClick={() => setPreviewCourse(null)}
 className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
 >
 <X className="w-5 h-5" />
 </button>
 </div>

 {/* Video Player */}
 <div className="aspect-video rounded-2xl overflow-hidden bg-black shadow-inner">
 <video
 src={previewCourse.videoUrl}
 controls
 autoPlay
 className="w-full h-full object-contain"
 />
 </div>

 {/* Attachments & Details */}
 <div className="space-y-2 text-xs">
 <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
 Attached Study Resources ({previewCourse.attachments?.length || 0})
 </h4>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
 {previewCourse.attachments?.map((att, idx) => (
 <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
 <div className="flex items-center gap-2 truncate">
 <FileText className="w-4 h-4 text-indigo-500 shrink-0" />
 <span className="font-semibold text-slate-800 truncate">{att.name}</span>
 </div>
 <span className="text-[10px] text-slate-400 shrink-0">{att.size}</span>
 </div>
 ))}
 </div>
 </div>

 <div className="flex justify-end gap-3 pt-2">
 <button
 onClick={() => setPreviewCourse(null)}
 className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 "
 >
 Close Inspector
 </button>
 </div>
 </div>
 </div>
 )}

 {/* Reject Course Modal */}
 <ConfirmationModal
 isOpen={!!courseToReject}
 onClose={() => setCourseToReject(null)}
 onConfirm={handleConfirmReject}
 title={`Reject Course: ${courseToReject?.title}`}
 message="Please provide constructive feedback or specify why this course does not meet platform quality standards. The creator will receive your review notes."
 confirmLabel="Send Rejection Feedback"
 variant="danger"
 requireReason={true}
 reasonPlaceholder="e.g. Audio volume is too low in Module 2, or missing downloadable starter files..."
 />

 {/* Delete Course Modal */}
 <ConfirmationModal
 isOpen={!!courseToDelete}
 onClose={() => setCourseToDelete(null)}
 onConfirm={handleConfirmDelete}
 title={`Delete Course: ${courseToDelete?.title}`}
 message="This will remove the course and its uploaded media files permanently."
 confirmLabel="Delete Course"
 variant="danger"
 requireReason={true}
 reasonPlaceholder="Specify reason for audit trail..."
 />
 </div>
 );
};
