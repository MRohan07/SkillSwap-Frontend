import React from 'react';
import {
  Code,
  Terminal,
  Database,
  Cpu,
  Layers,
  Sparkles,
  Layout,
  Network,
  Binary,
  BookOpen,
  Boxes,
  Compass,
} from 'lucide-react';

export interface PresetCover {
  id: string;
  name: string;
  category: string;
  bgGradient: string;
  accentColor: string;
  iconName: string;
  pattern: 'grid' | 'dots' | 'circuit' | 'code' | 'minimal';
}

export const PRESET_COVERS: PresetCover[] = [
  {
    id: 'preset_code_amber',
    name: 'Algorithmic Gold',
    category: 'DSA & Algorithms',
    bgGradient: 'from-amber-950 via-stone-900 to-amber-900',
    accentColor: '#f59e0b',
    iconName: 'Binary',
    pattern: 'grid',
  },
  {
    id: 'preset_java_slate',
    name: 'Enterprise Java',
    category: 'Java & Spring',
    bgGradient: 'from-slate-900 via-stone-900 to-slate-800',
    accentColor: '#38bdf8',
    iconName: 'Code',
    pattern: 'code',
  },
  {
    id: 'preset_python_forest',
    name: 'Pythonic Emerald',
    category: 'Python & Data',
    bgGradient: 'from-emerald-950 via-slate-950 to-teal-900',
    accentColor: '#10b981',
    iconName: 'Terminal',
    pattern: 'circuit',
  },
  {
    id: 'preset_sql_terracotta',
    name: 'Database Rust',
    category: 'SQL & Databases',
    bgGradient: 'from-orange-950 via-stone-900 to-amber-950',
    accentColor: '#ea580c',
    iconName: 'Database',
    pattern: 'grid',
  },
  {
    id: 'preset_system_indigo',
    name: 'Distributed Systems',
    category: 'System Design',
    bgGradient: 'from-slate-950 via-indigo-950 to-slate-900',
    accentColor: '#818cf8',
    iconName: 'Network',
    pattern: 'circuit',
  },
  {
    id: 'preset_design_cream',
    name: 'Studio Design',
    category: 'UI/UX & Figma',
    bgGradient: 'from-rose-950 via-stone-900 to-purple-950',
    accentColor: '#f472b6',
    iconName: 'Layout',
    pattern: 'dots',
  },
  {
    id: 'preset_cloud_tech',
    name: 'Cloud & Containers',
    category: 'DevOps & Cloud',
    bgGradient: 'from-cyan-950 via-slate-900 to-blue-950',
    accentColor: '#06b6d4',
    iconName: 'Boxes',
    pattern: 'minimal',
  },
];

interface CoverArtworkProps {
  thumbnail?: string;
  title: string;
  category?: string;
  difficulty?: string;
  className?: string;
  aspectRatio?: 'video' | 'square' | 'wide' | 'auto';
  showBadge?: boolean;
}

