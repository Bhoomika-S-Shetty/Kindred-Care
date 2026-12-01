import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  HeartPulse,
  Pencil,
  Save,
  Trash2,
  UserCheck,
  Volume2,
} from 'lucide-react';
import { createEmptyUserProfile } from '../data/initialData';
import { ActivityLevel, UserProfile } from '../types/care';
import { speakText } from '../utils/speech';

interface ProfileSectionProps {
  userEmail: string;
  userProfile: UserProfile | null;
  onSaveProfile: (profile: UserProfile) => Promise<void> | void;
  onDeleteProfile: () => Promise<void> | void;
  onNavigateWellness: () => void;
}

const BLOOD_GROUPS = [
  '',
  'O+',
  'O-',
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'Unknown',
];

const ACTIVITY_LEVELS: ActivityLevel[] = ['Low', 'Light', 'Moderate'];

export const ProfileSection: React.FC<ProfileSectionProps> = ({
  userEmail,
  userProfile,
  onSaveProfile,
  onDeleteProfile,
  onNavigateWellness,
}) => {
  const isCompleted = Boolean(userProfile?.isCompleted);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [draft, setDraft] = useState<UserProfile>(() =>
    userProfile ? { ...userProfile } : createEmptyUserProfile(userEmail)
  );

  useEffect(() => {
    setDraft(
      userProfile ? { ...userProfile } : createEmptyUserProfile(userEmail)
    );
  }, [userProfile, userEmail]);

  useEffect(() => {
    if (!saveNotice) return;
    const timer = window.setTimeout(() => setSaveNotice(null), 8000);
    return () => window.clearTimeout(timer);
  }, [saveNotice]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.fullName.trim() || isSaving) return;
    const wasCompleted = Boolean(userProfile?.isCompleted);
    setIsSaving(true);
    setSaveError(null);
    try {
      await onSaveProfile({
        ...draft,
        fullName: draft.fullName.trim(),
        email: draft.email.trim() || userEmail,
        isCompleted: true,
      });
      setIsEditing(false);
      const message = wasCompleted
        ? 'Information updated successfully!'
        : 'Information added successfully!';
      setSaveNotice(message);
      speakText(message, false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setSaveError(
        'Could not save your profile right now. Please check your connection and try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    setIsSaving(true);
    setSaveError(null);
    try {
      await onDeleteProfile();
      setConfirmingDelete(false);
      setIsEditing(false);
      setDraft(createEmptyUserProfile(userEmail));
      setSaveNotice('Your personal profile details have been cleared.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setSaveError('Could not remove profile details right now. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReadProfile = () => {
    if (!userProfile || !userProfile.isCompleted) {
      speakText(
        'Your health profile has not been completed yet. Tap Complete My Profile to enter your details.',
        true
      );
      return;
    }
    const text = `Personal Health Profile for ${userProfile.fullName}. Age ${userProfile.age || 'not listed'}. Blood group ${userProfile.bloodGroup || 'not listed'}. Allergies: ${userProfile.allergies || 'none entered'}. Existing conditions: ${userProfile.medicalConditions || 'none entered'}. Mobility notes: ${userProfile.mobilityLimitations || 'none entered'}.`;
    speakText(text, true);
  };

  // Empty state when user hasn't created a profile yet
  if (!isCompleted && !isEditing) {
    return (
      <div className="space-y-8">
        <div className="pb-6 border-b border-slate-200 dark:border-slate-700">
          <p className="text-base font-bold text-sky-800 dark:text-amber-300">
            Personal & Health Information
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mt-1">
            My Health Profile
          </h1>
          <p className="text-base text-slate-700 dark:text-slate-300 mt-1">
            Signed in as <span className="font-bold">{userEmail}</span>
          </p>
        </div>

        {saveNotice && (
          <div
            role="status"
            aria-live="polite"
            className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950 border-2 border-emerald-700 dark:border-emerald-400 text-emerald-950 dark:text-emerald-100 font-bold text-lg flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
              <span>{saveNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setSaveNotice(null)}
              className="text-sm underline font-bold cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="p-8 md:p-10 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 text-center max-w-2xl mx-auto space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-amber-300 flex items-center justify-center mx-auto">
            <HeartPulse className="w-9 h-9" aria-hidden="true" />
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold">
            Your health profile is currently empty
          </h2>
          <p className="text-lg text-slate-700 dark:text-slate-300 leading-relaxed">
            Adding your allergies, medical conditions, mobility needs, and doctor details lets Kindred Care personalize safe exercise guidance, food & allergy reminders, and your emergency summary.
          </p>
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="min-h-[56px] px-8 py-3.5 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-extrabold text-lg cursor-pointer inline-flex items-center gap-2"
          >
            <UserCheck className="w-6 h-6" aria-hidden="true" />
            <span>Complete My Profile</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-700">
        <div>
          <p className="text-base font-bold text-sky-800 dark:text-amber-300">
            Personal & Health Information <span aria-hidden="true">·</span> Private to{' '}
            {userEmail}
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mt-1">
            {isEditing ? 'Edit Health Profile' : userProfile?.fullName || 'My Health Profile'}
          </h1>
        </div>

        {!isEditing && (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleReadProfile}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 font-bold text-base flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="w-5 h-5" aria-hidden="true" />
              <span>Read Aloud</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSaveError(null);
                setIsEditing(true);
              }}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-base flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Pencil className="w-5 h-5" aria-hidden="true" />
              <span>Edit Profile</span>
            </button>
          </div>
        )}
      </div>

      {saveNotice && (
        <div
          role="status"
          aria-live="polite"
          className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950 border-2 border-emerald-700 dark:border-emerald-400 text-emerald-950 dark:text-emerald-100 font-bold text-lg flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>{saveNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setSaveNotice(null)}
            className="text-sm underline font-bold cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {saveError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-red-50 dark:bg-red-950 border-2 border-red-700 dark:border-red-400 text-red-950 dark:text-red-100 font-bold text-base"
        >
          {saveError}
        </div>
      )}

      {isEditing ? (
        <form
          onSubmit={handleSubmit}
          className="p-6 md:p-8 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="prof-fullname" className="block text-base font-bold mb-1.5">
                Full Name *
              </label>
              <input
                id="prof-fullname"
                type="text"
                required
                value={draft.fullName}
                onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                placeholder="Enter your full name"
                className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
              />
            </div>

            <div>
              <label htmlFor="prof-email" className="block text-base font-bold mb-1.5">
                Email ID
              </label>
              <input
                id="prof-email"
                type="email"
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                placeholder={userEmail}
                className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
              />
            </div>

            <div>
              <label htmlFor="prof-age" className="block text-base font-bold mb-1.5">
                Age
              </label>
              <input
                id="prof-age"
                type="text"
                inputMode="numeric"
                value={draft.age}
                onChange={(e) => setDraft({ ...draft, age: e.target.value })}
                placeholder="e.g., 72"
                className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-mono-nums"
              />
            </div>

            <div>
              <label htmlFor="prof-dob" className="block text-base font-bold mb-1.5">
                Date of Birth
              </label>
              <input
                id="prof-dob"
                type="date"
                value={draft.dateOfBirth}
                onChange={(e) => setDraft({ ...draft, dateOfBirth: e.target.value })}
                className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-mono-nums"
              />
            </div>

            <div>
              <label htmlFor="prof-gender" className="block text-base font-bold mb-1.5">
                Gender (optional)
              </label>
              <select
                id="prof-gender"
                value={draft.gender}
                onChange={(e) => setDraft({ ...draft, gender: e.target.value })}
                className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-semibold"
              >
                <option value="">Prefer not to say / Optional</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="prof-blood" className="block text-base font-bold mb-1.5">
                Blood Group
              </label>
              <select
                id="prof-blood"
                value={draft.bloodGroup}
                onChange={(e) => setDraft({ ...draft, bloodGroup: e.target.value })}
                className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-semibold"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg || 'empty'} value={bg}>
                    {bg || 'Select blood group'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prof-height" className="block text-base font-bold mb-1.5">
                Height (optional)
              </label>
              <input
                id="prof-height"
                type="text"
                value={draft.height}
                onChange={(e) => setDraft({ ...draft, height: e.target.value })}
                placeholder="e.g., 5 ft 5 in or 165 cm"
                className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
              />
            </div>

            <div>
              <label htmlFor="prof-weight" className="block text-base font-bold mb-1.5">
                Weight (optional)
              </label>
              <input
                id="prof-weight"
                type="text"
                value={draft.weight}
                onChange={(e) => setDraft({ ...draft, weight: e.target.value })}
                placeholder="e.g., 148 lbs or 67 kg"
                className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
              />
            </div>
          </div>

          <div className="space-y-5 pt-4 border-t border-slate-200 dark:border-slate-700">
            <div>
              <label htmlFor="prof-allergies" className="block text-base font-bold mb-1.5">
                Allergies (food allergies, medicine allergies, or other)
              </label>
              <textarea
                id="prof-allergies"
                rows={2}
                value={draft.allergies}
                onChange={(e) => setDraft({ ...draft, allergies: e.target.value })}
                placeholder="e.g., Penicillin, peanuts, dairy/lactose, shellfish (leave blank if none)"
                className="w-full p-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
              />
            </div>

            <div>
              <label htmlFor="prof-conditions" className="block text-base font-bold mb-1.5">
                Existing Medical Conditions or Diseases
              </label>
              <textarea
                id="prof-conditions"
                rows={2}
                value={draft.medicalConditions}
                onChange={(e) =>
                  setDraft({ ...draft, medicalConditions: e.target.value })
                }
                placeholder="e.g., Hypertension, Type 2 Diabetes, Arthritis"
                className="w-full p-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
              />
            </div>

            <div>
              <label htmlFor="prof-concerns" className="block text-base font-bold mb-1.5">
                Current Health Concerns
              </label>
              <textarea
                id="prof-concerns"
                rows={2}
                value={draft.currentConcerns}
                onChange={(e) =>
                  setDraft({ ...draft, currentConcerns: e.target.value })
                }
                placeholder="e.g., Morning joint stiffness, occasional mild dizziness"
                className="w-full p-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="prof-mobility" className="block text-base font-bold mb-1.5">
                  Mobility Limitations (optional)
                </label>
                <input
                  id="prof-mobility"
                  type="text"
                  value={draft.mobilityLimitations}
                  onChange={(e) =>
                    setDraft({ ...draft, mobilityLimitations: e.target.value })
                  }
                  placeholder="e.g., Uses walker, knee pain, seated exercises only"
                  className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                />
              </div>

              <div>
                <label htmlFor="prof-diet" className="block text-base font-bold mb-1.5">
                  Dietary Restrictions
                </label>
                <input
                  id="prof-diet"
                  type="text"
                  value={draft.dietaryRestrictions}
                  onChange={(e) =>
                    setDraft({ ...draft, dietaryRestrictions: e.target.value })
                  }
                  placeholder="e.g., Low sodium, low sugar, vegetarian, soft foods"
                  className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="prof-activity" className="block text-base font-bold mb-1.5">
                  Current Activity Level
                </label>
                <select
                  id="prof-activity"
                  value={draft.activityLevel}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      activityLevel: e.target.value as ActivityLevel,
                    })
                  }
                  className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-semibold"
                >
                  {ACTIVITY_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="prof-goals" className="block text-base font-bold mb-1.5">
                  Wellness Goals
                </label>
                <input
                  id="prof-goals"
                  type="text"
                  value={draft.wellnessGoals}
                  onChange={(e) =>
                    setDraft({ ...draft, wellnessGoals: e.target.value })
                  }
                  placeholder="e.g., Improve circulation, steady walking, calm sleep"
                  className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                />
              </div>

              <div>
                <label htmlFor="prof-doctor" className="block text-base font-bold mb-1.5">
                  Doctor's Name (optional)
                </label>
                <input
                  id="prof-doctor"
                  type="text"
                  value={draft.doctorName}
                  onChange={(e) => setDraft({ ...draft, doctorName: e.target.value })}
                  placeholder="Primary care physician name"
                  className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                />
              </div>

              <div>
                <label htmlFor="prof-doc-phone" className="block text-base font-bold mb-1.5">
                  Doctor's Contact Number (optional)
                </label>
                <input
                  id="prof-doc-phone"
                  type="tel"
                  value={draft.doctorContact}
                  onChange={(e) =>
                    setDraft({ ...draft, doctorContact: e.target.value })
                  }
                  placeholder="Phone number"
                  className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-mono-nums"
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-address" className="block text-base font-bold mb-1.5">
                Home Address (used for emergency handoff & local directions)
              </label>
              <input
                id="prof-address"
                type="text"
                value={draft.homeAddress}
                onChange={(e) => setDraft({ ...draft, homeAddress: e.target.value })}
                placeholder="Street address, city, ZIP"
                className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setDraft(
                  userProfile
                    ? { ...userProfile }
                    : createEmptyUserProfile(userEmail)
                );
              }}
              className="min-h-[52px] px-6 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 font-bold text-base cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-[52px] px-7 rounded-xl bg-sky-700 hover:bg-sky-800 disabled:opacity-60 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-extrabold text-base flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-5 h-5" aria-hidden="true" />
              <span>{isSaving ? 'Saving Profile...' : 'Save Profile Securely'}</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="p-6 md:p-8 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 space-y-6">
            <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <dt className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Full Name
                </dt>
                <dd className="text-lg font-extrabold mt-0.5">
                  {userProfile?.fullName || 'Not provided'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Age / Date of Birth
                </dt>
                <dd className="text-lg font-bold mt-0.5 font-mono-nums">
                  {[userProfile?.age ? `${userProfile.age} yrs` : '', userProfile?.dateOfBirth]
                    .filter(Boolean)
                    .join(' · ') || 'Not provided'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Blood Group
                </dt>
                <dd className="text-lg font-extrabold mt-0.5">
                  {userProfile?.bloodGroup || 'Not provided'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Gender
                </dt>
                <dd className="text-lg font-bold mt-0.5">
                  {userProfile?.gender || 'Not specified'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Height & Weight
                </dt>
                <dd className="text-lg font-bold mt-0.5">
                  {[userProfile?.height, userProfile?.weight].filter(Boolean).join(' · ') ||
                    'Not provided'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Activity Level
                </dt>
                <dd className="text-lg font-bold mt-0.5">
                  {userProfile?.activityLevel || 'Light'}
                </dd>
              </div>
            </dl>

            <dl className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-slate-200 dark:border-slate-700">
              <div>
                <dt className="text-sm font-bold text-red-700 dark:text-red-400">
                  Allergies (Food, Medicine, Other)
                </dt>
                <dd className="text-lg font-bold mt-0.5">
                  {userProfile?.allergies || 'None entered'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Dietary Restrictions
                </dt>
                <dd className="text-lg font-bold mt-0.5">
                  {userProfile?.dietaryRestrictions || 'None entered'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Existing Medical Conditions
                </dt>
                <dd className="text-lg font-bold mt-0.5">
                  {userProfile?.medicalConditions || 'None entered'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Current Health Concerns
                </dt>
                <dd className="text-lg font-bold mt-0.5">
                  {userProfile?.currentConcerns || 'None entered'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Mobility Limitations
                </dt>
                <dd className="text-lg font-bold mt-0.5">
                  {userProfile?.mobilityLimitations || 'None entered'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Wellness Goals
                </dt>
                <dd className="text-lg font-bold mt-0.5">
                  {userProfile?.wellnessGoals || 'None entered'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Doctor Name & Contact
                </dt>
                <dd className="text-lg font-bold mt-0.5">
                  {[userProfile?.doctorName, userProfile?.doctorContact]
                    .filter(Boolean)
                    .join(' · ') || 'Not provided'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Home Address
                </dt>
                <dd className="text-lg font-bold mt-0.5">
                  {userProfile?.homeAddress || 'Not provided'}
                </dd>
              </div>
            </dl>

            <div className="pt-6 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={onNavigateWellness}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950 text-white font-bold text-base cursor-pointer"
              >
                View Personalized Exercise & Food Guidance
              </button>

              {!confirmingDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950 dark:hover:bg-red-900 text-red-700 dark:text-red-300 font-bold text-base flex items-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>Delete Profile Information</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-bold text-red-700 dark:text-red-300 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                    Remove saved profile details?
                  </span>
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    className="min-h-[44px] px-4 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-sm cursor-pointer"
                  >
                    Yes, Delete Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-sm cursor-pointer"
                  >
                    Keep Profile
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
