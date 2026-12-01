export type AppView =
  | 'home'
  | 'profile'
  | 'medications'
  | 'wellness'
  | 'hospitals'
  | 'videocall';

export type MedicationFrequency =
  | 'Once Daily'
  | 'Twice Daily'
  | 'Multiple Times Daily'
  | 'Specific Days';

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  instructions: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD or ''
  times: string[]; // Array of 24h HH:MM strings
  frequency: MedicationFrequency;
  specificDays: string[]; // e.g. ['Mon', 'Wed', 'Fri']
  notes: string;
  remindersEnabled: boolean;
}

export type MedicationLogStatus = 'taken' | 'snoozed' | 'skipped';

export interface MedicationLog {
  id: string;
  medicationId: string;
  medicationName: string;
  dosage: string;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:MM
  status: MedicationLogStatus;
  snoozedUntil: string; // ISO timestamp or ''
  actionAt: string; // Human-readable timestamp
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  altPhone: string;
  notes: string;
  isPrimaryEmergency: boolean;
  supportsVideoCall: boolean;
  avatarVariant: 'daughter' | 'son' | 'doctor' | 'caregiver';
}

export type FacilityCategory =
  | 'Hospital'
  | 'Clinic'
  | 'Emergency Room'
  | 'Urgent Care'
  | 'Pharmacy';

export interface HospitalFacility {
  id: string;
  name: string;
  doctorName: string;
  department: string;
  category: FacilityCategory;
  address: string;
  phone: string;
  appointmentDate: string;
  notes: string;
}

export type ActivityLevel = 'Low' | 'Light' | 'Moderate';

export interface UserProfile {
  fullName: string;
  age: string;
  dateOfBirth: string;
  gender: string;
  email: string;
  bloodGroup: string;
  allergies: string;
  medicalConditions: string;
  currentConcerns: string;
  mobilityLimitations: string;
  dietaryRestrictions: string;
  height: string;
  weight: string;
  doctorName: string;
  doctorContact: string;
  homeAddress: string;
  activityLevel: ActivityLevel;
  wellnessGoals: string;
  isCompleted: boolean;
}

export interface PersonalizedAiGuidance {
  wellnessSummary: string;
  exerciseAdaptations: {
    exerciseId: string;
    suitabilityNote: string;
    easierAlternative: string;
  }[];
  foodGuidanceSummary: string;
  allergyWarnings: string[];
  safeFoodIdeas: {
    title: string;
    whySuitable: string;
  }[];
  doctorQuestions: string[];
  disclaimer: string;
  generatedAt: string;
}

export type TextScale = 'standard' | 'large' | 'xlarge';

export interface AccessibilitySettings {
  highContrast: boolean;
  textScale: TextScale;
  spokenFeedback: boolean;
}

export interface ActiveMedicationAlarm {
  medication: Medication;
  scheduledTime: string;
  scheduledDate: string;
}
