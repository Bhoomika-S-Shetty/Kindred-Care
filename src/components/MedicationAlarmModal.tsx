import React, { useEffect } from 'react';
import { BellRing, CheckCircle2, Clock, Pill } from 'lucide-react';
import { ActiveMedicationAlarm } from '../types/care';
import { formatTime12h } from '../utils/speech';

interface MedicationAlarmModalProps {
  alarm: ActiveMedicationAlarm | null;
  onMarkTaken: (alarm: ActiveMedicationAlarm) => void;
  onRemindLater: (alarm: ActiveMedicationAlarm, minutes?: number) => void;
}

export const MedicationAlarmModal: React.FC<MedicationAlarmModalProps> = ({
  alarm,
  onMarkTaken,
  onRemindLater,
}) => {
  useEffect(() => {
    if (!alarm) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onRemindLater(alarm, 10);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [alarm, onRemindLater]);

  if (!alarm) return null;

  const { medication, scheduledTime } = alarm;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4 overflow-y-auto"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="med-alarm-title"
      aria-describedby="med-alarm-desc"
    >
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border-4 border-amber-500 rounded-2xl p-6 md:p-8 text-slate-950 dark:text-white my-auto shadow-2xl space-y-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
            <BellRing className="w-8 h-8" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-extrabold uppercase tracking-wide text-amber-800 dark:text-amber-300">
              Scheduled Medication Alarm <span aria-hidden="true">·</span>{' '}
              <span className="font-mono-nums">{formatTime12h(scheduledTime)}</span>
            </p>
            <h2 id="med-alarm-title" className="text-2xl md:text-3xl font-extrabold mt-1">
              It's time for your scheduled medication.
            </h2>
          </div>
        </div>

        <div
          id="med-alarm-desc"
          className="p-5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border-2 border-amber-300 dark:border-amber-600 space-y-2"
        >
          <div className="flex items-center gap-2.5 text-2xl font-extrabold">
            <Pill className="w-6 h-6 text-sky-700 dark:text-amber-300 shrink-0" aria-hidden="true" />
            <span>{medication.name}</span>
          </div>
          <p className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Dosage: {medication.dosage}
          </p>
          {medication.instructions && (
            <p className="text-base font-medium text-slate-700 dark:text-slate-200">
              Instructions: {medication.instructions}
            </p>
          )}
          {medication.notes && (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Note: {medication.notes}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onMarkTaken(alarm)}
            className="min-h-[60px] px-6 py-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 text-white font-extrabold text-lg flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            <span>Taken</span>
          </button>

          <button
            type="button"
            onClick={() => onRemindLater(alarm, 10)}
            className="min-h-[60px] px-6 py-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border-2 border-slate-300 dark:border-slate-600 font-extrabold text-lg flex items-center justify-center gap-2.5 cursor-pointer"
          >
            <Clock className="w-6 h-6" aria-hidden="true" />
            <span>Remind Me Later</span>
          </button>
        </div>
      </div>
    </div>
  );
};
