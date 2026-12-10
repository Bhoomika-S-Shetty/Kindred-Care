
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
      className="min-h-[52px] px-4 py-3 rounded-2xl bg-red-700 hover:bg-red-800 text-white dark:bg-red-600 dark:hover:bg-red-500 font-bold text-sm md:text-base flex items-center justify-center gap-2 shadow-lg border border-white/30 transition-transform active:scale-95 whitespace-nowrap"
    >
      <LifeBuoy className="w-5 h-5 shrink-0" aria-hidden="true" />
      <span>Instant Help</span>
    </button>
  );
};

