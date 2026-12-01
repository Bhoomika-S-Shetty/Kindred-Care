import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  BellRing,
  Calendar,
  CheckCircle2,
  Clock,
  History,
  Pencil,
  Pill,
  Plus,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {
  ActiveMedicationAlarm,
  Medication,
  MedicationFrequency,
  MedicationLog,
} from '../types/care';
import {
  getLocalDateKey,
  getScheduledDosesForDate,
} from '../utils/medicationSchedule';
import { formatTime12h, speakText } from '../utils/speech';

interface MedicationManagerProps {
  medications: Medication[];
  medicationLogs: MedicationLog[];
  remindersEnabled: boolean;
  notificationPermission: NotificationPermission | 'unsupported';
  onRequestNotificationPermission: () => void;
  onToggleGlobalReminders: (enabled: boolean) => void;
  onMarkDoseTaken: (
    med: Medication,
    scheduledDate: string,
    scheduledTime: string
  ) => void;
  onUndoDoseLog: (
    medicationId: string,
    scheduledDate: string,
    scheduledTime: string
  ) => void;
  onAddMedication: (med: Omit<Medication, 'id'>) => void;
  onUpdateMedication: (med: Medication) => void;
  onToggleMedicationReminder: (medId: string, nextEnabled: boolean) => void;
  onDeleteMedication: (id: string) => void;
  onTriggerTestAlarm: (alarm: ActiveMedicationAlarm) => void;
  initialEditMedicationId?: string | null;
  onClearInitialEditMedication?: () => void;
}

const FREQUENCIES: MedicationFrequency[] = [
  'Once Daily',
  'Twice Daily',
  'Multiple Times Daily',
  'Specific Days',
];

const WEEKDAY_OPTIONS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const INSTRUCTION_PRESETS = [
  'After food',
  'Before food',
  'With food',
  'With a full glass of water',
  'Before bedtime',
];

