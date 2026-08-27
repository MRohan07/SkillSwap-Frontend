import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateSkillMatch } from '../../services/matchmaker';
import { PeerCard } from '../peers/PeerCard';
import { CourseCard } from '../courses/CourseCard';
import {
  Search,
  Filter,
  SlidersHorizontal,
  GraduationCap,
  Star,
  Users,
  BookOpen,
  Video,
  X,
  Sparkles,
  ArrowRight,
  Calendar,
  Clock,
  Coins,
} from 'lucide-react';
import { User, ContentItem, Session } from '../../types';

interface SearchPeopleViewProps {
  onOpenMessage: (user: User) => void;
  onOpenPortfolio: (username: string) => void;
  onWatchCourse?: (courseId: string) => void;
  onEnterClassroom?: (sessionId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

export const SearchPeopleView: React.FC<SearchPeopleViewProps> = ({
  onOpenMessage,
  onOpenPortfolio,
  onWatchCourse,
  onEnterClassroom,
  onNavigateTab,
}) => {
  const { currentUser, users, courses, sessions, searchQuery, setSearchQuery, joinLiveClass } = useApp();

  const [activeSearchTab, setActiveSearchTab] = useState<'ALL' | 'PEERS' | 'COURSES' | 'CLASSES'>('ALL');
  const [teachingSkillFilter, setTeachingSkillFilter] = useState('');
  const [learningSkillFilter, setLearningSkillFilter] = useState('');
  const [collegeFilter, setCollegeFilter] = useState('ALL');
  const [minRatingFilter, setMinRatingFilter] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Extract unique colleges
  const colleges = useMemo(() => {
    const set = new Set<string>();
    users.forEach((u) => {
      if (u.college) set.add(u.college);
    });
    return Array.from(set);
  }, [users]);

  // Filtered Peers
  const filteredPeers = useMemo(() => {
    return users
      .filter((u) => u.id !== currentUser.id && u.status === 'active')
      .filter((u) => {
        // Query search
        if (searchQuery) {
          const q = searchQuery.toLowerCase().trim();
          const matchName = u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q);
          const matchCollege = u.college.toLowerCase().includes(q);
          const matchCourse = u.course.toLowerCase().includes(q);
          const matchTeach = u.teachSkills.some((s) => s.toLowerCase().includes(q));
          const matchLearn = u.learnSkills.some((s) => s.toLowerCase().includes(q));
          const matchBio = (u.bio || '').toLowerCase().includes(q);
          if (!matchName && !matchCollege && !matchCourse && !matchTeach && !matchLearn && !matchBio) return false;
        }

        // Teaching skill filter
        if (teachingSkillFilter) {
          const tf = teachingSkillFilter.toLowerCase().trim();
          if (!u.teachSkills.some((s) => s.toLowerCase().includes(tf))) return false;
        }

        // Learning skill filter
        if (learningSkillFilter) {
          const lf = learningSkillFilter.toLowerCase().trim();
          if (!u.learnSkills.some((s) => s.toLowerCase().includes(lf))) return false;
        }

        // College filter
        if (collegeFilter !== 'ALL' && u.college !== collegeFilter) return false;

        // Rating filter
        if (u.rating < minRatingFilter) return false;

        return true;
      })
      .map((u) => ({
        user: u,
        match: calculateSkillMatch(currentUser, u),
      }));
  }, [currentUser, users, searchQuery, teachingSkillFilter, learningSkillFilter, collegeFilter, minRatingFilter]);

  // Filtered Courses
  const filteredCourses = useMemo(() => {
    return courses
      .filter((c) => c.status === 'APPROVED')
      .filter((c) => {
        if (searchQuery) {
          const q = searchQuery.toLowerCase().trim();
          const matchTitle = c.title.toLowerCase().includes(q);
          const matchDesc = c.description.toLowerCase().includes(q);
          const matchCreator = c.creatorName.toLowerCase().includes(q);
          const matchSkill = c.skill.toLowerCase().includes(q);
          const matchTags = c.tags.some((t) => t.toLowerCase().includes(q));
          const matchCat = c.category.toLowerCase().includes(q);
          if (!matchTitle && !matchDesc && !matchCreator && !matchSkill && !matchTags && !matchCat) return false;
        }

        if (categoryFilter !== 'ALL' && c.category !== categoryFilter) return false;

        return true;
      });
  }, [courses, searchQuery, categoryFilter]);

  // Filtered Live Classes
  const filteredClasses = useMemo(() => {
    return sessions
      .filter((s) => s.type === 'GROUP_CLASS' && s.status === 'SCHEDULED')
      .filter((s) => {
        if (searchQuery) {
          const q = searchQuery.toLowerCase().trim();
          const matchTitle = (s.title || '').toLowerCase().includes(q);
          const matchSkill = s.skill.toLowerCase().includes(q);
          const matchTeacher = s.teacherName.toLowerCase().includes(q);
          const matchNotes = (s.notes || '').toLowerCase().includes(q);
          if (!matchTitle && !matchSkill && !matchTeacher && !matchNotes) return false;
        }
        return true;
      });
  }, [sessions, searchQuery]);

  const totalResultsCount = filteredPeers.length + filteredCourses.length + filteredClasses.length;

  const hasActiveFilters =
    searchQuery ||
    teachingSkillFilter ||
    learningSkillFilter ||
    collegeFilter !== 'ALL' ||
    minRatingFilter > 0 ||
    categoryFilter !== 'ALL';

  const clearAllFilters = () => {
    setSearchQuery('');
    setTeachingSkillFilter('');
    setLearningSkillFilter('');
    setCollegeFilter('ALL');
    setMinRatingFilter(0);
    setCategoryFilter('ALL');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Search Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Search className="w-6 h-6 text-indigo-600" />
            <span>Search & Discovery Hub</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Search student mentors, mutual skill swaps, recorded courses, and upcoming live workshops.
          </p>
        </div>

        {/* Global Tabs Switcher */}
        <div className="flex items-center gap-1.5 bg-slate-200/80 p-1 rounded-xl self-start md:self-auto">
          {[
            { id: 'ALL', label: `All (${totalResultsCount})` },
            { id: 'PEERS', label: `Peers (${filteredPeers.length})`, icon: Users },
            { id: 'COURSES', label: `Courses (${filteredCourses.length})`, icon: BookOpen },
            { id: 'CLASSES', label: `Live Classes (${filteredClasses.length})`, icon: Video },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSearchTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeSearchTab === tab.id
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.icon && <tab.icon className="w-3.5 h-3.5" />}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Filter Panel */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs space-y-4">
        {/* Main Search Input */}
        <div className="relative">
          <Search className="w-5 h-5 text-indigo-600 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by keywords, skills (Java, Python, React, SQL), students, topics, or campus..."
            className="w-full pl-11 pr-10 py-3 bg-slate-50 hover:bg-slate-100/60 focus:bg-white text-sm font-semibold text-slate-800 rounded-2xl border border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 focus:outline-none transition-all placeholder:text-slate-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-3 p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-200/50"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Detailed Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Teaches Skill:
            </label>
            <input
              type="text"
              value={teachingSkillFilter}
              onChange={(e) => setTeachingSkillFilter(e.target.value)}
              placeholder="e.g. Java, Concurrency, SQL"
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Wants to Learn:
            </label>
            <input
              type="text"
              value={learningSkillFilter}
              onChange={(e) => setLearningSkillFilter(e.target.value)}
              placeholder="e.g. React, Next.js, ML"
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              University / Campus:
            </label>
            <select
              value={collegeFilter}
              onChange={(e) => setCollegeFilter(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:border-indigo-500"
            >
              <option value="ALL">All Universities</option>
              {colleges.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Course Category:
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:border-indigo-500"
            >
              <option value="ALL">All Categories</option>
              <option value="Java">Java</option>
              <option value="Python">Python</option>
              <option value="DSA">DSA & LeetCode</option>
              <option value="React">React</option>
              <option value="SQL">SQL</option>
              <option value="AI/ML">AI/ML</option>
              <option value="UI/UX">UI/UX</option>
            </select>
          </div>
        </div>

        {/* Active Filters Summary */}
        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
            <span className="text-slate-600 font-medium">
              Found <strong>{totalResultsCount}</strong> total items across platform
            </span>
            <button
              onClick={clearAllFilters}
              className="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        )}
      </div>

      {/* No Results Fallback */}
      {totalResultsCount === 0 && (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
          <Search className="w-12 h-12 mx-auto text-slate-300 mb-2" />
          <h3 className="text-base font-bold text-slate-800">No results found for "{searchQuery}"</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Try searching for a different technology (e.g. Java, Python, React, SQL) or resetting your filters.
          </p>
          <button
            onClick={clearAllFilters}
            className="mt-3 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* View 1: ALL RESULTS */}
      {activeSearchTab === 'ALL' && totalResultsCount > 0 && (
        <div className="space-y-8">
          {/* Matching Peers */}
          {filteredPeers.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-600" />
                  <span>Matching Peers & Skill Mentors ({filteredPeers.length})</span>
                </h3>
                <button
                  onClick={() => setActiveSearchTab('PEERS')}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                >
                  <span>View all mentors</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPeers.slice(0, 3).map(({ user, match }) => (
                  <PeerCard
                    key={user.id}
                    user={user}
                    match={match}
                    onOpenMessage={onOpenMessage}
                    onOpenPortfolio={onOpenPortfolio}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Matching Courses */}
          {filteredCourses.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-indigo-600" />
                  <span>Matching Recorded Courses & Tutorials ({filteredCourses.length})</span>
                </h3>
                <button
                  onClick={() => setActiveSearchTab('COURSES')}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                >
                  <span>View all courses</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCourses.slice(0, 3).map((course) => (
                  <CourseCard
                    key={course.id}
                    course={course}
                    onWatchCourse={onWatchCourse || (() => {})}
                    onOpenPortfolio={onOpenPortfolio}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Matching Live Classes */}
          {filteredClasses.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Video className="w-4 h-4 text-indigo-600" />
                  <span>Matching Upcoming Live Workshops ({filteredClasses.length})</span>
                </h3>
                <button
                  onClick={() => setActiveSearchTab('CLASSES')}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                >
                  <span>View all workshops</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredClasses.slice(0, 2).map((session) => (
                  <div
                    key={session.id}
                    className="p-5 bg-white border border-slate-200 rounded-3xl shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-indigo-300 transition-all"
                  >
                    <div className="space-y-1 min-w-0">
                      <span className="text-[10px] font-extrabold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md uppercase">
                        {session.skill}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 truncate">
                        {session.title || `Live Workshop on ${session.skill}`}
                      </h4>
                      <p className="text-xs text-slate-500 flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {session.scheduledDate || session.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {session.scheduledTime || session.time}
                        </span>
                      </p>
                    </div>

                    <button
                      onClick={() => joinLiveClass(session.id)}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs shrink-0 cursor-pointer"
                    >
                      <Coins className="w-3.5 h-3.5 text-amber-300" />
                      <span>Join (1 Credit)</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* View 2: PEERS ONLY */}
      {activeSearchTab === 'PEERS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700">
              Showing {filteredPeers.length} matching student mentors
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPeers.map(({ user, match }) => (
              <PeerCard
                key={user.id}
                user={user}
                match={match}
                onOpenMessage={onOpenMessage}
                onOpenPortfolio={onOpenPortfolio}
              />
            ))}
          </div>
        </div>
      )}

      {/* View 3: COURSES ONLY */}
      {activeSearchTab === 'COURSES' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700">
              Showing {filteredCourses.length} recorded courses & video tutorials
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onWatchCourse={onWatchCourse || (() => {})}
                onOpenPortfolio={onOpenPortfolio}
              />
            ))}
          </div>
        </div>
      )}

      {/* View 4: CLASSES ONLY */}
      {activeSearchTab === 'CLASSES' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-700">
              Showing {filteredClasses.length} upcoming live group masterclasses
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredClasses.map((session) => (
              <div
                key={session.id}
                className="p-5 bg-white border border-slate-200 rounded-3xl shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <span className="text-[10px] font-extrabold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md uppercase">
                    {session.skill}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 truncate">
                    {session.title || `Live Workshop on ${session.skill}`}
                  </h4>
                  <p className="text-xs text-slate-500 flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {session.scheduledDate || session.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {session.scheduledTime || session.time}
                    </span>
                  </p>
                </div>

                <button
                  onClick={() => joinLiveClass(session.id)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs shrink-0 cursor-pointer"
                >
                  <Coins className="w-3.5 h-3.5 text-amber-300" />
                  <span>Join (1 Credit)</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
