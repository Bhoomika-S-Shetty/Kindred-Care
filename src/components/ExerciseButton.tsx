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
      aria-label="Small Daily Exercise Suggestion"
      className="fixed bottom-20 md:bottom-6 left-4 md:left-6 z-40 min-h-[56px] px-4 md:px-5 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-extrabold text-base md:text-lg flex items-center gap-2.5 shadow-xl border-2 border-white dark:border-slate-950 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
    >
      <Dumbbell className="w-6 h-6 shrink-0" aria-hidden="true" />
      <span>
        Exercise{completedCount > 0 ? ` (${completedCount})` : ''}
      </span>
    </button>
  );
};
