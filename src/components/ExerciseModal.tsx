import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Dumbbell,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Volume2,
  X,
} from 'lucide-react';
import {
  DOCTOR_CONSULT_WARNING,
  getPersonalizedExercisePlan,
  STOP_WARNING_TEXT,
} from '../data/exercises';
import { UserProfile } from '../types/care';
import { speakText } from '../utils/speech';
interface ExerciseModalProps {
  isOpen: boolean;
  onClose: () => void;
  userProfile: UserProfile | null;
  completedIds: string[];
  onToggleComplete: (id: string) => void;
}

export const ExerciseModal: React.FC<ExerciseModalProps> = ({
  isOpen,
  onClose,
  userProfile,
  completedIds,
  onToggleComplete,
}) => {
  const plan = useMemo(
    () => getPersonalizedExercisePlan(userProfile),
    [userProfile]
  );
  const availableItems = plan.items.filter(
  (item) => item.suitability !== 'not-recommended'
);
 const [index, setIndex] = useState(0);

const safeIndex =
  availableItems.length > 0
    ? index % availableItems.length
    : 0;

const activeItem = availableItems[safeIndex];
const current = activeItem?.exercise;

  const [secondsLeft, setSecondsLeft] = useState(current.durationSeconds);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    setSecondsLeft(current.durationSeconds);
    setIsRunning(false);
  }, [current]);

  useEffect(() => {
    if (!isOpen) {
      setIsRunning(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isRunning || !isOpen) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          speakText(`Great job! You finished ${current.title}.`, true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning, isOpen, current.title]);

  if (!isOpen) return null;

if (!current || !activeItem) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 text-center shadow-xl dark:bg-slate-900">
        <ShieldAlert className="mx-auto mb-3 h-12 w-12 text-amber-600" />
        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
          Exercise guidance needed
        </h2>
        <p className="mt-3 text-base text-slate-700 dark:text-slate-300">
          Based on the information in your profile, none of the available exercises can currently be suggested. Please consult your healthcare professional for suitable movement options.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-5 rounded-xl bg-sky-700 px-6 py-3 font-bold text-white hover:bg-sky-800"
        >
          Close
        </button>
      </div>
    </div>
  );
}

  const isCompleted = completedIds.includes(current.id);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const handleSuggestAnother = () => {
  if (availableItems.length <= 1) return;

  const nextIdx = (safeIndex + 1) % availableItems.length;
  setIndex(nextIdx);

  const nextEx = availableItems[nextIdx].exercise;

  speakText(
    `Next suggestion: ${nextEx.title}. ${nextEx.durationLabel}. ${nextEx.repetitions}.`,
    true
  );
};
  const handleReadSteps = () => {
    const script = `${current.title}. ${current.posture}, ${current.durationLabel}. ${current.repetitions}. ${current.benefit} Steps: ${current.steps.join(' ')} Easier option: ${current.easierAlternative}. ${STOP_WARNING_TEXT}`;
    speakText(script, true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-modal-title"
    >
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border-2 border-emerald-700 dark:border-emerald-400 rounded-2xl p-6 md:p-8 text-slate-950 dark:text-white my-auto space-y-5">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-700">
          <div>
            <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
              <Dumbbell className="w-4 h-4" aria-hidden="true" />
              <span>
                {current.posture} <span aria-hidden="true">·</span> {current.durationLabel}{' '}
                <span aria-hidden="true">·</span> {current.repetitions}
              </span>
            </p>
            <h2
              id="exercise-modal-title"
              className="text-2xl md:text-3xl font-extrabold tracking-tight mt-1"
            >
              {current.title}
            </h2>
            <p className="text-sm font-bold text-sky-800 dark:text-amber-300 mt-1">
              {activeItem.suitabilityReason}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Exercise Suggestion"
            className="min-h-[48px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 font-bold text-base flex items-center gap-2 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        {/* Animated Exercise Demonstration */}


{/* Exercise Demonstration */}
<div className="w-full h-[400px] flex items-center justify-center overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-2">
  <img
    src={current.imageUrl}
    alt={current.imageAlt}
    className="w-full h-full object-contain object-center rounded-xl"
  />
</div>


        {/* Benefit & Timer Row */}
        <div className="p-5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-base font-bold text-emerald-950 dark:text-emerald-100">
              {current.benefit}
            </p>
            <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200 mt-1">
              Easier option: {current.easierAlternative}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="text-2xl font-mono-nums font-extrabold text-emerald-950 dark:text-white px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-emerald-400">
              {formatTimer(secondsLeft)}
            </span>
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="min-h-[48px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950 text-white font-extrabold text-base flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              {isRunning ? (
                <>
                  <Pause className="w-5 h-5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" aria-hidden="true" />
                  <span>Start</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                setSecondsLeft(current.durationSeconds);
              }}
              aria-label="Reset Timer"
              className="min-h-[48px] min-w-[48px] rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Step-by-Step Instructions */}
        <div>
          <div className="flex items-center justify-between gap-3 mb-3">
            <h3 className="text-lg font-extrabold">Step-by-Step Instructions</h3>
            <button
              type="button"
              onClick={handleReadSteps}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 font-bold text-sm flex items-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>Read Steps Aloud</span>
            </button>
          </div>

          <ol className="space-y-2.5">
            {current.steps.map((step, i) => (
              <li
                key={i}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-start gap-3"
              >
                <span className="w-8 h-8 rounded-lg bg-sky-700 dark:bg-amber-400 text-white dark:text-slate-950 font-mono-nums font-extrabold text-base flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <span className="text-base font-medium leading-snug pt-0.5">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-400 text-sm font-semibold text-amber-950 dark:text-amber-100 flex items-start gap-2.5">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-extrabold">{STOP_WARNING_TEXT}</p>
            <p className="mt-0.5">{DOCTOR_CONSULT_WARNING}</p>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleSuggestAnother}
            className="min-h-[52px] px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 font-bold text-base flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-5 h-5" aria-hidden="true" />
            <span>Next Safe Exercise</span>
          </button>

          <button
  type="button"
  onClick={() => onToggleComplete(current.id)}
  disabled={activeItem.suitability === 'not-recommended'}
  className={`min-h-[52px] px-6 py-3 rounded-xl font-extrabold text-base flex items-center gap-2 ${
    activeItem.suitability === 'not-recommended'
      ? 'bg-slate-200 text-slate-500 border-2 border-slate-300 cursor-not-allowed dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
      : isCompleted
      ? 'bg-emerald-100 text-emerald-950 border-2 border-emerald-700 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-400 cursor-pointer'
      : 'bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950 text-white cursor-pointer'
  }`}
>
  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
  <span>
    {activeItem.suitability === 'not-recommended'
      ? 'Not Available'
      : isCompleted
      ? 'Completed Today (Undo)'
      : 'Mark Exercise Done'}
  </span>
</button>
        </div>
      </div>
    </div>
  );
};
