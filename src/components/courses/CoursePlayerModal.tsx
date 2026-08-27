import React, { useState, useRef, useMemo } from 'react';
import { ContentItem } from '../../types';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { UserAvatar } from '../common/UserAvatar';
import {
  X,
  Play,
  Lock,
  Unlock,
  CheckCircle2,
  Star,
  Clock,
  Users,
  BookOpen,
  Share2,
  FileText,
  FileCode,
  FileArchive,
  File,
  Download,
  MessageSquare,
  Award,
  Sparkles,
  ArrowLeft,
  ShieldAlert,
  Send,
} from 'lucide-react';

interface CoursePlayerModalProps {
  courseId: string;
  onClose: () => void;
  onOpenPortfolio?: (username: string) => void;
}

export const CoursePlayerModal: React.FC<CoursePlayerModalProps> = ({
  courseId,
  onClose,
  onOpenPortfolio,
}) => {
  const { currentUser, courses, isCourseUnlocked, setUnlockConfirmCourse, openReportModal, reviews, submitCourseReview, showToast } = useApp();
  const course = courses.find((c) => c.id === courseId);

  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'CHAPTERS' | 'RESOURCES' | 'REVIEWS'>('OVERVIEW');
  const videoRef = useRef<HTMLVideoElement>(null);

  // Review state
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  if (!course) return null;

  const isUnlocked = currentUser ? isCourseUnlocked(course.id) : false;
  const isCreator = currentUser?.id === course.creatorId;
  const isFree = course.creditPrice === 0;
  const hasFullAccess = isUnlocked || isCreator || isFree;

  const chapters = course.chapters && course.chapters.length > 0 ? course.chapters : [
    { id: 'ch1', title: '1. Introduction & Overview', duration: course.duration || '15m', videoUrl: course.videoUrl, isFreePreview: true },
  ];

  const currentChapter = chapters[activeChapterIndex] || chapters[0];
  const canPlayChapter = hasFullAccess || currentChapter.isFreePreview;

  // Course reviews
  const courseReviews = useMemo(() => {
    return reviews.filter((r) => r.targetContentId === course.id);
  }, [reviews, course.id]);

  const handleOpenUnlockConfirm = () => {
    setUnlockConfirmCourse(course);
  };

  const handleTimeUpdate = () => {
    if (videoRef.current && videoRef.current.duration > 0 && currentUser) {
      const percentage = Math.round((videoRef.current.currentTime / videoRef.current.duration) * 100);
      const isCompleted = percentage >= 90;
      if (percentage % 10 === 0 && percentage > 0) {
        api.courses.updateProgress(course.id, percentage, isCompleted);
      }
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) {
      showToast({ type: 'error', title: 'Comment Required', message: 'Please write a brief feedback comment.' });
      return;
    }
    setIsSubmittingReview(true);
    const res = await submitCourseReview(course.id, newRating, newComment.trim());
    setIsSubmittingReview(false);
    if (res.success) {
      setNewComment('');
    }
  };

  const handleReportTimestamp = () => {
    const time = videoRef.current ? Math.floor(videoRef.current.currentTime) : 0;
    const mm = Math.floor(time / 60).toString().padStart(2, '0');
    const ss = (time % 60).toString().padStart(2, '0');
    const timestampStr = `${mm}:${ss}`;

    openReportModal({
      targetType: 'VIDEO_TIMESTAMP',
      courseId: course.id,
      courseTitle: course.title,
      coursePrice: course.creditPrice,
      courseCreatorId: course.creatorId,
      courseCreatorName: course.creatorName,
      videoId: currentChapter.id,
      videoTitle: currentChapter.title,
      videoTimestamp: timestampStr,
      reportedUserId: course.creatorId,
      reportedUserName: course.creatorName,
      targetTitle: `Course "${course.title}" at [${timestampStr}]`,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl overflow-hidden flex flex-col max-h-[95vh]">
        {/* Header with Back Navigation */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-900 text-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer"
              title="Back to Courses"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back to Courses</span>
            </button>

            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold truncate leading-tight">{course.title}</h2>
              <p className="text-[11px] text-slate-400 truncate">
                By {course.creatorName} • {course.category} • {course.difficulty}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isCreator && (
              <button
                onClick={() =>
                  openReportModal({
                    targetType: 'COURSE',
                    courseId: course.id,
                    courseTitle: course.title,
                    coursePrice: course.creditPrice,
                    courseCreatorId: course.creatorId,
                    courseCreatorName: course.creatorName,
                    reportedUserId: course.creatorId,
                    reportedUserName: course.creatorName,
                    targetTitle: `Course: ${course.title}`,
                  })
                }
                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                title="Report Course / Request Credit Refund"
              >
                <ShieldAlert className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Video Player Section */}
        <div className="bg-black relative aspect-video w-full max-h-[46vh] flex items-center justify-center overflow-hidden shrink-0">
          {canPlayChapter ? (
            <video
              ref={videoRef}
              key={currentChapter.videoUrl || course.videoUrl}
              src={currentChapter.videoUrl || course.videoUrl}
              controls
              onTimeUpdate={handleTimeUpdate}
              className="w-full h-full object-contain"
              autoPlay
            />
          ) : (
            <div className="text-center p-6 text-white space-y-3">
              <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mx-auto text-amber-400">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold">This Lesson is Locked</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Unlock full access to all {chapters.length} chapters, practice resources, and instructor Q&A with SkillSwap credits.
              </p>
              <button
                onClick={handleOpenUnlockConfirm}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs transition-colors shadow-lg cursor-pointer"
              >
                Unlock Course ({course.creditPrice} Credits)
              </button>
            </div>
          )}

          {/* Quick Timestamp Flagging overlay button */}
          {canPlayChapter && (
            <button
              onClick={handleReportTimestamp}
              className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/60 hover:bg-rose-900/80 text-white/70 hover:text-rose-200 border border-white/20 text-[10px] font-medium backdrop-blur-xs flex items-center gap-1 transition-all opacity-40 hover:opacity-100 cursor-pointer"
              title="Flag Timestamp in Video for Moderation"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Flag Timestamp</span>
            </button>
          )}
        </div>

        {/* Tabs and Content Section */}
        <div className="border-b border-slate-200 bg-slate-50 px-4 flex items-center gap-2 overflow-x-auto shrink-0">
          {[
            { id: 'OVERVIEW', label: 'Overview', icon: BookOpen },
            { id: 'CHAPTERS', label: `Lessons (${chapters.length})`, icon: Play },
            { id: 'RESOURCES', label: `Resources (${(course.resources || []).length})`, icon: FileText },
            { id: 'REVIEWS', label: `Reviews (${courseReviews.length || course.reviewCount || 0})`, icon: Star },
          ].map((t) => {
            const IconComponent = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`py-3 px-3.5 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === t.id
                    ? 'border-indigo-600 text-indigo-600 bg-white shadow-2xs'
                    : 'border-transparent text-slate-500 hover:text-slate-900 hover:bg-slate-100/50'
                }`}
              >
                <IconComponent className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Area */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200">
          {/* Left 2 Cols: Main Tab Detail */}
          <div className="md:col-span-2 p-5 space-y-6">
            {activeTab === 'OVERVIEW' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">About this course</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed whitespace-pre-line">
                    {course.description}
                  </p>
                </div>

                {course.learningObjectives && course.learningObjectives.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-slate-400">
                      What you'll learn:
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {course.learningObjectives.map((obj, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{obj}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {course.prerequisites && course.prerequisites.length > 0 && (
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider text-slate-400">
                      Prerequisites:
                    </h4>
                    <ul className="list-disc list-inside text-xs text-slate-600 space-y-1">
                      {course.prerequisites.map((req, i) => (
                        <li key={i}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'CHAPTERS' && (
              <div className="space-y-2">
                {chapters.map((ch, idx) => {
                  const isActive = idx === activeChapterIndex;
                  const isPlayable = hasFullAccess || ch.isFreePreview;
                  return (
                    <div
                      key={ch.id}
                      onClick={() => {
                        if (isPlayable) {
                          setActiveChapterIndex(idx);
                        } else {
                          handleOpenUnlockConfirm();
                        }
                      }}
                      className={`p-3 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                        isActive
                          ? 'bg-indigo-50/80 border-indigo-200 text-indigo-900 shadow-2xs font-semibold'
                          : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs shrink-0 ${
                            isActive
                              ? 'bg-indigo-600 text-white'
                              : isPlayable
                              ? 'bg-slate-100 text-slate-600'
                              : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          {isPlayable ? <Play className="w-3.5 h-3.5 fill-current ml-0.5" /> : <Lock className="w-3.5 h-3.5" />}
                        </div>
                        <span className="text-xs truncate">{ch.title}</span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {ch.isFreePreview && (
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded">
                            Preview
                          </span>
                        )}
                        <span className="text-[11px] text-slate-400 font-medium">{ch.duration}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'RESOURCES' && (
              <div className="space-y-3">
                {(!course.resources || course.resources.length === 0) ? (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200 text-slate-400 text-xs">
                    <FileText className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                    No downloadable project assets attached to this course.
                  </div>
                ) : (
                  course.resources.map((res) => {
                    const handleDownload = () => {
                      const link = document.createElement('a');
                      link.href = res.dataUrl || res.url || 'data:text/plain;charset=utf-8,' + encodeURIComponent(`SkillSwap Course Resource: ${res.name}\nCourse: ${course.title}\nCreator: ${course.creatorName}`);
                      link.download = res.name;
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                    };

                    return (
                      <div
                        key={res.id}
                        className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3 hover:bg-slate-100/60 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-2 rounded-lg border bg-white text-indigo-600 border-indigo-200">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">{res.name}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5">
                              {res.size} • {res.type}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={handleDownload}
                          className="px-3 py-1.5 bg-white hover:bg-indigo-50 text-indigo-600 hover:text-indigo-800 border border-slate-200 hover:border-indigo-300 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === 'REVIEWS' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-amber-50/60 border border-amber-200 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                    <span className="text-base font-black text-amber-900">{course.rating} / 5.0</span>
                  </div>
                  <span className="text-xs text-amber-800 font-semibold">{courseReviews.length || course.reviewCount || 0} Student Reviews</span>
                </div>

                {/* Write a review if unlocked or owned */}
                {hasFullAccess && currentUser && (
                  <form onSubmit={handleReviewSubmit} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">Leave Your Rating:</span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setNewRating(star)}
                            className="p-0.5 text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                          >
                            <Star className={`w-4 h-4 ${star <= newRating ? 'fill-amber-400' : 'text-slate-300'}`} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Write your feedback for this course..."
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 bg-white focus:outline-hidden focus:border-indigo-500"
                      />
                      <button
                        type="submit"
                        disabled={isSubmittingReview}
                        className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Send className="w-3 h-3" />
                        <span>Post</span>
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2">
                  {courseReviews.length === 0 ? (
                    <div className="p-6 text-center text-slate-400 text-xs bg-slate-50 rounded-xl border border-slate-100">
                      No reviews yet. Be the first to unlock and rate this course!
                    </div>
                  ) : (
                    courseReviews.map((rev) => (
                      <div key={rev.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1 group">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{rev.reviewerName}</span>
                          <div className="flex items-center gap-2">
                            <div className="flex items-center text-amber-400 text-xs">
                              {Array.from({ length: rev.rating }).map((_, i) => (
                                <Star key={i} className="w-3 h-3 fill-amber-400" />
                              ))}
                            </div>
                            {currentUser && rev.reviewerId !== currentUser.id && (
                              <button
                                onClick={() =>
                                  openReportModal({
                                    targetType: 'REVIEW',
                                    reviewId: rev.id,
                                    reviewComment: rev.comment,
                                    reviewerName: rev.reviewerName,
                                    courseId: course.id,
                                    targetTitle: `Review on Course: ${course.title}`,
                                  })
                                }
                                className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 transition-opacity cursor-pointer"
                                title="Report Review"
                              >
                                <ShieldAlert className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-slate-600">{rev.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Col: Instructor Profile & Course Stats */}
          <div className="p-5 bg-slate-50/50 space-y-6">
            {/* Instructor Card */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Course Creator
              </span>
              <div className="flex items-center gap-3">
                <UserAvatar name={course.creatorName} avatar={course.creatorAvatar} size="lg" />
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 truncate">{course.creatorName}</h4>
                  <p className="text-xs text-slate-500 truncate">{course.creatorCollege}</p>
                </div>
              </div>

              <button
                onClick={() => {
                  if (onOpenPortfolio) {
                    onOpenPortfolio(course.creatorName.toLowerCase().replace(' ', ''));
                    onClose();
                  }
                }}
                className="w-full py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
              >
                View Instructor Portfolio
              </button>
            </div>

            {/* Course Metrics */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Course Statistics
              </span>

              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Unlocks</span>
                <span className="font-bold text-slate-900">{course.unlocks || 0} students</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Duration</span>
                <span className="font-bold text-slate-900">{course.duration}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Completion Rate</span>
                <span className="font-bold text-emerald-600">{course.completionRate || 100}%</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-500">Skill Level</span>
                <span className="font-bold text-indigo-600">{course.difficulty}</span>
              </div>
            </div>

            {/* Tags */}
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                Tags & Topics:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(course.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded-md font-medium"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