export const MedicationManager: React.FC<MedicationManagerProps> = ({
  medications,
  medicationLogs,
  remindersEnabled,
  notificationPermission,
  onRequestNotificationPermission,
  onToggleGlobalReminders,
  onMarkDoseTaken,
  onUndoDoseLog,
  onAddMedication,
  onUpdateMedication,
  onToggleMedicationReminder,
  onDeleteMedication,
  onTriggerTestAlarm,
  initialEditMedicationId,
  onClearInitialEditMedication,
}) => {
  const [activeTab, setActiveTab] = useState<'today' | 'all' | 'history'>('today');
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingMed, setEditingMed] = useState<Medication | null>(null);
  const [medNotice, setMedNotice] = useState<string | null>(null);

  const todayKey = getLocalDateKey();

  const todaysDoses = useMemo(
    () => getScheduledDosesForDate(medications, medicationLogs, todayKey),
    [medications, medicationLogs, todayKey]
  );

  const takenTodayCount = todaysDoses.filter((d) => d.isTaken).length;
  const dueTodayCount = todaysDoses.length - takenTodayCount;

  const sortedHistoryLogs = useMemo(
    () =>
      [...medicationLogs].sort((a, b) => {
        const dCmp = b.scheduledDate.localeCompare(a.scheduledDate);
        if (dCmp !== 0) return dCmp;
        return b.scheduledTime.localeCompare(a.scheduledTime);
      }),
    [medicationLogs]
  );

  // Form State
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [instructions, setInstructions] = useState('After food');
  const [startDate, setStartDate] = useState(todayKey);
  const [endDate, setEndDate] = useState('');
  const [frequency, setFrequency] = useState<MedicationFrequency>('Once Daily');
  const [times, setTimes] = useState<string[]>(['09:00']);
  const [specificDays, setSpecificDays] = useState<string[]>(['Mon', 'Wed', 'Fri']);
  const [notes, setNotes] = useState('');
  const [medRemindersEnabled, setMedRemindersEnabled] = useState(true);

  const openAddModal = () => {
    setEditingMed(null);
    setName('');
    setDosage('');
    setInstructions('After food');
    setStartDate(todayKey);
    setEndDate('');
    setFrequency('Once Daily');
    setTimes(['09:00']);
    setSpecificDays(['Mon', 'Wed', 'Fri']);
    setNotes('');
    setMedRemindersEnabled(true);
    setShowFormModal(true);
  };

  const openEditModal = useCallback(
    (med: Medication) => {
      setEditingMed(med);
      setName(med.name);
      setDosage(med.dosage);
      setInstructions(med.instructions || 'After food');
      setStartDate(med.startDate || todayKey);
      setEndDate(med.endDate || '');
      setFrequency(med.frequency);
      setTimes(med.times.length > 0 ? [...med.times] : ['09:00']);
      setSpecificDays(
        med.specificDays.length > 0 ? [...med.specificDays] : ['Mon', 'Wed', 'Fri']
      );
      setNotes(med.notes || '');
      setMedRemindersEnabled(med.remindersEnabled);
      setShowFormModal(true);
    },
    [todayKey]
  );

  useEffect(() => {
    if (!initialEditMedicationId) return;
    const match = medications.find((m) => m.id === initialEditMedicationId);
    if (match) {
      openEditModal(match);
    }
    onClearInitialEditMedication?.();
  }, [
    initialEditMedicationId,
    medications,
    onClearInitialEditMedication,
    openEditModal,
  ]);

  useEffect(() => {
    if (!medNotice) return;
    const timer = window.setTimeout(() => setMedNotice(null), 6000);
    return () => window.clearTimeout(timer);
  }, [medNotice]);

  const handleFrequencyChange = (nextFreq: MedicationFrequency) => {
    setFrequency(nextFreq);
    if (nextFreq === 'Once Daily') {
      setTimes((prev) => [prev[0] || '09:00']);
    } else if (nextFreq === 'Twice Daily') {
      setTimes((prev) => (prev.length >= 2 ? prev.slice(0, 2) : ['08:00', '20:00']));
    } else if (nextFreq === 'Multiple Times Daily') {
      setTimes((prev) =>
        prev.length >= 3 ? prev : ['08:00', '13:00', '20:00']
      );
    }
  };

  const handleToggleDay = (day: string) => {
    setSpecificDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleTimeChange = (idx: number, val: string) => {
    setTimes((prev) => prev.map((t, i) => (i === idx ? val : t)));
  };

  const handleAddTimeSlot = () => {
    if (times.length >= 8) return;
    setTimes((prev) => [...prev, '12:00']);
  };

  const handleRemoveTimeSlot = (idx: number) => {
    if (times.length <= 1) return;
    setTimes((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !dosage.trim()) return;
    const cleanedTimes = Array.from(new Set(times.filter(Boolean))).sort();
    const finalTimes = cleanedTimes.length > 0 ? cleanedTimes : ['09:00'];

    const payload: Omit<Medication, 'id'> = {
      name: name.trim(),
      dosage: dosage.trim(),
      instructions: instructions.trim() || 'Take as directed by your doctor.',
      startDate: startDate || todayKey,
      endDate: endDate || '',
      times: finalTimes,
      frequency,
      specificDays: frequency === 'Specific Days' ? specificDays : [],
      notes: notes.trim(),
      remindersEnabled: medRemindersEnabled,
    };

    if (editingMed) {
      onUpdateMedication({ id: editingMed.id, ...payload });
      setMedNotice(`${payload.name} updated successfully.`);
    } else {
      onAddMedication(payload);
      setMedNotice(`${payload.name} added successfully.`);
    }
    setShowFormModal(false);
  };

  const handleReadSchedule = () => {
    const due = todaysDoses.filter((d) => !d.isTaken);
    if (todaysDoses.length === 0) {
      speakText('You have no medications scheduled for today.', true);
      return;
    }
    if (due.length === 0) {
      speakText('You have taken all of your scheduled medications for today.', true);
      return;
    }
    const listText = due
      .map(
        (d, idx) =>
          `Number ${idx + 1}: ${d.med.name}, ${d.med.dosage}, at ${formatTime12h(
            d.scheduledTime
          )}. ${d.med.instructions}`
      )
      .join(' ');
    speakText(
      `You have ${due.length} remaining doses today. ${listText}`,
      true
    );
  };

  const handleTestAlarm = () => {
    const target = todaysDoses.find((d) => !d.isTaken) || todaysDoses[0];
    if (target) {
      onTriggerTestAlarm({
        medication: target.med,
        scheduledDate: target.scheduledDate,
        scheduledTime: target.scheduledTime,
      });
    } else if (medications[0]) {
      onTriggerTestAlarm({
        medication: medications[0],
        scheduledDate: todayKey,
        scheduledTime: medications[0].times[0] || '09:00',
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-700">
        <div>
          <p className="text-base font-bold text-sky-800 dark:text-amber-300">
            Medication Schedule & Alarms <span aria-hidden="true">·</span>{' '}
            <span className="font-mono-nums">
              {dueTodayCount} due today, {takenTodayCount} taken
            </span>
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mt-1">
            My Medications
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onToggleGlobalReminders(!remindersEnabled)}
            className={`min-h-[48px] px-4 py-2.5 rounded-xl border font-bold text-base flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              remindersEnabled
                ? 'bg-emerald-50 border-emerald-600 text-emerald-950 dark:bg-emerald-950/60 dark:border-emerald-400 dark:text-emerald-200'
                : 'bg-slate-100 border-slate-300 text-slate-700 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-300'
            }`}
          >
            {remindersEnabled ? (
              <>
                <Bell className="w-5 h-5" aria-hidden="true" />
                <span>Reminders: On</span>
              </>
            ) : (
              <>
                <BellOff className="w-5 h-5" aria-hidden="true" />
                <span>Reminders: Off</span>
              </>
            )}
          </button>

          {medications.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleReadSchedule}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 font-bold text-base flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Volume2 className="w-5 h-5" aria-hidden="true" />
                <span>Read Schedule</span>
              </button>

              <button
                type="button"
                onClick={handleTestAlarm}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 dark:bg-amber-950 dark:hover:bg-amber-900 text-amber-950 dark:text-amber-200 border border-amber-400 font-bold text-base flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <BellRing className="w-5 h-5" aria-hidden="true" />
                <span>Test Alarm</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={openAddModal}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300 text-white font-bold text-base flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            <span>Add Medication</span>
          </button>
        </div>
      </div>

      {/* Browser Notification Permission Controls */}
      {notificationPermission !== 'unsupported' &&
        notificationPermission !== 'granted' && (
          <div className="p-5 rounded-2xl bg-sky-50 dark:bg-sky-950/50 border-2 border-sky-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-lg font-extrabold text-slate-950 dark:text-white">
                {notificationPermission === 'denied'
                  ? 'Browser notifications are blocked — in-app alarms remain active'
                  : 'Enable browser notifications for scheduled medication alerts'}
              </p>
              <p className="text-base text-slate-700 dark:text-slate-300 mt-0.5">
                {notificationPermission === 'denied'
                  ? 'You can allow notifications in your browser site settings anytime. Kindred Care will still show and chime alarms while the app is open.'
                  : 'Allow desktop/mobile notifications so you get notified on time when a dose is due.'}
              </p>
            </div>
            {notificationPermission === 'default' && (
              <button
                type="button"
                onClick={onRequestNotificationPermission}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-base whitespace-nowrap cursor-pointer shrink-0"
              >
                Allow Notifications
              </button>
            )}
          </div>
        )}

      {medNotice && (
        <div
          role="status"
          aria-live="polite"
          className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950 border-2 border-emerald-700 dark:border-emerald-400 text-emerald-950 dark:text-emerald-100 font-bold text-lg flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>{medNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setMedNotice(null)}
            className="text-sm underline font-bold cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Empty State for New Users */}
      {medications.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 text-center max-w-2xl mx-auto space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-amber-300 flex items-center justify-center mx-auto">
            <Pill className="w-9 h-9" aria-hidden="true" />
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold">
            No medications added yet
          </h2>
          <p className="text-lg text-slate-700 dark:text-slate-300">
            Add your prescriptions or daily vitamins along with reminder times. Kindred Care will alert you on schedule and keep a daily log.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="min-h-[56px] px-8 py-3.5 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-extrabold text-lg inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-6 h-6" aria-hidden="true" />
            <span>Add My Medication</span>
          </button>
        </div>
      ) : (
        <>
          {/* Tabs: Today's Schedule | Saved Medications | History Log */}
          <div
            className="inline-flex flex-wrap items-center p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
            role="tablist"
            aria-label="Medication views"
          >
            {(
              [
                { id: 'today', label: `Today's Schedule (${todaysDoses.length})` },
                { id: 'all', label: `Saved Medications (${medications.length})` },
                { id: 'history', label: `Medication Log (${sortedHistoryLogs.length})` },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-lg font-bold text-base whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'bg-white dark:bg-slate-950 text-slate-950 dark:text-amber-300 shadow-sm'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-950'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab 1: Today's Schedule */}
          {activeTab === 'today' && (
            <>
              {todaysDoses.length === 0 ? (
                <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-center space-y-4">
                  <h2 className="text-2xl font-extrabold">
                    No doses scheduled for today ({todayKey})
                  </h2>
                  <p className="text-base text-slate-700 dark:text-slate-300">
                    Review or edit your saved medicines to adjust start dates, times, or specific days.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('all')}
                    className="min-h-[48px] px-5 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-bold text-base inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                    <span>View & Edit Saved Medications</span>
                  </button>
                </div>
              ) : (
                <ol
                  aria-label="Today's medication schedule"
                  className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 divide-y divide-slate-200 dark:divide-slate-700 overflow-hidden"
                >
                  {todaysDoses.map((dose, idx) => (
                    <li
                      key={`${dose.med.id}-${dose.scheduledTime}`}
                      className={`p-5 md:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                        dose.isTaken
                          ? 'bg-emerald-50/60 dark:bg-emerald-950/25'
                          : 'bg-white dark:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <span
                          aria-hidden="true"
                          className={`w-10 h-10 rounded-xl font-mono-nums font-extrabold text-lg flex items-center justify-center shrink-0 mt-0.5 ${
                            dose.isTaken
                              ? 'bg-emerald-700 text-white dark:bg-emerald-500 dark:text-slate-950'
                              : 'bg-sky-700 text-white dark:bg-amber-400 dark:text-slate-950'
                          }`}
                        >
                          {idx + 1}
                        </span>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5 text-base font-bold">
                            <span className="font-mono-nums text-sky-800 dark:text-amber-300 flex items-center gap-1.5">
                              <Clock className="w-4 h-4" aria-hidden="true" />
                              {formatTime12h(dose.scheduledTime)}
                            </span>
                            <span aria-hidden="true" className="text-slate-400">
                              ·
                            </span>
                            <span className="text-slate-700 dark:text-slate-300">
                              {dose.med.frequency}
                            </span>
                            <span aria-hidden="true" className="text-slate-400">
                              ·
                            </span>
                            <span
                              className={
                                dose.isTaken
                                  ? 'text-emerald-800 dark:text-emerald-300'
                                  : dose.isSnoozed
                                    ? 'text-amber-800 dark:text-amber-300'
                                    : 'text-slate-800 dark:text-slate-200'
                              }
                            >
                              {dose.isTaken
                                ? `Taken${dose.log?.actionAt ? ` at ${dose.log.actionAt}` : ''}`
                                : dose.isSnoozed
                                  ? 'Snoozed — Reminder Pending'
                                  : 'Scheduled'}
                            </span>
                          </div>

                          <h2 className="text-2xl font-extrabold text-slate-950 dark:text-white">
                            {dose.med.name}{' '}
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              ({dose.med.dosage})
                            </span>
                          </h2>

                          <p className="text-base text-slate-700 dark:text-slate-200">
                            {dose.med.instructions}
                          </p>
                          {dose.med.notes && (
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              Note: {dose.med.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 shrink-0 pl-14 lg:pl-0">
                        <button
                          type="button"
                          onClick={() => openEditModal(dose.med)}
                          aria-label={`Edit ${dose.med.name}`}
                          className="min-h-[48px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 font-bold text-base flex items-center gap-2 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" aria-hidden="true" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            speakText(
                              `${dose.med.name}, ${dose.med.dosage}, scheduled at ${formatTime12h(
                                dose.scheduledTime
                              )}. ${dose.med.instructions}`,
                              true
                            )
                          }
                          className="min-h-[48px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-bold text-base flex items-center gap-2 cursor-pointer"
                        >
                          <Volume2 className="w-5 h-5" aria-hidden="true" />
                          <span>Read</span>
                        </button>

                        {dose.isTaken ? (
                          <button
                            type="button"
                            onClick={() =>
                              onUndoDoseLog(
                                dose.med.id,
                                dose.scheduledDate,
                                dose.scheduledTime
                              )
                            }
                            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-white hover:bg-slate-100 dark:bg-slate-800 border-2 border-emerald-700 dark:border-emerald-400 text-emerald-900 dark:text-emerald-200 font-extrabold text-base flex items-center gap-2 cursor-pointer"
                          >
                            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                            <span>Taken (Undo)</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              onMarkDoseTaken(
                                dose.med,
                                dose.scheduledDate,
                                dose.scheduledTime
                              )
                            }
                            className="min-h-[48px] px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950 text-white font-extrabold text-base flex items-center gap-2 cursor-pointer"
                          >
                            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                            <span>Mark as Taken</span>
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </>
          )}

          {/* Tab 2: All Saved Medications (Edit / Delete / Enable Alarm) */}
          {activeTab === 'all' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {medications.map((med) => (
                <div
                  key={med.id}
                  className="p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-sky-800 dark:text-amber-300">
                          {med.frequency}
                          {med.frequency === 'Specific Days' &&
                          med.specificDays.length > 0
                            ? ` (${med.specificDays.join(', ')})`
                            : ''}
                        </p>
                        <h2 className="text-2xl font-extrabold mt-0.5">
                          {med.name}
                        </h2>
                        <p className="text-lg font-bold text-slate-700 dark:text-slate-300">
                          {med.dosage}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => openEditModal(med)}
                        className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-bold text-sm flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        <Pencil className="w-4 h-4" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                    </div>

                    <p className="text-base font-mono-nums font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        Times: {med.times.map((t) => formatTime12h(t)).join(', ')}
                      </span>
                    </p>

                    <p className="text-base text-slate-700 dark:text-slate-200">
                      {med.instructions}
                    </p>

                    <p className="text-sm text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        Start: {med.startDate || todayKey}
                        {med.endDate ? ` · End: ${med.endDate}` : ' · Ongoing'}
                      </span>
                    </p>

                    {med.notes && (
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        Notes: {med.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() =>
                        onToggleMedicationReminder(med.id, !med.remindersEnabled)
                      }
                      className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 border cursor-pointer ${
                        med.remindersEnabled
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-950 dark:bg-emerald-950/60 dark:border-emerald-400 dark:text-emerald-200'
                          : 'bg-slate-100 border-slate-300 text-slate-700 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {med.remindersEnabled ? (
                        <>
                          <Bell className="w-4 h-4" aria-hidden="true" />
                          <span>Alarm On</span>
                        </>
                      ) : (
                        <>
                          <BellOff className="w-4 h-4" aria-hidden="true" />
                          <span>Alarm Paused</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteMedication(med.id)}
                      aria-label={`Delete ${med.name}`}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 font-bold text-sm flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tab 3: Medication History / Log */}
          {activeTab === 'history' && (
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 space-y-4">
              <h2 className="text-2xl font-extrabold flex items-center gap-2.5">
                <History className="w-6 h-6 text-sky-700 dark:text-amber-300" aria-hidden="true" />
                <span>Medication History & Log</span>
              </h2>
              {sortedHistoryLogs.length === 0 ? (
                <p className="text-lg text-slate-700 dark:text-slate-300">
                  No dose history recorded yet. Mark any scheduled medication as taken to build your log.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                  {sortedHistoryLogs.map((log) => (
                    <li
                      key={log.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-lg font-extrabold">
                          {log.medicationName}{' '}
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            ({log.dosage})
                          </span>
                        </p>
                        <p className="text-sm font-mono-nums text-slate-600 dark:text-slate-300">
                          {log.scheduledDate} <span aria-hidden="true">·</span> Scheduled{' '}
                          {formatTime12h(log.scheduledTime)}
                        </p>
                      </div>
                      <span
                        className={`text-base font-extrabold ${
                          log.status === 'taken'
                            ? 'text-emerald-800 dark:text-emerald-300'
                            : 'text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {log.status === 'taken'
                          ? `Taken${log.actionAt ? ` at ${log.actionAt}` : ''}`
                          : log.status === 'snoozed'
                            ? `Postponed${log.actionAt ? ` at ${log.actionAt}` : ''}`
                            : 'Skipped'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </>
      )}

      {/* Add / Edit Medication Modal */}
      {showFormModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="med-form-title"
        >
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 rounded-2xl p-6 my-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
              <h2 id="med-form-title" className="text-2xl font-extrabold">
                {editingMed ? 'Edit Medication' : 'Add Medication'}
              </h2>
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-base font-bold mb-1">
                    Medication Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Metformin"
                    className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                  />
                </div>
                <div>
                  <label className="block text-base font-bold mb-1">
                    Dosage *
                  </label>
                  <input
                    type="text"
                    required
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    placeholder="e.g., 500 mg tablet"
                    className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                  />
                </div>
              </div>

              <div>
                <label className="block text-base font-bold mb-1">
                  Instructions (before food, after food, etc.)
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {INSTRUCTION_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setInstructions(preset)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-bold border cursor-pointer ${
                        instructions === preset
                          ? 'bg-sky-700 text-white border-sky-700 dark:bg-amber-400 dark:text-slate-950'
                          : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="e.g., Take after breakfast with water"
                  className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-base font-bold mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-mono-nums"
                  />
                </div>
                <div>
                  <label className="block text-base font-bold mb-1">
                    End Date (optional)
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-mono-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-base font-bold mb-1">
                  Frequency
                </label>
                <select
                  value={frequency}
                  onChange={(e) =>
                    handleFrequencyChange(e.target.value as MedicationFrequency)
                  }
                  className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-semibold"
                >
                  {FREQUENCIES.map((freq) => (
                    <option key={freq} value={freq}>
                      {freq}
                    </option>
                  ))}
                </select>
              </div>

              {frequency === 'Specific Days' && (
                <div>
                  <p className="text-base font-bold mb-1.5">Select Days</p>
                  <div className="flex flex-wrap gap-2">
                    {WEEKDAY_OPTIONS.map((day) => {
                      const selected = specificDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => handleToggleDay(day)}
                          className={`min-h-[40px] px-3.5 rounded-lg font-bold text-sm border cursor-pointer ${
                            selected
                              ? 'bg-sky-700 text-white border-sky-700 dark:bg-amber-400 dark:text-slate-950'
                              : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-base font-bold">
                    Medication Reminder Times
                  </label>
                  {times.length < 8 && (
                    <button
                      type="button"
                      onClick={handleAddTimeSlot}
                      className="text-sm font-bold text-sky-800 dark:text-amber-300 underline cursor-pointer"
                    >
                      + Add Another Time
                    </button>
                  )}
                </div>
                <div className="space-y-2">
                  {times.map((t, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="time"
                        required
                        value={t}
                        onChange={(e) => handleTimeChange(idx, e.target.value)}
                        className="flex-1 min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-mono-nums"
                      />
                      {times.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveTimeSlot(idx)}
                          aria-label="Remove time slot"
                          className="min-h-[48px] min-w-[48px] rounded-xl bg-slate-100 hover:bg-red-100 dark:bg-slate-800 text-red-700 dark:text-red-300 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-base font-bold mb-1">
                  Additional Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Prescribed by Dr. Smith for blood sugar"
                  className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                />
              </div>

              <label className="flex items-center gap-3 min-h-[44px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={medRemindersEnabled}
                  onChange={(e) => setMedRemindersEnabled(e.target.checked)}
                  className="w-5 h-5"
                />
                <span className="text-base font-bold">
                  Enable scheduled alarm notifications for this medication
                </span>
              </label>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="min-h-[48px] px-5 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-base cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[48px] px-6 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-bold text-base cursor-pointer"
                >
                  {editingMed ? 'Save Changes' : 'Save Medication'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
