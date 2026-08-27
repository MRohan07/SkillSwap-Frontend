import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  Video,
  FileText,
  FileCode,
  FileArchive,
  File,
  Plus,
  Trash2,
  CheckCircle2,
  Play,
  Film,
  Paperclip,
  Sparkles,
  Download,
  AlertCircle,
  Eye,
  ArrowLeft,
  Image as ImageIcon,
  Palette,
  Coins,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { CourseResource, ContentChapter } from '../../types';
import { PRESET_COVERS, CoverArtwork } from '../common/CoverArtwork';

interface UploadCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UploadCourseModal: React.FC<UploadCourseModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, refreshAppData, showToast } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Java');
  const [skill, setSkill] = useState(currentUser.teachSkills[0] || 'Java');
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [creditPrice, setCreditPrice] = useState<0 | 1 | 2 | 3>(2);
  const [duration, setDuration] = useState('1h 30m');

  // Video Upload State
  const [videoSourceType, setVideoSourceType] = useState<'FILE_UPLOAD' | 'URL' | 'SAMPLE'>('FILE_UPLOAD');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>(
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
  );
  const [videoFileName, setVideoFileName] = useState<string>('');
  const [videoFileSize, setVideoFileSize] = useState<string>('');
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Thumbnail / Cover Artwork State
  const [thumbnail, setThumbnail] = useState('preset_java_slate');
  const [thumbnailType, setThumbnailType] = useState<'PRESET' | 'UPLOAD' | 'URL'>('PRESET');
  const [customThumbnailUrl, setCustomThumbnailUrl] = useState('');
  const thumbnailInputRef = useRef<HTMLInputElement>(null);

  // Shared Course Files & Resources State
  const [resources, setResources] = useState<CourseResource[]>([
    {
      id: 'res_1',
      name: 'Lecture_Notes_Cheatsheet.pdf',
      size: '1.8 MB',
      type: 'PDF',
      description: 'Comprehensive slides, syntax breakdown, and diagram summaries.',
      dataUrl: 'data:text/plain;charset=utf-8,SkillSwap%20Course%20Lecture%20Notes%20and%20Summary',
    },
    {
      id: 'res_2',
      name: 'Starter_Project_Source_Code.zip',
      size: '3.4 MB',
      type: 'ZIP',
      description: 'Complete starter boilerplate and solution code.',
      dataUrl: 'data:text/plain;charset=utf-8,SkillSwap%20Starter%20Project%20Source%20Code%20Archive',
    },
  ]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Chapters & Learning Objectives
  const [objectives, setObjectives] = useState<string[]>([
    'Understand core architectural patterns and principles',
    'Write clean, memory-efficient modular code',
  ]);
  const [tags, setTags] = useState('Java, OOP, Algorithms');

  if (!isOpen) return null;

  // Handle local video file selection
  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
    setVideoFile(file);
    setVideoFileName(file.name);
    setVideoFileSize(`${sizeInMB} MB`);

    const objectUrl = URL.createObjectURL(file);
    setVideoUrl(objectUrl);

    const tempVideo = document.createElement('video');
    tempVideo.preload = 'metadata';
    tempVideo.onloadedmetadata = () => {
      window.URL.revokeObjectURL(tempVideo.src);
      const minutes = Math.floor(tempVideo.duration / 60);
      const seconds = Math.floor(tempVideo.duration % 60);
      if (minutes > 0) {
        setDuration(`${minutes}m ${seconds}s`);
      }
    };
    tempVideo.src = objectUrl;

    showToast({
      type: 'success',
      title: 'Video Loaded! 🎬',
      message: `${file.name} (${sizeInMB} MB) is ready for course publishing.`,
    });
  };

  // Handle custom thumbnail upload
  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setThumbnail(reader.result);
        showToast({
          type: 'success',
          title: 'Cover Image Uploaded 🎨',
          message: 'Custom course thumbnail loaded successfully.',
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
        title: 'Custom URL Applied',
        message: 'Loaded course thumbnail from web URL.',
      });
    }
  };

  // Handle attaching downloadable resources/files
  const handleResourceFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newResources: CourseResource[] = [];

    Array.from(files).forEach((file: File, index) => {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      let type: CourseResource['type'] = 'DOCUMENT';
      if (ext === 'pdf') type = 'PDF';
      else if (['zip', 'rar', 'tar', 'gz', '7z'].includes(ext)) type = 'ZIP';
      else if (['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'cpp', 'c', 'sql', 'html', 'css', 'json'].includes(ext))
        type = 'CODE';
      else if (['png', 'jpg', 'jpeg', 'svg', 'webp'].includes(ext)) type = 'IMAGE';

      const sizeStr =
        file.size > 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.round(file.size / 1024)} KB`;

      const reader = new FileReader();
      reader.onload = () => {
        const resItem: CourseResource = {
          id: 'res_' + Date.now() + '_' + index,
          name: file.name,
          size: sizeStr,
          type,
          dataUrl: typeof reader.result === 'string' ? reader.result : undefined,
          description: `Uploaded ${type.toLowerCase()} file for students.`,
        };
        setResources((prev) => [...prev, resItem]);
      };
      reader.readAsDataURL(file);
    });

    showToast({
      type: 'info',
      title: 'Files Attached 📎',
      message: `Added ${files.length} downloadable file(s) to this course.`,
    });
  };

  const handleRemoveResource = (id: string) => {
    setResources(resources.filter((r) => r.id !== id));
  };

  const handleAddObjective = () => {
    setObjectives([...objectives, '']);
  };

  const handleObjectiveChange = (index: number, val: string) => {
    const updated = [...objectives];
    updated[index] = val;
    setObjectives(updated);
  };

  const handleRemoveObjective = (index: number) => {
    setObjectives(objectives.filter((_, i) => i !== index));
  };


  const handleSubmit = async (status: 'APPROVED' | 'PENDING_REVIEW') => {
    if (!title.trim() || !description.trim()) {
      showToast({
        type: 'error',
        title: 'Missing Fields',
        message: 'Please provide a course title and description.',
      });
      return;
    }

    if (!videoUrl) {
      showToast({
        type: 'error',
        title: 'Missing Video',
        message: 'Please upload a lecture video or select a sample tutorial video.',
      });
      return;
    }

    const createdChapters: ContentChapter[] = [
      {
        id: 'ch1',
        title: '1. Introduction & Core Fundamentals',
        duration: '15m',
        videoUrl,
        isFreePreview: true,
      },
      {
        id: 'ch2',
        title: '2. Deep Dive: Code Implementation & Practical Examples',
        duration: duration || '45m',
        videoUrl,
        isFreePreview: false,
      },
      {
        id: 'ch3',
        title: '3. Architectural Patterns & Best Practices',
        duration: '30m',
        videoUrl,
        isFreePreview: false,
      },
    ];

    const res = await api.courses.upload({
      title: title.trim(),
      description: description.trim(),
      category,
      skill,
      difficulty,
      thumbnail: thumbnail || 'preset_java_slate',
      videoUrl,
      duration,
      creditPrice,
      status,
      learningObjectives: objectives.filter((o) => o.trim().length > 0),
      prerequisites: ['Basic programming fundamentals'],
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      chapters: createdChapters,
      resources: resources,
    });

    if (res.success) {
      await refreshAppData();
      showToast({
        type: 'success',
        title: status === 'APPROVED' ? 'Course Published! 🚀' : 'Course Submitted for Review 📋',
        message:
          status === 'APPROVED'
            ? `Your course "${title}" is now live! You earn ${creditPrice} credits on every student unlock.`
            : 'Your course has been submitted for administrator review.',
      });
      onClose();
    } else {
      showToast({
        type: 'error',
        title: 'Upload Failed',
        message: res.error || 'Failed to upload course.',
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-stone-200 w-full max-w-3xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4.5 bg-stone-900 text-stone-100 flex items-center justify-between border-b border-stone-800 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 transition-colors cursor-pointer"
              title="Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <Upload className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
                Create Pre-Recorded Course & Tutorial
              </h3>
              <p className="text-xs text-stone-400">
                Upload lecture video, select cover thumbnail, attach study files, and set credit price.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-white rounded-xl hover:bg-stone-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 text-xs text-stone-700">
          {/* Section 1: Course Overview */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-stone-900 font-bold text-xs uppercase tracking-wider pb-1 border-b border-stone-200">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>1. Course Information</span>
            </div>

            <div>
              <label className="block font-bold text-stone-800 uppercase tracking-wider mb-1.5">
                Course Title: <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Enterprise Java Concurrency & Multithreading Systems"
                className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-xl text-xs font-semibold text-stone-900 focus:outline-hidden focus:border-stone-800 focus:ring-2 focus:ring-stone-200 transition-all placeholder:text-stone-400"
              />
            </div>

            <div>
              <label className="block font-bold text-stone-800 uppercase tracking-wider mb-1.5">
                Course Description: <span className="text-rose-600">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what students will learn, codebase architectures covered, and practical takeaways..."
                rows={3}
                className="w-full p-3 bg-white border border-stone-300 rounded-xl text-xs text-stone-800 focus:outline-hidden focus:border-stone-800 focus:ring-2 focus:ring-stone-200 transition-all leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Category:
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-semibold text-stone-800"
                >
                  <option value="Java">Java</option>
                  <option value="Python">Python</option>
                  <option value="DSA">DSA & LeetCode</option>
                  <option value="React">React & Frontend</option>
                  <option value="SQL">SQL & Databases</option>
                  <option value="AI/ML">AI & Machine Learning</option>
                  <option value="UI/UX">UI/UX & Figma</option>
                  <option value="DevOps">DevOps & Cloud</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Primary Skill:
                </label>
                <input
                  type="text"
                  value={skill}
                  onChange={(e) => setSkill(e.target.value)}
                  placeholder="e.g. Java Concurrency, FastAPI"
                  className="w-full p-2.5 bg-white border border-stone-300 rounded-xl text-stone-800 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 uppercase tracking-wider mb-1">
                  Difficulty Level:
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="w-full p-2.5 bg-white border border-stone-300 rounded-xl font-semibold text-stone-800"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Course Cover Artwork & Thumbnail (NEW UI PICKER) */}
          <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-stone-900 uppercase tracking-wider flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-amber-700" />
                <span>2. Course Cover Artwork & Thumbnail <span className="text-rose-600">*</span></span>
              </label>
              <span className="text-[11px] text-stone-500 font-medium">Displayed in course catalog & player</span>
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
                  thumbnailInputRef.current?.click();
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
              ref={thumbnailInputRef}
              onChange={handleThumbnailChange}
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="hidden"
            />

            {/* Preset Chooser */}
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
                onClick={() => thumbnailInputRef.current?.click()}
                className="border-2 border-dashed border-stone-300 hover:border-stone-700 bg-white rounded-2xl p-5 text-center cursor-pointer transition-colors"
              >
                <Upload className="w-6 h-6 text-stone-500 mx-auto mb-2" />
                <p className="font-bold text-stone-800">Click to choose a course cover from your computer</p>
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
                  placeholder="https://example.com/course-cover.jpg"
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
                Live Card Cover Preview:
              </span>
              <div className="max-w-xs mx-auto rounded-2xl overflow-hidden shadow-sm border border-stone-300">
                <CoverArtwork
                  thumbnail={thumbnail}
                  title={title || 'Enterprise Java Concurrency & Multithreading'}
                  category={category}
                  difficulty={difficulty}
                  aspectRatio="video"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Video Upload & Stream Source */}
          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-between pb-1 border-b border-stone-200">
              <div className="flex items-center gap-2 text-stone-900 font-bold text-xs uppercase tracking-wider">
                <Film className="w-4 h-4 text-amber-600" />
                <span>3. Lecture Video File</span>
              </div>
              <span className="text-[11px] font-bold text-stone-500">MP4, WebM, MOV supported</span>
            </div>

            {/* Video Source Type Toggle */}
            <div className="grid grid-cols-3 gap-2 bg-stone-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setVideoSourceType('FILE_UPLOAD')}
                className={`py-1.5 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
                  videoSourceType === 'FILE_UPLOAD'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Video File</span>
              </button>

              <button
                type="button"
                onClick={() => setVideoSourceType('URL')}
                className={`py-1.5 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
                  videoSourceType === 'URL'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                <span>Video URL</span>
              </button>

              <button
                type="button"
                onClick={() => setVideoSourceType('SAMPLE')}
                className={`py-1.5 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-1.5 ${
                  videoSourceType === 'SAMPLE'
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Sample Library</span>
              </button>
            </div>

            {/* Option A: Local File Upload */}
            {videoSourceType === 'FILE_UPLOAD' && (
              <div className="space-y-3">
                <input
                  type="file"
                  ref={videoInputRef}
                  onChange={handleVideoFileChange}
                  accept="video/mp4,video/webm,video/ogg,video/quicktime,video/mkv"
                  className="hidden"
                />

                <div
                  onClick={() => videoInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                    videoFile
                      ? 'border-emerald-400 bg-emerald-50/50 hover:bg-emerald-50'
                      : 'border-stone-300 bg-stone-50 hover:bg-stone-100 hover:border-stone-500'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-stone-200 text-stone-700 flex items-center justify-center mx-auto mb-2">
                    <Video className="w-5 h-5" />
                  </div>
                  {videoFile ? (
                    <div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full mb-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Video Loaded Successfully
                      </span>
                      <p className="text-xs font-bold text-stone-900">{videoFileName}</p>
                      <p className="text-[11px] text-stone-500">
                        Size: {videoFileSize} • Click to choose a different video file
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-xs font-bold text-stone-800">
                        Click to browse or drag & drop your video lecture
                      </p>
                      <p className="text-[11px] text-stone-500 mt-1">
                        Supports MP4, WebM, MOV files.
                      </p>
                      <span className="inline-block mt-2.5 px-3.5 py-1.5 bg-stone-900 text-white font-bold text-xs rounded-xl shadow-xs hover:bg-black">
                        Select Video from Computer
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Option B: Video URL */}
            {videoSourceType === 'URL' && (
              <div className="space-y-2">
                <label className="block font-bold text-stone-700 uppercase tracking-wider">
                  Direct Video / MP4 URL:
                </label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://example.com/videos/my-course-lecture.mp4"
                  className="w-full p-2.5 bg-white border border-stone-300 rounded-xl text-stone-800 font-medium"
                />
              </div>
            )}

            {/* Option C: Preset Sample Videos */}
            {videoSourceType === 'SAMPLE' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  {
                    name: 'Algorithms & Data Structures Walkthrough',
                    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
                    duration: '1h 50m',
                  },
                  {
                    name: 'Full-Stack React & Node Production Guide',
                    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
                    duration: '2h 15m',
                  },
                  {
                    name: 'Pythonic Automation & Backend Scripting',
                    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
                    duration: '1h 20m',
                  },
                  {
                    name: 'SQL Query Optimization & Database Indexing',
                    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
                    duration: '1h 45m',
                  },
                ].map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setVideoUrl(sample.url);
                      setDuration(sample.duration);
                      showToast({
                        type: 'info',
                        title: 'Sample Video Selected',
                        message: `Set course video to ${sample.name}`,
                      });
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                      videoUrl === sample.url
                        ? 'border-stone-900 bg-stone-900 text-white font-bold'
                        : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                    }`}
                  >
                    <Play className="w-4 h-4 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{sample.name}</p>
                      <span className="text-[10px] opacity-70">Duration: {sample.duration}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Section 4: Downloadable Files & Resources */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between pb-1 border-b border-stone-200">
              <div className="flex items-center gap-2 text-stone-900 font-bold text-xs uppercase tracking-wider">
                <Paperclip className="w-4 h-4 text-amber-600" />
                <span>4. Share Downloadable Files & Resources</span>
              </div>
              <span className="text-[11px] font-bold text-stone-500">
                {resources.length} file(s) attached
              </span>
            </div>

            {/* Hidden Resource File Input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleResourceFilesChange}
              multiple
              accept=".pdf,.zip,.rar,.tar,.gz,.7z,.py,.java,.js,.ts,.sql,.txt,.doc,.docx,.ppt,.pptx,.png,.jpg"
              className="hidden"
            />

            {/* Trigger Button */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border border-dashed border-stone-300 bg-stone-50 hover:bg-stone-100 rounded-2xl p-3.5 text-center cursor-pointer transition-all flex items-center justify-center gap-3"
            >
              <div className="w-7 h-7 rounded-lg bg-stone-800 text-white flex items-center justify-center">
                <Plus className="w-4 h-4" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-stone-900">
                  Click to attach study notes or source code archives
                </p>
                <p className="text-[10px] text-stone-500">
                  Supports PDF notes, ZIP starter archives, source code files, and cheatsheets.
                </p>
              </div>
            </div>

            {/* List of Attached Resources */}
            <div className="space-y-1.5">
              {resources.map((res) => {
                let Icon = File;
                if (res.type === 'PDF') Icon = FileText;
                else if (res.type === 'ZIP') Icon = FileArchive;
                else if (res.type === 'CODE') Icon = FileCode;

                return (
                  <div
                    key={res.id}
                    className="p-2.5 bg-white border border-stone-200 rounded-xl flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-1.5 rounded-lg bg-stone-100 border border-stone-200 text-stone-700">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-stone-800 truncate text-xs">{res.name}</p>
                        <p className="text-[10px] text-stone-400">
                          {res.size} • {res.type}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveResource(res.id)}
                      className="p-1 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 5: Pricing (0, 1, 2, 3 Credits) */}
          <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-950 uppercase tracking-wider text-xs flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-amber-700" />
                <span>5. Unlock Price (Credit Economy):</span>
              </span>
              <span className="text-amber-900 text-xs font-bold">
                +{creditPrice} {creditPrice === 1 ? 'Credit' : 'Credits'} per unlock
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {[0, 1, 2, 3].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setCreditPrice(val as any)}
                  className={`p-2 rounded-xl font-bold text-center border transition-all cursor-pointer ${
                    creditPrice === val
                      ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                      : 'bg-white text-stone-700 border-amber-200 hover:bg-amber-100/50'
                  }`}
                >
                  {val === 0 ? 'Free (0 Cr)' : `🪙 ${val} Cr`}
                </button>
              ))}
            </div>
          </div>

          {/* Section 6: Learning Objectives */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <label className="font-bold text-stone-800 uppercase tracking-wider">
                6. Learning Objectives:
              </label>
              <button
                type="button"
                onClick={handleAddObjective}
                className="text-stone-800 font-bold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Goal
              </button>
            </div>
            <div className="space-y-1.5">
              {objectives.map((obj, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={obj}
                    onChange={(e) => handleObjectiveChange(i, e.target.value)}
                    placeholder="e.g. Master concurrency locks, thread safety, and memory models"
                    className="flex-1 p-2 bg-white border border-stone-300 rounded-xl text-stone-800"
                  />
                  {objectives.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveObjective(i)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Section 7: Tags */}
          <div>
            <label className="block font-bold text-stone-800 uppercase tracking-wider mb-1">
              Tags (comma separated):
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Java, OOP, Spring Boot, Backend, Concurrency"
              className="w-full p-2 bg-white border border-stone-300 rounded-xl text-stone-800"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => handleSubmit('PENDING_REVIEW')}
            className="px-4 py-2 bg-stone-200 hover:bg-stone-300 text-stone-800 rounded-xl font-bold text-xs transition-colors cursor-pointer"
          >
            Save Draft
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-bold text-stone-600 hover:text-stone-900 rounded-xl hover:bg-stone-200 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
            <button
              type="button"
              onClick={() => handleSubmit('APPROVED')}
              className="px-5 py-2 bg-stone-900 hover:bg-black text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-4 h-4 text-amber-400" />
              <span>Publish Course ({creditPrice} Cr)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