export const CoverArtwork: React.FC<CoverArtworkProps> = ({
  thumbnail,
  title,
  category = 'Computer Science',
  difficulty,
  className = '',
  aspectRatio = 'video',
  showBadge = true,
}) => {
  // Check if thumbnail is an uploaded image (data URL, blob, or valid non-stock image URL)
  const isImageFile =
    thumbnail &&
    (thumbnail.startsWith('data:image') ||
      thumbnail.startsWith('blob:') ||
      (thumbnail.startsWith('http') && !thumbnail.includes('images.unsplash.com')));

  // Match preset or auto-determine based on title/category
  let matchedPreset: PresetCover = PRESET_COVERS[0];
  if (thumbnail && thumbnail.startsWith('preset_')) {
    const found = PRESET_COVERS.find((p) => p.id === thumbnail);
    if (found) matchedPreset = found;
  } else {
    const combined = (title + ' ' + category).toLowerCase();
    if (combined.includes('java') || combined.includes('spring')) {
      matchedPreset = PRESET_COVERS[1];
    } else if (combined.includes('python') || combined.includes('machine learning') || combined.includes('fastapi')) {
      matchedPreset = PRESET_COVERS[2];
    } else if (combined.includes('sql') || combined.includes('database') || combined.includes('postgres')) {
      matchedPreset = PRESET_COVERS[3];
    } else if (combined.includes('system') || combined.includes('distributed') || combined.includes('architecture')) {
      matchedPreset = PRESET_COVERS[4];
    } else if (combined.includes('design') || combined.includes('figma') || combined.includes('ui/ux')) {
      matchedPreset = PRESET_COVERS[5];
    } else if (combined.includes('cloud') || combined.includes('docker') || combined.includes('devops')) {
      matchedPreset = PRESET_COVERS[6];
    } else {
      matchedPreset = PRESET_COVERS[0];
    }
  }

  const aspectClass = {
    video: 'aspect-video',
    square: 'aspect-square',
    wide: 'aspect-[21/9]',
    auto: 'h-full w-full',
  }[aspectRatio];

  if (isImageFile) {
    return (
      <div className={`relative ${aspectClass} w-full overflow-hidden bg-stone-900 ${className}`}>
        <img src={thumbnail} alt={title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
      </div>
    );
  }

  const getIcon = () => {
    switch (matchedPreset.iconName) {
      case 'Code':
        return <Code className="w-8 h-8 text-white/90" />;
      case 'Terminal':
        return <Terminal className="w-8 h-8 text-white/90" />;
      case 'Database':
        return <Database className="w-8 h-8 text-white/90" />;
      case 'Network':
        return <Network className="w-8 h-8 text-white/90" />;
      case 'Layout':
        return <Layout className="w-8 h-8 text-white/90" />;
      case 'Boxes':
        return <Boxes className="w-8 h-8 text-white/90" />;
      case 'Binary':
      default:
        return <Binary className="w-8 h-8 text-white/90" />;
    }
  };

  return (
    <div
      className={`relative ${aspectClass} w-full overflow-hidden bg-gradient-to-br ${matchedPreset.bgGradient} p-4 sm:p-5 flex flex-col justify-between select-none text-white border-b border-white/10 ${className}`}
    >
      {/* Background Graphic Patterns */}
      <div className="absolute inset-0 opacity-15 pointer-events-none">
        {matchedPreset.pattern === 'grid' && (
          <svg className="w-full h-full" width="100%" height="100%">
            <defs>
              <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeWidth="0.8" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        )}
        {matchedPreset.pattern === 'dots' && (
          <svg className="w-full h-full" width="100%" height="100%">
            <defs>
              <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" fill="currentColor" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dots)" />
          </svg>
        )}
        {matchedPreset.pattern === 'circuit' && (
          <svg className="w-full h-full" viewBox="0 0 400 200" fill="none" stroke="currentColor">
            <path d="M10 50 H 150 L 190 90 H 350" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="150" cy="50" r="4" fill="currentColor" />
            <circle cx="350" cy="90" r="4" fill="currentColor" />
            <path d="M50 150 H 220 L 260 110 H 390" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="220" cy="150" r="4" fill="currentColor" />
          </svg>
        )}
        {matchedPreset.pattern === 'code' && (
          <div className="font-mono text-[9px] p-2 leading-relaxed opacity-40">
            <div>&lt;SkillModule /&gt;</div>
            <div>class Architecture &#123; public sync(): void; &#125;</div>
            <div>const data = await resolveExchange(peer);</div>
          </div>
        )}
      </div>

      {/* Top Header info in cover */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center">
            {getIcon()}
          </div>
          <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-white/80 bg-white/10 px-2 py-0.5 rounded-md backdrop-blur-xs">
            {category}
          </span>
        </div>

        {showBadge && difficulty && (
          <span className="text-[9px] font-bold uppercase tracking-wider text-amber-300 bg-amber-400/20 border border-amber-400/30 px-2 py-0.5 rounded-md">
            {difficulty}
          </span>
        )}
      </div>

      {/* Center / Bottom Technical Typography */}
      <div className="relative z-10 mt-auto pt-4">
        <h4 className="font-bold text-sm sm:text-base leading-tight text-white line-clamp-2 drop-shadow-xs">
          {title}
        </h4>
        <div className="flex items-center gap-2 mt-1.5 text-[10px] text-white/60 font-mono">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>Interactive Student Curriculum</span>
        </div>
      </div>
    </div>
  );
};
