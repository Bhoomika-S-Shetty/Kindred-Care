import { Medication, MedicationLog } from '../types/care';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLocalTime24(date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function buildDoseLogId(
  medicationId: string,
  scheduledDate: string,
  scheduledTime: string
): string {
  const raw = `${medicationId}_${scheduledDate}_${scheduledTime.replace(':', '')}`;
  return raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 120);
}

export function isMedicationScheduledOnDate(
  med: Medication,
  dateKey: string,
  dateObj = new Date()
): boolean {
  if (med.startDate && med.startDate > dateKey) return false;
  if (med.endDate && med.endDate < dateKey) return false;
  if (med.frequency === 'Specific Days' && med.specificDays.length > 0) {
    const todayShort = WEEKDAYS[dateObj.getDay()];
    return med.specificDays.some(
      (d) => d.toLowerCase().slice(0, 3) === todayShort.toLowerCase()
    );
  }
  return true;
}

export interface ScheduledDoseItem {
  med: Medication;
  scheduledTime: string;
  scheduledDate: string;
  log?: MedicationLog;
  isTaken: boolean;
  isSnoozed: boolean;
}

export function getScheduledDosesForDate(
  medications: Medication[],
  logs: MedicationLog[],
  dateKey = getLocalDateKey(),
  dateObj = new Date()
): ScheduledDoseItem[] {
  const logMap = new Map<string, MedicationLog>();
  for (const log of logs) {
    if (log.scheduledDate === dateKey) {
      logMap.set(`${log.medicationId}::${log.scheduledTime}`, log);
    }
  }

  const doses: ScheduledDoseItem[] = [];
  for (const med of medications) {
    if (!isMedicationScheduledOnDate(med, dateKey, dateObj)) continue;
    const times = med.times.length > 0 ? med.times : ['09:00'];
    for (const scheduledTime of times) {
      const log = logMap.get(`${med.id}::${scheduledTime}`);
      doses.push({
        med,
        scheduledTime,
        scheduledDate: dateKey,
        log,
        isTaken: log?.status === 'taken',
        isSnoozed: log?.status === 'snoozed',
      });
    }
  }

  return doses.sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
}
