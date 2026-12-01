import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Apple,
  CheckCircle2,
  Dumbbell,
  Loader2,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Volume2,
} from 'lucide-react';
import {
  DOCTOR_CONSULT_WARNING,
  getPersonalizedExercisePlan,
  getPersonalizedFoodAssistance,
  STOP_WARNING_TEXT,
} from '../data/exercises';
import { fetchPersonalizedGuidance } from '../services/backendApi';
import { PersonalizedAiGuidance, UserProfile } from '../types/care';
import { speakText } from '../utils/speech';

interface WellnessAndFoodSectionProps {
  userProfile: UserProfile | null;
  completedExercises: string[];
  aiGuidance: PersonalizedAiGuidance | null;
  onToggleExerciseComplete: (exerciseId: string) => void;
  onSaveAiGuidance: (guidance: PersonalizedAiGuidance) => Promise<void> | void;
  onNavigateProfile: () => void;
}

export const WellnessAndFoodSection: React.FC<WellnessAndFoodSectionProps> = ({
  userProfile,
  completedExercises,
  aiGuidance,
  onToggleExerciseComplete,
  onSaveAiGuidance,
  onNavigateProfile,
}) => {
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const exercisePlan = useMemo(
    () => getPersonalizedExercisePlan(userProfile),
    [userProfile]
  );

  const foodAssistance = useMemo(
    () => getPersonalizedFoodAssistance(userProfile),
    [userProfile]
  );

  const handleGenerateAiGuidance = async () => {
    if (!userProfile || !userProfile.isCompleted) {
      onNavigateProfile();
      return;
    }
    setAiError(null);
    setAiLoading(true);
    try {
      const result = await fetchPersonalizedGuidance({
        userProfile,
        exercises: exercisePlan.items.map((item) => ({
          id: item.exercise.id,
          title: item.exercise.title,
          posture: item.exercise.posture,
          benefit: item.exercise.benefit,
        })),
      });
      await onSaveAiGuidance(result);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'Unable to generate personalized guidance right now.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-700">
        <div>
          <p className="text-base font-bold text-emerald-800 dark:text-emerald-300">
            Personalized Safe Movement & Nutrition <span aria-hidden="true">·</span>{' '}
            <span className="font-mono-nums">{completedExercises.length}</span> completed today
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mt-1">
            Exercise, Wellness & Food Assistance
          </h1>
          <p className="text-base text-slate-700 dark:text-slate-300 mt-1">
            {exercisePlan.profileNote}
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateAiGuidance}
          disabled={aiLoading}
          className="min-h-[52px] px-6 py-3 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-extrabold text-base flex items-center gap-2.5 whitespace-nowrap cursor-pointer disabled:opacity-60 self-start lg:self-auto"
        >
          {aiLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              <span>Personalizing Guidance...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" aria-hidden="true" />
              <span>
                {userProfile?.isCompleted
                  ? 'Generate AI Wellness Plan'
                  : 'Complete Profile for AI Guidance'}
              </span>
            </>
          )}
        </button>
      </div>

      {/* Prompt if Profile Incomplete */}
      {!userProfile?.isCompleted && (
        <div className="p-6 rounded-2xl bg-sky-50 dark:bg-sky-950/60 border-2 border-sky-700 dark:border-sky-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-slate-950 dark:text-white">
              Complete your profile for tailored exercises & food safety checks
            </h2>
            <p className="text-base text-slate-800 dark:text-slate-200">
              Tell us your allergies, mobility limits, and medical conditions so exercises and meals adapt safely for you.
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateProfile}
            className="min-h-[52px] px-6 py-3 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-extrabold text-base flex items-center gap-2 whitespace-nowrap cursor-pointer shrink-0"
          >
            <UserCheck className="w-5 h-5" aria-hidden="true" />
            <span>Complete My Profile</span>
          </button>
        </div>
      )}

      {/* Critical Stop & Medical Safety Warnings */}
      <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border-2 border-amber-500 space-y-2">
        <p className="text-base font-extrabold text-amber-950 dark:text-amber-200 flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>Safety First: {STOP_WARNING_TEXT}</span>
        </p>
        <p className="text-sm font-semibold text-amber-900 dark:text-amber-100">
          {DOCTOR_CONSULT_WARNING}
        </p>
      </div>

      {aiError && (
        <div
          role="alert"
          className="p-5 rounded-2xl bg-red-50 dark:bg-red-950 border-2 border-red-700 dark:border-red-400 text-red-950 dark:text-red-100 font-bold text-base"
        >
          {aiError}
        </div>
      )}

      {/* AI Personalized Guidance Result (Saved Per User) */}
      {aiGuidance && (
        <section
          aria-label="Personalized AI Wellness Plan"
          className="p-6 md:p-8 rounded-2xl bg-white dark:bg-slate-900 border-2 border-sky-700 dark:border-amber-400 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-sky-800 dark:text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Personalized Wellness Summary</span>
              </p>
              <h2 className="text-2xl font-extrabold mt-0.5">
                Tailored Guidance for Your Health Profile
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                speakText(
                  `${aiGuidance.wellnessSummary} ${aiGuidance.foodGuidanceSummary} ${aiGuidance.disclaimer}`,
                  true
                )
              }
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 font-bold text-sm flex items-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>Read Guidance Aloud</span>
            </button>
          </div>

          <p className="text-lg leading-relaxed text-slate-800 dark:text-slate-100">
            {aiGuidance.wellnessSummary}
          </p>

          {aiGuidance.allergyWarnings.length > 0 && (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-400 space-y-1.5">
              <p className="font-extrabold text-red-900 dark:text-red-200">
                Allergy & Dietary Reminders
              </p>
              <ul className="list-disc pl-5 space-y-1 text-base text-red-950 dark:text-red-100">
                {aiGuidance.allergyWarnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {aiGuidance.doctorQuestions.length > 0 && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1.5">
              <p className="font-extrabold text-slate-950 dark:text-white">
                Helpful Questions for Your Next Doctor Visit
              </p>
              <ul className="list-disc pl-5 space-y-1 text-base text-slate-800 dark:text-slate-200">
                {aiGuidance.doctorQuestions.map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
            {aiGuidance.disclaimer}
          </p>
        </section>
      )}

      {/* Visual Step-by-Step Exercises */}
      <section aria-label="Personalized Exercise Illustrations and Steps" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Dumbbell className="w-7 h-7 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span>Guided Gentle Exercises ({exercisePlan.items.length})</span>
          </h2>
          {exercisePlan.hasMobilityCaution && (
            <span className="text-sm font-bold text-amber-800 dark:text-amber-300">
              Seated options prioritized for your mobility comfort
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {exercisePlan.items.map(({ exercise, suitabilityReason, preferEasierAlternative }) => {
            const isCompleted = completedExercises.includes(exercise.id);
            const aiAdaptation = aiGuidance?.exerciseAdaptations.find(
              (a) => a.exerciseId === exercise.id
            );

            return (
              <article
                key={exercise.id}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  {/* Large High-Contrast Exercise Illustration */}
                  <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                    {!brokenImages[exercise.id] ? (
                      <img
                        src={exercise.imageUrl}
                        alt={exercise.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [exercise.id]: true }))
                        }
                        className="w-full aspect-video object-cover"
                      />
                    ) : (
                      <div className="w-full aspect-video flex flex-col items-center justify-center p-6 text-center bg-emerald-50 dark:bg-emerald-950/40">
                        <Dumbbell className="w-12 h-12 text-emerald-700 dark:text-emerald-300 mb-2" aria-hidden="true" />
                        <p className="text-lg font-extrabold">{exercise.title}</p>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                          {exercise.posture}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Title & Metadata */}
                  <div>
                    <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                      {exercise.posture} <span aria-hidden="true">·</span> {exercise.durationLabel}{' '}
                      <span aria-hidden="true">·</span> {exercise.repetitions}
                    </p>
                    <h3 className="text-2xl font-extrabold text-slate-950 dark:text-white mt-1">
                      {exercise.title}
                    </h3>
                    <p className="text-base font-semibold text-sky-800 dark:text-amber-300 mt-1">
                      {aiAdaptation?.suitabilityNote || suitabilityReason}
                    </p>
                    <p className="text-base text-slate-700 dark:text-slate-200 mt-1">
                      {exercise.benefit}
                    </p>
                  </div>

                  {/* Step-by-step Instructions beneath image */}
                  <ol className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                    {exercise.steps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-base">
                        <span className="w-7 h-7 rounded-lg bg-sky-700 dark:bg-amber-400 text-white dark:text-slate-950 font-mono-nums font-extrabold text-sm flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="leading-snug text-slate-900 dark:text-slate-100">
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>

                  {/* Easier Alternative */}
                  <div
                    className={`p-4 rounded-xl text-base ${
                      preferEasierAlternative
                        ? 'bg-amber-50 dark:bg-amber-950/40 border border-amber-400'
                        : 'bg-slate-50 dark:bg-slate-800'
                    }`}
                  >
                    <p className="font-extrabold text-slate-950 dark:text-white">
                      Easier Seated / Gentle Option:
                    </p>
                    <p className="text-slate-800 dark:text-slate-200 mt-0.5">
                      {aiAdaptation?.easierAlternative || exercise.easierAlternative}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `${exercise.title}. ${exercise.durationLabel}. ${exercise.repetitions}. Steps: ${exercise.steps.join(' ')} Easier option: ${exercise.easierAlternative}`,
                        true
                      )
                    }
                    className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 font-bold text-base flex items-center gap-2 cursor-pointer"
                  >
                    <Volume2 className="w-5 h-5" aria-hidden="true" />
                    <span>Read Steps</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleExerciseComplete(exercise.id)}
                    className={`flex-1 min-h-[48px] px-5 py-2.5 rounded-xl font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer ${
                      isCompleted
                        ? 'bg-emerald-100 text-emerald-950 border-2 border-emerald-700 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-400'
                        : 'bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950 text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    <span>{isCompleted ? 'Completed Today (Undo)' : 'Mark Done Today'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Personalized Food & Allergy Assistance */}
      <section aria-label="Food and Allergy Assistance" className="space-y-5 pt-4 border-t border-slate-200 dark:border-slate-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
              <Apple className="w-7 h-7 text-sky-700 dark:text-amber-300" aria-hidden="true" />
              <span>Food & Allergy Assistance</span>
            </h2>
            <p className="text-base text-slate-700 dark:text-slate-300 mt-1">
              Recorded Allergies:{' '}
              <strong className="text-red-700 dark:text-red-400">
                {foodAssistance.recordedAllergies || 'None entered'}
              </strong>{' '}
              <span aria-hidden="true">·</span> Dietary Restrictions:{' '}
              <strong>
                {foodAssistance.recordedDietaryRestrictions || 'None entered'}
              </strong>
            </p>
          </div>

          <button
            type="button"
            onClick={onNavigateProfile}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 font-bold text-base cursor-pointer self-start sm:self-auto"
          >
            {foodAssistance.hasAllergiesEntered ? 'Update Allergies' : 'Add My Allergies'}
          </button>
        </div>

        {/* Allergy Safety Notices */}
        <div className="p-5 rounded-2xl bg-red-50 dark:bg-red-950/50 border-2 border-red-400 space-y-2">
          <p className="font-extrabold text-red-950 dark:text-red-100 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Important Food & Allergy Notice</span>
          </p>
          <ul className="list-disc pl-5 space-y-1 text-base text-red-950 dark:text-red-100">
            {foodAssistance.safetyReminders.map((msg, idx) => (
              <li key={idx}>{msg}</li>
            ))}
          </ul>
        </div>

        {/* AI Food Summary if generated */}
        {aiGuidance?.foodGuidanceSummary && (
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 space-y-2">
            <h3 className="text-lg font-extrabold">AI Nutrition Overview</h3>
            <p className="text-base text-slate-800 dark:text-slate-200">
              {aiGuidance.foodGuidanceSummary}
            </p>
          </div>
        )}

        {/* Filtered Safe Food Suggestions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {(aiGuidance?.safeFoodIdeas && aiGuidance.safeFoodIdeas.length > 0
            ? aiGuidance.safeFoodIdeas.map((idea, idx) => ({
                id: `ai-food-${idx}`,
                title: idea.title,
                description: 'Suggested based on your recorded profile and dietary preferences.',
                whySuitable: idea.whySuitable,
              }))
            : foodAssistance.suggestions
          ).map((food) => (
            <div
              key={food.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 flex flex-col justify-between gap-3"
            >
              <div>
                <h3 className="text-xl font-extrabold text-slate-950 dark:text-white">
                  {food.title}
                </h3>
                <p className="text-base text-slate-700 dark:text-slate-300 mt-1.5">
                  {food.description}
                </p>
              </div>
              <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300 pt-3 border-t border-slate-200 dark:border-slate-700">
                Why suggested: {food.whySuitable}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
