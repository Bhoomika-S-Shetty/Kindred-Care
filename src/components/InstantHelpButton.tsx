import React from 'react';
import { LifeBuoy } from 'lucide-react';

interface InstantHelpButtonProps {
  onClick: () => void;
}

export const InstantHelpButton: React.FC<InstantHelpButtonProps> = ({ onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Instant Help and Emergency Assistance"
      className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 min-h-[56px] px-5 py-3 rounded-2xl bg-red-700 hover:bg-red-800 text-white dark:bg-red-600 dark:hover:bg-red-500 font-extrabold text-base md:text-lg flex items-center gap-2.5 shadow-xl border-2 border-white dark:border-slate-950 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
    >
      <LifeBuoy className="w-6 h-6 shrink-0" aria-hidden="true" />
      <span>Instant Help</span>
    </button>
  );
};
