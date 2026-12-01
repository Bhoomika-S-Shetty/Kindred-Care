import React from 'react';
import {
  Dumbbell,
  Home,
  Hospital,
  LogOut,
  Mic,
  Pill,
  UserCircle2,
} from 'lucide-react';
import { AppView } from '../types/care';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenVoice: () => void;
  isListening: boolean;
  onSignOut?: () => void;
}

const NAV_ITEMS: {
  id: AppView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'medications', label: 'Medications', icon: Pill },
  { id: 'wellness', label: 'Wellness', icon: Dumbbell },
  { id: 'hospitals', label: 'Hospitals', icon: Hospital },
  { id: 'profile', label: 'Profile', icon: UserCircle2 },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onNavigate,
  onOpenVoice,
  isListening,
  onSignOut,
}) => {
  return (
    <>
      <header className="md:sticky md:top-0 z-30 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-[1360px] mx-auto px-4 md:px-8 h-16 md:h-20 flex items-center justify-between gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
          >
            Kindred Care
          </button>

          {/* Zone 2: 5 Clean Single-Line Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-6 lg:gap-8"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-2 text-base font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-sky-700 text-sky-800 dark:border-amber-400 dark:text-amber-300'
                      : 'border-transparent text-slate-700 hover:text-slate-950 hover:border-slate-300 dark:text-slate-200 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Voice Action & Sign Out */}
          <div className="shrink-0 flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenVoice}
              className={`min-h-[44px] px-4 md:px-5 py-2.5 rounded-xl font-bold text-sm md:text-base flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isListening
                  ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                  : 'bg-sky-700 text-white hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300'
              }`}
            >
              <Mic className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{isListening ? 'Listening...' : 'Voice Control'}</span>
            </button>
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Sign Out"
                title="Sign Out"
                className="min-h-[44px] px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 font-bold text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white dark:bg-slate-950 border-t border-slate-300 dark:border-slate-700 grid grid-cols-5 h-16"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-1 min-h-[44px] cursor-pointer transition-colors ${
                isActive
                  ? 'text-sky-800 dark:text-amber-300 font-bold bg-sky-50 dark:bg-slate-900'
                  : 'text-slate-700 dark:text-slate-300 font-medium'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="text-[11px] leading-none whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
