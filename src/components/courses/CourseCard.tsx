import React from 'react';
import { ContentItem } from '../../types';
import { useApp } from '../../context/AppContext';
import { storage } from '../../services/storage';
import {
  Play,
  Lock,
  Unlock,
  Star,
  Clock,
  Users,
  Coins,
  ShieldAlert,
} from 'lucide-react';
import { CoverArtwork } from '../common/CoverArtwork';
import { UserAvatar } from '../common/UserAvatar';

interface CourseCardProps {
  course: ContentItem;
  onWatchCourse: (courseId: string) => void;
  onOpenPortfolio?: (username: string) => void;
}

export const CourseCard: React.FC<CourseCardProps> = ({
  course,
  onWatchCourse,
  onOpenPortfolio,
}) => {
  const { currentUser, isCourseUnlocked, setUnlockConfirmCourse, openReportModal } = useApp();

  const isUnlocked = currentUser ? isCourseUnlocked(course.id) : false;
  const isCreator = currentUser?.id === course.creatorId;
  const isFree = course.creditPrice === 0;

  const handleCardClick = () => {
    if (isUnlocked || isCreator || isFree) {
      onWatchCourse(course.id);
    } else {
      setUnlockConfirmCourse(course);
    }
  };

  const handleActionButton = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isUnlocked || isCreator || isFree) {
      onWatchCourse(course.id);
    } else {
      setUnlockConfirmCourse(course);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-md hover:border-stone-400 transition-all duration-200 flex flex-col justify-between cursor-pointer group"
    >
      <div>
        {/* Generative/Human Cover Thumbnail & Badges */}
        <div className="relative aspect-video w-full overflow-hidden bg-stone-900">
          <CoverArtwork
            thumbnail={course.thumbnail}
            title={course.title}
            category={course.category}
            difficulty={course.difficulty}
            aspectRatio="video"
          />

          {/* Credit Price Pill */}
          <div className="absolute top-2.5 right-2.5 z-10">
            {isUnlocked || isCreator ? (
              <span className="bg-emerald-700/90 backdrop-blur-md text-white text-[11px] font-bold px-2 py-0.5 rounded-md shadow-xs flex items-center gap-1">
                <Unlock className="w-3 h-3" />
                {isCreator ? 'Your Course' : 'Unlocked'}
              </span>
            ) : isFree ? (
              <span className="bg-emerald-700/90 backdrop-blur-md text-white text-[11px] font-bold px-2 py-0.5 rounded-md shadow-xs">
                Free
              </span>
            ) : (
              <span className="bg-stone-900/90 backdrop-blur-md text-amber-300 border border-amber-400/30 text-[11px] font-bold px-2 py-0.5 rounded-md shadow-xs flex items-center gap-1">
                <Coins className="w-3 h-3 text-amber-400" />
                <span>{course.creditPrice} {course.creditPrice === 1 ? 'Cr' : 'Cr'}</span>
              </span>
            )}
          </div>

          {/* Duration Badge */}
          <div className="absolute bottom-2.5 right-2.5 z-10 bg-stone-900/80 backdrop-blur-md text-stone-200 text-[10px] font-medium px-2 py-0.5 rounded-md flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {course.duration}
          </div>

          {/* Play Overlay Button */}
          <div className="absolute inset-0 flex items-center justify-center bg-stone-950/20 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="w-11 h-11 rounded-full bg-white text-stone-900 flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
              <Play className="w-4.5 h-4.5 fill-current ml-0.5" />
            </div>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-md text-[11px]">
              {course.category} • {course.difficulty}
            </span>
            <div className="flex items-center gap-1 text-stone-800 font-bold bg-amber-50 border border-amber-200/60 px-1.5 py-0.5 rounded-md text-[11px]">
              <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
              <span>{course.rating}</span>
              <span className="text-stone-400 font-normal">({course.reviewCount})</span>
            </div>
          </div>

          <h3 className="text-sm font-bold text-stone-900 leading-snug line-clamp-2 group-hover:text-amber-900 transition-colors">
            {course.title}
          </h3>

          <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">
            {course.description}
          </p>

          {/* Creator Attribution */}
          <div className="pt-2.5 border-t border-stone-100 flex items-center justify-between">
            <div
              onClick={(e) => {
                e.stopPropagation();
                if (onOpenPortfolio) onOpenPortfolio(course.creatorName.toLowerCase().replace(' ', ''));
              }}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <UserAvatar name={course.creatorName} avatar={course.creatorAvatar} size="xs" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-stone-800 truncate">{course.creatorName}</p>
                <p className="text-[10px] text-stone-400 truncate">{course.creatorCollege}</p>
              </div>
            </div>

            <div className="text-[10px] text-stone-500 font-medium flex items-center gap-1">
              <Users className="w-3 h-3 text-stone-400" />
              <span>{course.unlocks} Unlocks</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="p-3 bg-stone-50 border-t border-stone-100 flex items-center gap-2">
        {isUnlocked || isCreator || isFree ? (
          <button
            onClick={handleActionButton}
            className="flex-1 py-2 px-3 bg-stone-900 hover:bg-black text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Watch Course Now
          </button>
        ) : (
          <button
            onClick={handleActionButton}
            className="flex-1 py-2 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            Unlock ({course.creditPrice} Cr)
          </button>
        )}

        {!isCreator && (
          <button
            onClick={(e) => {
              e.stopPropagation();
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
              });
            }}
            className="p-2 border border-stone-200 bg-white hover:bg-rose-50 text-stone-400 hover:text-rose-600 rounded-xl transition-colors cursor-pointer"
            title="Report Inappropriate Course"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
