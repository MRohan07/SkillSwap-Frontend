import React from 'react';

interface UserAvatarProps {
  name: string;
  avatar?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
  showOnlineStatus?: boolean;
  isOnline?: boolean;
  roleBadge?: 'admin' | 'tutor' | 'host' | 'verified';
  onClick?: () => void;
}

// Warm, human color palettes for monogram avatars
const MONOGRAM_PALETTES = [
  { bg: 'bg-amber-100 text-amber-900 border-amber-300', dot: 'bg-amber-600' },
  { bg: 'bg-emerald-100 text-emerald-900 border-emerald-300', dot: 'bg-emerald-600' },
  { bg: 'bg-slate-200 text-slate-800 border-slate-300', dot: 'bg-slate-700' },
  { bg: 'bg-orange-100 text-orange-900 border-orange-300', dot: 'bg-orange-600' },
  { bg: 'bg-stone-200 text-stone-800 border-stone-300', dot: 'bg-stone-700' },
  { bg: 'bg-teal-100 text-teal-900 border-teal-300', dot: 'bg-teal-600' },
  { bg: 'bg-indigo-100 text-indigo-900 border-indigo-300', dot: 'bg-indigo-700' },
];

function getPalette(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % MONOGRAM_PALETTES.length;
  return MONOGRAM_PALETTES[index];
}

function getInitials(name: string): string {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  avatar,
  size = 'md',
  className = '',
  showOnlineStatus = false,
  isOnline = true,
  roleBadge,
  onClick,
}) => {
  const isCustomImage =
    avatar &&
    (avatar.startsWith('data:') ||
      avatar.startsWith('blob:') ||
      avatar.startsWith('/') ||
      (avatar.startsWith('http') && !avatar.includes('images.unsplash.com')));

  const initials = getInitials(name);
  const palette = getPalette(name || 'User');

  const sizeClasses = {
    xs: 'w-6 h-6 text-[10px]',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg font-bold',
    '2xl': 'w-20 h-20 text-xl font-bold',
  };

  const statusSizes = {
    xs: 'w-1.5 h-1.5',
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
    xl: 'w-3.5 h-3.5',
    '2xl': 'w-4 h-4',
  };

  return (
    <div
      onClick={onClick}
      className={`relative inline-flex shrink-0 items-center justify-center select-none font-semibold ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {isCustomImage ? (
        <img
          src={avatar}
          alt={name}
          className={`${sizeClasses[size]} rounded-full object-cover border border-slate-200 shadow-2xs`}
        />
      ) : (
        <div
          className={`${sizeClasses[size]} rounded-full flex items-center justify-center font-bold tracking-tight border shadow-2xs ${palette.bg}`}
          title={name}
        >
          <span>{initials}</span>
        </div>
      )}

      {/* Online indicator */}
      {showOnlineStatus && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 rounded-full border-2 border-white ${
            statusSizes[size]
          } ${isOnline ? 'bg-emerald-500' : 'bg-slate-400'}`}
        />
      )}

      {/* Role Badge if requested */}
      {roleBadge === 'admin' && (
        <span className="absolute -top-1 -right-1 bg-slate-900 text-amber-400 text-[8px] font-black px-1 rounded-sm border border-slate-700">
          ADMIN
        </span>
      )}
    </div>
  );
};
