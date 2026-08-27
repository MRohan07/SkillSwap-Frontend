import React from 'react';
import { Sparkles, BookOpen, Users, Video, UserCheck } from 'lucide-react';

interface MobileNavProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ currentTab, setCurrentTab }) => {
  const tabs = [
    { id: 'dashboard', label: 'Home', icon: Sparkles },
    { id: 'learn', label: 'Learn', icon: BookOpen },
    { id: 'peers', label: 'Peers', icon: Users },
    { id: 'classes', label: 'Classes', icon: Video },
    { id: 'profile', label: 'Profile', icon: UserCheck },
  ];

  return (
    <nav className="xl:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-indigo-900/60 py-2 px-3 shadow-lg shadow-indigo-950/40">
      <div className="flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setCurrentTab(tab.id)}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all cursor-pointer ${
                active
                  ? 'text-white bg-indigo-600 shadow-md shadow-indigo-600/30 font-bold scale-105'
                  : 'text-indigo-200/70 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-indigo-300'}`} />
              <span className="text-[10px] mt-0.5">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
