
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
      title="Instant Help"
      className="w-14 h-14 min-h-0 p-0 rounded-full bg-red-700 hover:bg-red-800 dark:bg-red-600 dark:hover:bg-red-500 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95"
    >
      <LifeBuoy className="w-6 h-6" aria-hidden="true" />
    </button>
  );
};

