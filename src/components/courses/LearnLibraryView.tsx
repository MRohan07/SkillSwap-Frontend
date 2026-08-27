import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { CourseCard } from './CourseCard';
import { UploadCourseModal } from './UploadCourseModal';
import {
  BookOpen,
  Search,
  Filter,
  PlusCircle,
  Video,
  FileText,
  X,
} from 'lucide-react';

interface LearnLibraryViewProps {
  onWatchCourse: (courseId: string) => void;
  onOpenPortfolio: (username: string) => void;
}

export const LearnLibraryView: React.FC<LearnLibraryViewProps> = ({
  onWatchCourse,
  onOpenPortfolio,
}) => {
  const { courses, searchQuery, setSearchQuery } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedPrice, setSelectedPrice] = useState<string>('ALL');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('ALL');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [localSearchInput, setLocalSearchInput] = useState('');

  const categories = [
    'ALL',
    'Java',
    'Python',
    'DSA',
    'React',
    'SQL',
    'AI/ML',
    'UI/UX',
    'System Design',
    'Interview Prep',
  ];

  const filteredCourses = useMemo(() => {
    const activeQuery = (localSearchInput || searchQuery || '').trim().toLowerCase();

    return courses
      .filter((c) => c.status === 'APPROVED' || !c.status)
      .filter((c) => {
        // Search query matching title, topic, description, tags, and creator name
        if (activeQuery) {
          const matchTitle = c.title.toLowerCase().includes(activeQuery);
          const matchDesc = c.description.toLowerCase().includes(activeQuery);
          const matchCreator = c.creatorName.toLowerCase().includes(activeQuery);
          const matchCategory = c.category.toLowerCase().includes(activeQuery);
          const matchTags = c.tags.some((t) => t.toLowerCase().includes(activeQuery));
          if (!matchTitle && !matchDesc && !matchCreator && !matchCategory && !matchTags) {
            return false;
          }
        }

        // Category
        if (selectedCategory !== 'ALL' && c.category !== selectedCategory) return false;

        // Difficulty
        if (selectedDifficulty !== 'ALL' && c.difficulty !== selectedDifficulty) return false;

        // Price
        if (selectedPrice === 'FREE' && c.creditPrice !== 0) return false;
        if (selectedPrice === '1_CREDIT' && c.creditPrice !== 1) return false;
        if (selectedPrice === '2_CREDITS' && c.creditPrice !== 2) return false;
        if (selectedPrice === '3_CREDITS' && c.creditPrice !== 3) return false;

        return true;
      });
  }, [courses, searchQuery, localSearchInput, selectedCategory, selectedDifficulty, selectedPrice]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="bg-stone-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden border border-stone-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-sm">
        <div className="max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-800 border border-stone-700 text-stone-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            Complete Recorded Courses & Notes
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Structured Courses & Lecture Notes
          </h1>
          <p className="text-stone-300 text-xs sm:text-sm mt-2 leading-relaxed">
            Browse student-authored deep dives in Java, Python, React, DSA, and System Design with attached source code and downloadable summaries.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-medium">
            <span className="flex items-center gap-1.5 bg-stone-800/80 px-3 py-1.5 rounded-xl border border-stone-700">
              <Video className="w-3.5 h-3.5 text-emerald-400" />
              <span>Full Video Curriculums</span>
            </span>
            <span className="flex items-center gap-1.5 bg-stone-800/80 px-3 py-1.5 rounded-xl border border-stone-700">
              <FileText className="w-3.5 h-3.5 text-amber-300" />
              <span>Attached Project Files & Notes</span>
            </span>
          </div>
        </div>

        <button
          onClick={() => setUploadModalOpen(true)}
          className="px-5 py-3 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs active:scale-95 transition-all flex items-center gap-2 shrink-0 cursor-pointer shadow-xs"
        >
          <PlusCircle className="w-4 h-4" />
          Publish Complete Course (+Credits)
        </button>
      </div>

      {/* Prominent Search Bar */}
      <div className="bg-white rounded-2xl p-3 sm:p-4 border border-stone-200 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={localSearchInput}
            onChange={(e) => {
              setLocalSearchInput(e.target.value);
              setSearchQuery(e.target.value);
            }}
            placeholder="Search courses by title, topic, or instructor (e.g. Java Concurrency, DSA, System Design)..."
            className="w-full pl-10 pr-9 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs sm:text-sm font-medium text-stone-900 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:border-stone-400"
          />
          {localSearchInput && (
            <button
              onClick={() => {
                setLocalSearchInput('');
                setSearchQuery('');
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-stone-600 font-semibold pl-1">
            <Filter className="w-3.5 h-3.5 text-stone-400" />
            <span>Filter:</span>
          </div>

          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="text-xs bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 font-medium text-stone-700 focus:bg-white focus:outline-none cursor-pointer"
          >
            <option value="ALL">Difficulty: All</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            value={selectedPrice}
            onChange={(e) => setSelectedPrice(e.target.value)}
            className="text-xs bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 font-medium text-stone-700 focus:bg-white focus:outline-none cursor-pointer"
          >
            <option value="ALL">Price: All Credits</option>
            <option value="FREE">Free (0 Cr)</option>
            <option value="1_CREDIT">1 Credit</option>
            <option value="2_CREDITS">2 Credits</option>
            <option value="3_CREDITS">3 Credits</option>
          </select>
        </div>
      </div>

      {/* Category Pills Slider */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'bg-white text-stone-700 border border-stone-200 hover:border-stone-300 hover:bg-stone-50'
              }`}
            >
              {cat === 'ALL' ? 'All Topics & Courses' : cat}
            </button>
          );
        })}
      </div>

      {/* Courses Grid Header */}
      <div className="flex items-center justify-between text-xs text-stone-500 font-medium px-1">
        <span>
          Showing <strong>{filteredCourses.length}</strong> complete verified courses with notes
        </span>
        {(localSearchInput || selectedCategory !== 'ALL' || selectedPrice !== 'ALL' || selectedDifficulty !== 'ALL') && (
          <button
            onClick={() => {
              setLocalSearchInput('');
              setSearchQuery('');
              setSelectedCategory('ALL');
              setSelectedPrice('ALL');
              setSelectedDifficulty('ALL');
            }}
            className="text-stone-800 hover:underline font-bold flex items-center gap-1 cursor-pointer"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Courses Grid */}
      {filteredCourses.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-stone-200 p-8 space-y-3">
          <BookOpen className="w-12 h-12 mx-auto text-stone-300" />
          <h3 className="text-base font-bold text-stone-800">No courses found matching "{localSearchInput || selectedCategory}"</h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Try searching for a different course name or topic like Java, Python, React, or DSA.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('ALL');
              setSelectedPrice('ALL');
              setSelectedDifficulty('ALL');
              setLocalSearchInput('');
              setSearchQuery('');
            }}
            className="px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-bold hover:bg-black transition-colors cursor-pointer"
          >
            Show All Courses
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onWatchCourse={onWatchCourse}
              onOpenPortfolio={onOpenPortfolio}
            />
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <UploadCourseModal isOpen={uploadModalOpen} onClose={() => setUploadModalOpen(false)} />
    </div>
  );
};
