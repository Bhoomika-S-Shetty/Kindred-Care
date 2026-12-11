
import React from 'react';
import { Dumbbell } from 'lucide-react';

interface ExerciseButtonProps {
  onClick: () => void;
  completedCount: number;
}

export const ExerciseButton: React.FC<ExerciseButtonProps> = ({
  onClick,
  completedCount,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Daily Exercise Suggestion. ${completedCount} completed`}
      title="Daily Exercise"
      className="relative w-14 h-14 min-h-0 p-0 rounded-full bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95"
    >
      <Dumbbell className="w-6 h-6" aria-hidden="true" />
      {completedCount > 0 && (
        <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-white text-emerald-800 text-xs font-bold flex items-center justify-center shadow">
          {completedCount}
        </span>
      )}
    </button>
  );
};
