import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Radio,
  Calendar,
  Clock,
  Users,
  Coins,
  Sparkles,
  Layers,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Video,
  ArrowLeft,
  Image as ImageIcon,
  Upload,
  Eye,
  Palette,
} from 'lucide-react';
import { PRESET_COVERS, CoverArtwork } from '../common/CoverArtwork';
import { UserAvatar } from '../common/UserAvatar';

interface HostGroupClassModalProps {
  onClassCreated?: (sessionId: string) => void;
}

export const HostGroupClassModal: React.FC<HostGroupClassModalProps> = ({ onClassCreated }) => {
  const { currentUser, hostGroupClassModalOpen, setHostGroupClassModalOpen, createGroupLiveClass, showToast } = useApp();

  const [title, setTitle] = useState('');
  const [skill, setSkill] = useState('Competitive DSA & Algorithms');
  const [date, setDate] = useState('Today');
  const [time, setTime] = useState('8:00 PM - 9:30 PM (IST)');
  const [durationMinutes, setDurationMinutes] = useState(90);
  const [creditCost, setCreditCost] = useState<number>(1);
  const [maxParticipants, setMaxParticipants] = useState(40);
  const [notes, setNotes] = useState('');
  const [thumbnail, setThumbnail] = useState('preset_code_amber');
  const [thumbnailType, setThumbnailType] = useState<'PRESET' | 'UPLOAD' | 'URL'>('PRESET');
  const [customThumbnailUrl, setCustomThumbnailUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!hostGroupClassModalOpen) return null;

  const quickSkills = [
    'Competitive DSA & Algorithms',
    'React 19 & Next.js Full-Stack',
    'Java Spring Boot & Microservices',
    'System Design & Distributed Queues',
    'Python & Machine Learning Foundations',
    'SQL Optimization & DB Indexing',
    'Cloud Architecture & Docker',
  ];

  const quickDates = ['Today', 'Tomorrow', 'This Friday', 'This Saturday', 'This Sunday'];
  const quickTimes = [
    '6:00 PM - 7:30 PM (IST)',
    '7:30 PM - 9:00 PM (IST)',
    '8:00 PM - 9:30 PM (IST)',
    '9:00 PM - 10:30 PM (IST)',
    '4:00 PM - 5:30 PM (IST)',
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setThumbnail(reader.result);
        showToast({
          type: 'success',
          title: 'Thumbnail Uploaded 🎨',
          message: 'Custom class cover preview loaded successfully.',
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCustomUrlApply = () => {
    if (customThumbnailUrl.trim()) {
      setThumbnail(customThumbnailUrl.trim());
      showToast({
        type: 'info',
        title: 'Custom Image URL Set',
        message: 'Loaded thumbnail from URL.',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast({
        type: 'error',
        title: 'Title Required',
        message: 'Please provide a title for your masterclass.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await createGroupLiveClass({
        title: title.trim(),
        skill,
        date,
        time,
        durationMinutes,
        creditCost,
        maxParticipants,
        thumbnail: thumbnail || 'preset_code_amber',
        notes:
          notes.trim() ||
          `Interactive live masterclass covering ${skill}. Hands-on live coding, whiteboard architecture, and interactive Q&A.`,
        tags: [skill.split(' ')[0], 'Live Workshop', creditCost === 0 ? 'Free Class' : `${creditCost} Credit`],
      });

      if (res.success && res.session) {
        showToast({
          type: 'success',
          title: 'Live Class Published! 🎙️',
          message: `Your class "${title}" is live on the campus schedule with a 1 Cr/seat reward.`,
        });
        setHostGroupClassModalOpen(false);
        if (onClassCreated) {
          onClassCreated(res.session.id);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="host-group-class-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150"
      onClick={() => setHostGroupClassModalOpen(false)}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden my-6 max-h-[92vh] flex flex-col transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Editorial Top Bar */}
        <div className="bg-stone-900 px-6 py-4.5 text-stone-100 flex items-center justify-between border-b border-stone-800 shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setHostGroupClassModalOpen(false)}
              className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 transition-colors cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <Radio className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm sm:text-base text-white tracking-tight">Host Live Masterclass</h3>
                <span className="bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  1 Cr / Seat
                </span>
              </div>
              <p className="text-xs text-stone-400 mt-0.5">
                Schedule a multi-student interactive classroom with custom cover artwork
              </p>
            </div>
          </div>
          <button
            onClick={() => setHostGroupClassModalOpen(false)}
            className="text-stone-400 hover:text-white p-1.5 rounded-xl hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-xs text-stone-700">
          {/* Host info banner */}
          <div className="flex items-center justify-between p-3.5 bg-stone-50 border border-stone-200 rounded-2xl">
            <div className="flex items-center gap-3">
              <UserAvatar name={currentUser.name} avatar={currentUser.avatar} size="md" />
              <div>
                <p className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                  <span>Instructor: {currentUser.name}</span>
                  <span className="text-[9px] bg-stone-800 text-stone-100 px-1.5 py-0.2 rounded font-bold">You</span>
                </p>
                <p className="text-[11px] text-stone-500">
                  {currentUser.college} • ⭐ {currentUser.rating} ({currentUser.reviewCount} reviews)
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold text-amber-900 bg-amber-100/80 border border-amber-300 px-2.5 py-1 rounded-xl flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-amber-700" />
              <span>Earn 1 Cr / Student</span>
            </span>
          </div>

          {/* Masterclass Title */}
          <div>
            <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-1.5">
              Class Title & Topic <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Dynamic Programming: Knapsack & Grid Memoization Live Deep-Dive"
              className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs font-semibold text-stone-900 focus:outline-hidden focus:border-stone-800 focus:ring-2 focus:ring-stone-200 transition-all placeholder:text-stone-400"
            />
          </div>

          {/* Thumbnail / Cover Artwork Selection (NEW & REQUIRED) */}
          <div className="p-4 bg-stone-50/80 border border-stone-200 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-amber-700" />
                <span>Class Cover Thumbnail Artwork <span className="text-rose-600">*</span></span>
              </label>
              <span className="text-[11px] text-stone-500 font-medium">Shown in class schedule & live preview</span>
            </div>

            {/* Thumbnail Mode Toggle */}
            <div className="grid grid-cols-3 gap-2 bg-stone-200/70 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setThumbnailType('PRESET')}
                className={`py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  thumbnailType === 'PRESET' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Editorial Preset</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setThumbnailType('UPLOAD');
                  fileInputRef.current?.click();
                }}
                className={`py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  thumbnailType === 'UPLOAD' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Image</span>
              </button>
              <button
                type="button"
                onClick={() => setThumbnailType('URL')}
                className={`py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  thumbnailType === 'URL' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Custom URL</span>
              </button>
            </div>

            {/* Hidden File Input for Custom Image */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="hidden"
            />

            {/* Preset Palette Chooser */}
            {thumbnailType === 'PRESET' && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 pt-1">
                {PRESET_COVERS.map((preset) => {
                  const isSelected = thumbnail === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setThumbnail(preset.id)}
                      className={`p-2 rounded-xl border text-left transition-all relative overflow-hidden flex flex-col justify-between h-20 ${
                        isSelected
                          ? 'border-stone-900 ring-2 ring-stone-900 bg-stone-900 text-white'
                          : 'border-stone-200 bg-white hover:border-stone-400 text-stone-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider truncate">
                          {preset.category}
                        </span>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                      </div>
                      <p className="text-[11px] font-semibold truncate mt-auto">{preset.name}</p>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Upload Area */}
            {thumbnailType === 'UPLOAD' && (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-stone-300 hover:border-stone-700 bg-white rounded-2xl p-5 text-center cursor-pointer transition-colors"
              >
                <Upload className="w-6 h-6 text-stone-500 mx-auto mb-2" />
                <p className="font-bold text-stone-800">Click to choose an image from your computer</p>
                <p className="text-[11px] text-stone-500 mt-0.5">PNG, JPG, SVG or WEBP (16:9 recommended)</p>
              </div>
            )}

            {/* URL Input */}
            {thumbnailType === 'URL' && (
              <div className="flex gap-2">
                <input
                  type="url"
                  value={customThumbnailUrl}
                  onChange={(e) => setCustomThumbnailUrl(e.target.value)}
                  placeholder="https://example.com/cover-image.jpg"
                  className="flex-1 px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs"
                />
                <button
                  type="button"
                  onClick={handleCustomUrlApply}
                  className="px-3.5 py-2 bg-stone-800 text-white font-bold rounded-xl text-xs hover:bg-stone-900"
                >
                  Apply
                </button>
              </div>
            )}

            {/* Live Thumbnail Card Preview */}
            <div className="pt-2">
              <span className="text-[10px] font-bold uppercase text-stone-500 tracking-wider block mb-1.5">
                Live Thumbnail Preview:
              </span>
              <div className="max-w-xs mx-auto rounded-2xl overflow-hidden shadow-sm border border-stone-300">
                <CoverArtwork
                  thumbnail={thumbnail}
                  title={title || 'Dynamic Programming: Knapsack Deep-Dive'}
                  category={skill}
                  difficulty="Live Class"
                  aspectRatio="video"
                />
              </div>
            </div>
          </div>

          {/* Subject / Domain */}
          <div>
            <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-1.5">
              Primary Skill / Domain
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {quickSkills.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSkill(s)}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-all ${
                    skill === s
                      ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                      : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-100'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              className="w-full px-3.5 py-2 bg-white border border-stone-300 rounded-xl text-xs text-stone-800"
              placeholder="Or enter custom domain"
            />
          </div>

          {/* Date & Time Scheduling */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-stone-600" />
                Scheduled Date
              </label>
              <div className="flex flex-wrap gap-1 mb-2">
                {quickDates.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDate(d)}
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md border transition-all ${
                      date === d
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="e.g. Today or 28th Feb"
                className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs text-stone-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-stone-600" />
                Time Slot
              </label>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-semibold text-stone-800"
              >
                {quickTimes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-stone-400 mt-1">Classroom opens 1 hour prior for setup</p>
            </div>
          </div>

          {/* Duration & Capacity */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-1.5">
                Duration
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[60, 90, 120].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDurationMinutes(mins)}
                    className={`py-1.5 text-xs font-bold rounded-lg border text-center transition-all ${
                      durationMinutes === mins
                        ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                        : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-100'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-stone-600" />
                Max Attendees
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[25, 40, 60].map((seats) => (
                  <button
                    key={seats}
                    type="button"
                    onClick={() => setMaxParticipants(seats)}
                    className={`py-1.5 text-xs font-bold rounded-lg border text-center transition-all ${
                      maxParticipants === seats
                        ? 'bg-stone-900 text-white border-stone-900 shadow-2xs'
                        : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-100'
                    }`}
                  >
                    {seats} seats
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Credit Price Setting (0 to 5 Credits) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-stone-800 uppercase tracking-wider flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-amber-700" />
                Class Pricing (0 – 5 Credits)
              </label>
              <span className="text-xs font-bold text-stone-900">
                {creditCost === 0 ? '🎁 Free Class' : `🪙 ${creditCost} Credit${creditCost === 1 ? '' : 's'} / student`}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {[0, 1, 2, 3, 4, 5].map((price) => (
                <button
                  key={price}
                  type="button"
                  onClick={() => setCreditCost(price)}
                  className={`py-2 px-1 text-xs font-bold rounded-xl border text-center transition-all ${
                    creditCost === price
                      ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                      : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-100'
                  }`}
                >
                  {price === 0 ? '0 (Free)' : `${price} Cr`}
                </button>
              ))}
            </div>
          </div>

          {/* Description & Agenda */}
          <div>
            <label className="block text-xs font-bold text-stone-800 uppercase tracking-wider mb-1.5">
              Curriculum Overview & Agenda
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What will students learn? e.g. Step-by-step problem walkthrough, whiteboard diagrams, live Q&A..."
              className="w-full px-3.5 py-2 bg-white border border-stone-300 rounded-xl text-xs text-stone-800 focus:outline-hidden focus:border-stone-800 focus:ring-2 focus:ring-stone-200 resize-none"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center gap-3 pt-3 border-t border-stone-200">
            <button
              type="button"
              onClick={() => setHostGroupClassModalOpen(false)}
              className="flex-1 py-2.5 px-4 rounded-xl border border-stone-300 text-xs font-bold text-stone-700 hover:bg-stone-100 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title.trim()}
              className="flex-1 py-2.5 px-4 rounded-xl bg-stone-900 hover:bg-black active:scale-98 disabled:opacity-50 text-xs font-bold text-white shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Radio className="w-3.5 h-3.5 text-amber-400" />
              {isSubmitting ? 'Scheduling Masterclass...' : `Publish Class (${creditCost === 0 ? 'Free' : `${creditCost} Cr/seat`})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
