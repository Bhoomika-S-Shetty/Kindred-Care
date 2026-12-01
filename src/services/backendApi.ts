import { auth } from '../firebase';
import {
  EmergencyContact,
  HospitalFacility,
  Medication,
  MedicationLog,
  PersonalizedAiGuidance,
  UserProfile,
} from '../types/care';
import { VoiceAction } from '../utils/speech';

async function getBearerHeaders(): Promise<Record<string, string> | null> {
  const user = auth.currentUser;
  if (!user) return null;
  const token = await user.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export interface CareSummaryResponse {
  totalDosesToday: number;
  takenCount: number;
  dueCount: number;
  adherencePercent: number;
  completedExercisesCount: number;
  spokenSummary: string;
}

export async function fetchCareSummary(payload: {
  medications: Medication[];
  medicationLogs: MedicationLog[];
  userProfile: UserProfile | null;
  completedExercises: string[];
}): Promise<CareSummaryResponse | null> {
  try {
    const headers = await getBearerHeaders();
    if (!headers) return null;
    const res = await fetch('/api/care/summary', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    return (await res.json()) as CareSummaryResponse;
  } catch {
    return null;
  }
}

export async function fetchEmergencyHandoff(payload: {
  userProfile: UserProfile | null;
  emergencyNumber: string;
  primaryContact?: EmergencyContact;
  nearestHospital?: HospitalFacility;
  medications: Medication[];
}): Promise<{ textSummary: string; generatedAt: string } | null> {
  try {
    const headers = await getBearerHeaders();
    if (!headers) return null;
    const res = await fetch('/api/emergency/handoff', {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    return (await res.json()) as { textSummary: string; generatedAt: string };
  } catch {
    return null;
  }
}

export async function parseVoiceViaBackend(
  transcript: string,
  contacts: EmergencyContact[]
): Promise<(VoiceAction & { contactId?: string }) | null> {
  try {
    const headers = await getBearerHeaders();
    if (!headers) return null;
    const res = await fetch('/api/voice/parse', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        transcript,
        contacts: contacts.map((c) => ({
          id: c.id,
          name: c.name,
          relationship: c.relationship,
        })),
      }),
    });
    if (!res.ok) return null;
    return (await res.json()) as VoiceAction & { contactId?: string };
  } catch {
    return null;
  }
}

export async function fetchPersonalizedGuidance(payload: {
  userProfile: UserProfile;
  exercises: { id: string; title: string; posture: string; benefit: string }[];
}): Promise<PersonalizedAiGuidance> {
  const headers = await getBearerHeaders();
  if (!headers) {
    throw new Error('Please sign in again to generate personalized guidance.');
  }
  const res = await fetch('/api/ai/personalize', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as
    | PersonalizedAiGuidance
    | { error?: string };
  if (!res.ok) {
    const msg =
      'error' in data && typeof data.error === 'string' && data.error
        ? data.error
        : 'Unable to generate personalized guidance right now.';
    throw new Error(msg);
  }
  return data as PersonalizedAiGuidance;
}
