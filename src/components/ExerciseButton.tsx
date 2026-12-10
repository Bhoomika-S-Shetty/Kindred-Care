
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
      className="min-h-[52px] px-4 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-bold text-sm md:text-base flex items-center justify-center gap-2 shadow-lg border border-white/30 transition-transform active:scale-95 whitespace-nowrap"
    >
      <Dumbbell className="w-5 h-5 shrink-0" aria-hidden="true" />
      <span>
        Exercise{completedCount > 0 ? ` (${completedCount})` : ''}
      </span>
    </button>
  );
};
