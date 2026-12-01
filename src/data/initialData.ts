import { AccessibilitySettings, UserProfile } from '../types/care';

export const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  highContrast: false,
  textScale: 'large',
  spokenFeedback: true,
};

export function createEmptyUserProfile(email = ''): UserProfile {
  return {
    fullName: '',
    age: '',
    dateOfBirth: '',
    gender: '',
    email,
    bloodGroup: '',
    allergies: '',
    medicalConditions: '',
    currentConcerns: '',
    mobilityLimitations: '',
    dietaryRestrictions: '',
    height: '',
    weight: '',
    doctorName: '',
    doctorContact: '',
    homeAddress: '',
    activityLevel: 'Light',
    wellnessGoals: '',
    isCompleted: false,
  };
}
