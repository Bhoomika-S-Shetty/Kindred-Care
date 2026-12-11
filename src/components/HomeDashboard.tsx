import type { CaregiverConnection } from '../services/careStore';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Apple,
  Bell,
  BellOff,
  CheckCircle2,
  Contrast,
  Dumbbell,
  Hospital,
  Navigation,
  Pencil,
  PhoneCall,
  Pill,
  Plus,
  ShieldAlert,
  Star,
  Trash2,
  UserCheck,
  UserCircle2,
  Video,
  Volume2,
  X,
} from 'lucide-react';
import {
  AccessibilitySettings,
  AppView,
  EmergencyContact,
  HospitalFacility,
  Medication,
  MedicationLog,
  TextScale,
  UserProfile,
} from '../types/care';
import {
  getLocalDateKey,
  getScheduledDosesForDate,
} from '../utils/medicationSchedule';
import { formatTime12h, speakText } from '../utils/speech';
import { fetchCareSummary } from '../services/backendApi';
import { AvatarPortrait } from './AvatarPortrait';
import { buildDirectionsUrl, buildNearbySearchUrl } from './HospitalDirectory';

interface HomeDashboardProps {
  userEmail: string;
  userDisplayName: string;
  userProfile: UserProfile | null;
  medications: Medication[];
  medicationLogs: MedicationLog[];
  remindersEnabled: boolean;
  contacts: EmergencyContact[];
  hospitals: HospitalFacility[];
  emergencyNumber: string;
  completedExercises: string[];
  accessibility: AccessibilitySettings;
  onUpdateAccessibility: (next: Partial<AccessibilitySettings>) => void;
  onNavigate: (view: AppView) => void;
  onMarkDoseTaken: (
    med: Medication,
    scheduledDate: string,
    scheduledTime: string
  ) => void;
  onStartVideoCall: (contactId: string) => void;
  onOpenExercise: () => void;
  onOpenHelp: () => void;
  onAddContact: (contact: Omit<EmergencyContact, 'id'>) => void;
  onUpdateContact: (contact: EmergencyContact) => void;
  onDeleteContact: (id: string) => void;
  onUpdateEmergencyNumber: (num: string) => Promise<void> | void;
  onEditMedication?: (med: Medication) => void;
  caregiverConnections: CaregiverConnection[];
  connectionError: string | null;
  onRespondToCaregiver: (
    caregiverId: string,
    decision: 'approved' | 'rejected'
  ) => Promise<void>;
  onRevokeCaregiver: (caregiverId: string) => Promise<void>;
    onGenerateConnectionCode: () => Promise<string>;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  userEmail,
  userDisplayName,
  userProfile,
  medications,
  medicationLogs,
  remindersEnabled,
  contacts,
  hospitals,
  emergencyNumber,
  completedExercises,
  accessibility,
  onUpdateAccessibility,
  onNavigate,
  onMarkDoseTaken,
  onStartVideoCall,
  onOpenExercise,
  onOpenHelp,
  onAddContact,
  onUpdateContact,
  onDeleteContact,
    onUpdateEmergencyNumber,
  onEditMedication,
  caregiverConnections,
  connectionError,
  onRespondToCaregiver,
  onRevokeCaregiver,
    onGenerateConnectionCode,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [callToast, setCallToast] = useState<string | null>(null);
  const [confirmingEmergencyCall, setConfirmingEmergencyCall] = useState(false);

  const [showAddContact, setShowAddContact] = useState(false);
  const [editingContact, setEditingContact] = useState<EmergencyContact | null>(
    null
  );
  const [showEditEmergencyNum, setShowEditEmergencyNum] = useState(false);
  const [draftEmergencyNum, setDraftEmergencyNum] = useState(emergencyNumber);
  const [isSavingEmergencyNum, setIsSavingEmergencyNum] = useState(false);
    const [connectionCode, setConnectionCode] = useState<string | null>(null);
  const [isGeneratingCode, setIsGeneratingCode] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [emergencyNumError, setEmergencyNumError] = useState<string | null>(
    null
  );

  // Add Contact form state
  const [newName, setNewName] = useState('');
  const [newRelation, setNewRelation] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAltPhone, setNewAltPhone] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [newIsPrimary, setNewIsPrimary] = useState(false);
  const [newSupportsVideo, setNewSupportsVideo] = useState(true);
  const [newAvatar, setNewAvatar] =
    useState<EmergencyContact['avatarVariant']>('caregiver');

  useEffect(() => {
    setDraftEmergencyNum(emergencyNumber);
  }, [emergencyNumber]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const todayKey = getLocalDateKey(now);
  const todaysDoses = useMemo(
    () => getScheduledDosesForDate(medications, medicationLogs, todayKey, now),
    [medications, medicationLogs, todayKey, now]
  );

  const dueDoses = useMemo(
    () => todaysDoses.filter((d) => !d.isTaken),
    [todaysDoses]
  );
  const takenCount = todaysDoses.length - dueDoses.length;
  const nextDose = dueDoses[0];

  const firstSavedHospital = hospitals[0];
    const pendingCaregiverRequests = caregiverConnections.filter(
    (connection) => connection.status === 'pending'
  );

  const approvedCaregivers = caregiverConnections.filter(
    (connection) => connection.status === 'approved'
  );
  const sortedContacts = useMemo(
    () =>
      [...contacts].sort((a, b) =>
        Number(b.isPrimaryEmergency) - Number(a.isPrimaryEmergency)
      ),
    [contacts]
  );

  const greetingName =
    (userProfile?.fullName?.trim() || userDisplayName || userEmail.split('@')[0] || 'Friend')
      .split(/\s+/)[0];

  const greeting =
    now.getHours() < 12
      ? 'Good Morning'
      : now.getHours() < 17
        ? 'Good Afternoon'
        : 'Good Evening';

  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const formattedClock = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const handleReadOverview = async () => {
    const serverSummary = await fetchCareSummary({
      medications,
      medicationLogs,
      userProfile,
      completedExercises,
    });
    if (serverSummary?.spokenSummary) {
      speakText(serverSummary.spokenSummary, true);
      return;
    }
    const medSummary =
      todaysDoses.length === 0
        ? 'You have no medications scheduled yet.'
        : nextDose
          ? `You have ${dueDoses.length} doses remaining today. Next is ${nextDose.med.name}, ${nextDose.med.dosage}, at ${formatTime12h(nextDose.scheduledTime)}.`
          : 'You have taken all of your scheduled medications for today.';
    speakText(
      `${greeting}, ${greetingName}. Today is ${formattedDate}, ${formattedClock}. ${medSummary}`,
      true
    );
  };

  const handlePhoneCall = (name: string, phone: string) => {
    setCallToast(`Calling ${name} (${phone})`);
    speakText(`Calling ${name}`, accessibility.spokenFeedback);
  };

  const handleCreateContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    onAddContact({
      name: newName.trim(),
      relationship: newRelation.trim() || 'Family / Emergency Contact',
      phone: newPhone.trim(),
      altPhone: newAltPhone.trim(),
      notes: newNotes.trim(),
      isPrimaryEmergency: newIsPrimary || contacts.length === 0,
      supportsVideoCall: newSupportsVideo,
      avatarVariant: newAvatar,
    });
    setNewName('');
    setNewRelation('');
    setNewPhone('');
    setNewAltPhone('');
    setNewNotes('');
    setNewIsPrimary(false);
    setNewSupportsVideo(true);
    setNewAvatar('caregiver');
    setShowAddContact(false);
  };

  const handleSaveEditedContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !editingContact ||
      !editingContact.name.trim() ||
      !editingContact.phone.trim()
    ) {
      return;
    }
    onUpdateContact({
      ...editingContact,
      name: editingContact.name.trim(),
      phone: editingContact.phone.trim(),
      altPhone: editingContact.altPhone.trim(),
      relationship: editingContact.relationship.trim() || 'Emergency Contact',
      notes: editingContact.notes.trim(),
    });
    setEditingContact(null);
  };

  const handleSaveEmergencyNum = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftEmergencyNum.trim();
    if (!cleaned) {
      setEmergencyNumError('Please enter a valid emergency phone number.');
      return;
    }
    setIsSavingEmergencyNum(true);
    setEmergencyNumError(null);
    try {
      await onUpdateEmergencyNumber(cleaned);
      setShowEditEmergencyNum(false);
      const msg = `Emergency Services number updated to ${cleaned}.`;
      setCallToast(msg);
      speakText(msg, accessibility.spokenFeedback);
    } catch {
      setEmergencyNumError(
        'Could not update the emergency number right now. Please try again.'
      );
    } finally {
      setIsSavingEmergencyNum(false);
    }
  };
    const handleGenerateConnectionCode = async () => {
    setIsGeneratingCode(true);
    setCodeError(null);

    try {
      const code = await onGenerateConnectionCode();
      setConnectionCode(code);
    } catch (error) {
      setCodeError(
        error instanceof Error
          ? error.message
          : 'Could not generate a connection code. Please try again.'
      );
    } finally {
      setIsGeneratingCode(false);
    }
  };

  return (
    <div
  className="space-y-6 max-w-[1600px] mx-auto"
  data-text-scale={accessibility.textScale}
>
      {/* Greeting + Live Date/Time + Accessibility Strip */}
      <section aria-label="Welcome and Display Controls">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-700">
          <div>
            <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 mt-2">
              {formattedDate} <span aria-hidden="true">·</span>{' '}
              <span className="font-mono-nums">{formattedClock}</span>
            </p>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              {greeting}, {greetingName}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleReadOverview}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 font-bold text-base flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Volume2 className="w-5 h-5" aria-hidden="true" />
              <span>Read Summary</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateAccessibility({ highContrast: !accessibility.highContrast })
              }
              aria-pressed={accessibility.highContrast}
              className={`min-h-[48px] px-4 py-2.5 rounded-xl font-bold text-base flex items-center gap-2 whitespace-nowrap border cursor-pointer transition-colors ${
                accessibility.highContrast
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-950 border-slate-300'
              }`}
            >
              <Contrast className="w-5 h-5" aria-hidden="true" />
              <span>
                {accessibility.highContrast ? 'High Contrast: On' : 'High Contrast'}
              </span>
            </button>

            <div
              className="flex items-center gap-1.5 p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 shadow-sm"
              role="group"
              aria-label="Text size"
            >
              {(['standard', 'large', 'xlarge'] as TextScale[]).map((scale) => {
                const label =
                  scale === 'standard'
                    ? 'A'
                    : scale === 'large'
                      ? 'A+'
                      : 'A++';
                const active = accessibility.textScale === scale;
                const sizeClass =
  scale === 'standard'
    ? 'text-lg'
    : scale === 'large'
      ? 'text-xl'
      : 'text-2xl';
                return (
                  <button
                    key={scale}
                    type="button"
                    onClick={() => onUpdateAccessibility({ textScale: scale })}
                    aria-pressed={active}
                    aria-label={`${scale} text size`}
                    className={`min-h-[56px] min-w-[60px] px-4 rounded-xl font-extrabold ${sizeClass} cursor-pointer transition-all duration-200 ${
  active
    ? 'bg-slate-950 text-white dark:bg-amber-400 dark:text-slate-950 shadow-md ring-2 ring-slate-400 dark:ring-amber-300'
    : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700'
}`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {callToast && (
        <div
          role="status"
          className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950 border-2 border-emerald-700 dark:border-emerald-400 text-emerald-950 dark:text-emerald-100 flex items-center justify-between gap-4"
        >
          <span className="text-lg font-bold">{callToast}</span>
          <button
            type="button"
            onClick={() => setCallToast(null)}
            className="min-h-[40px] px-3 rounded-lg font-bold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Section 1: My Profile Summary */}
      <section aria-label="My Profile">
        {!userProfile?.isCompleted ? (
          <div className="p-6 rounded-2xl bg-sky-50 dark:bg-sky-950/50 border-2 border-sky-700 dark:border-sky-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-sky-700 text-white dark:bg-amber-400 dark:text-slate-950 flex items-center justify-center shrink-0">
                <UserCircle2 className="w-7 h-7" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-950 dark:text-white">
                  My Profile — Setup Needed
                </h2>
                <p className="text-base text-slate-800 dark:text-slate-200 mt-0.5">
                  Add your allergies, health conditions, and mobility preferences to personalize exercises and food safety reminders.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="min-h-[52px] px-6 py-3 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-extrabold text-base flex items-center gap-2 whitespace-nowrap cursor-pointer shrink-0"
            >
              <UserCheck className="w-5 h-5" aria-hidden="true" />
              <span>Complete My Profile</span>
            </button>
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-bold text-sky-800 dark:text-amber-300">
                My Health Profile <span aria-hidden="true"></span>{''}
              </p>
              <h2 className="text-2xl font-extrabold">{userProfile.fullName}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
  <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900">
    <p className="text-sm font-bold text-red-800 dark:text-red-300 mb-1">
      Known Allergies
    </p>
    <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
      {userProfile.allergies || 'None listed'}
    </p>
  </div>

  <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-900">
    <p className="text-sm font-bold text-sky-800 dark:text-sky-300 mb-1">
      Health Conditions
    </p>
    <p className="text-base font-semibold text-slate-800 dark:text-slate-200">
      {userProfile.medicalConditions || 'None listed'}
    </p>
  </div>
</div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-bold text-base whitespace-nowrap cursor-pointer self-start md:self-auto"
            >
              View & Edit Profile
            </button>
          </div>
        )}
      </section>

      {/* Section 2: Caregiver Connections */}
      <section aria-label="Caregiver Connections">
        <div className="p-6 md:p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-sm space-y-5">
          <div>
            <h2 className="text-2xl font-extrabold">
              Caregiver Connections
            </h2>
            <p className="text-base text-slate-700 dark:text-slate-300 mt-1">
              Review caregiver requests and manage who can access your care information.
            </p>
          </div>

          {connectionError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 dark:bg-red-950 border border-red-500 text-red-800 dark:text-red-200 font-semibold"
            >
              {connectionError}
            </div>
          )}
          {/* Generate Connection Code */}
<div className="rounded-xl border border-blue-200 bg-blue-50 p-4 space-y-3">
  <div>
    <h3 className="font-semibold text-gray-900">
      Connect with a Caregiver
    </h3>
    <p className="text-sm text-gray-600 mt-1">
      Generate a one-time code and share it with your caregiver.
      The code expires after 24 hours.
    </p>
  </div>

  <button
    type="button"
    onClick={() => void handleGenerateConnectionCode()}
    disabled={isGeneratingCode}
    className="rounded-lg bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
  >
    {isGeneratingCode ? 'Generating...' : 'Generate Connection Code'}
  </button>

  {codeError && (
    <p className="text-sm text-red-600" role="alert">
      {codeError}
    </p>
  )}

  {connectionCode && (
    <div className="rounded-lg bg-white border p-3 space-y-2">
      <p className="text-sm text-gray-600">
        Share this code with your caregiver:
      </p>

      <p className="text-2xl font-bold tracking-widest text-blue-700">
        {connectionCode}
      </p>

      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(connectionCode);
            alert('Connection code copied!');
          } catch {
            alert('Could not copy the code. Please copy it manually.');
          }
        }}
        className="rounded-lg border border-blue-600 px-4 py-2 text-blue-700 hover:bg-blue-50"
      >
        Copy Code
      </button>

      <p className="text-xs text-gray-500">
        This code can only be used once and is valid for 24 hours.
      </p>
    </div>
  )}
</div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Pending Requests */}
          <div className="space-y-3">
            <h3 className="text-lg font-extrabold">
              Pending Requests ({pendingCaregiverRequests.length})
            </h3>

            {pendingCaregiverRequests.length === 0 ? (
              <p className="text-base text-slate-600 dark:text-slate-300">
                No pending caregiver requests.
              </p>
            ) : (
              pendingCaregiverRequests.map((connection) => (
                <div
                  key={connection.caregiverId}
                  className="p-4 rounded-xl border border-amber-400 bg-amber-50 dark:bg-amber-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <h4 className="font-extrabold text-lg">
                      {connection.caregiverName || 'Caregiver'}
                    </h4>
                    <p className="text-sm text-slate-700 dark:text-slate-300">
                      {connection.caregiverEmail || 'Email unavailable'}
                    </p>
                    <p className="text-sm font-bold text-amber-800 dark:text-amber-300 mt-1">
                      Waiting for your approval
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onRespondToCaregiver(connection.caregiverId, 'approved')
                      }
                      className="min-h-[46px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold cursor-pointer"
                    >
                      Approve
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onRespondToCaregiver(connection.caregiverId, 'rejected')
                      }
                      className="min-h-[46px] px-5 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

                    <div className="space-y-3">
            <h3 className="text-lg font-extrabold">
              Approved Caregivers ({approvedCaregivers.length})
            </h3>

            {approvedCaregivers.length === 0 ? (
              <p className="text-base text-slate-600 dark:text-slate-300">
                No caregivers have been approved yet.
              </p>
            ) : (
              approvedCaregivers.map((connection) => (
                <div
                  key={connection.caregiverId}
                  className="p-4 rounded-xl border border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <h4 className="font-extrabold text-lg">
                      {connection.caregiverName || 'Caregiver'}
                    </h4>
                    <p className="text-sm text-slate-700 dark:text-slate-300">
                      {connection.caregiverEmail || 'Email unavailable'}
                    </p>
                    <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300 mt-1">
                      Approved access
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (
                        window.confirm(
                          `Are you sure you want to revoke access for ${connection.caregiverName || 'this caregiver'}?`
                        )
                      ) {
                        void onRevokeCaregiver(connection.caregiverId);
                      }
                    }}
                    className="min-h-[46px] px-5 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold cursor-pointer"
                  >
                    Revoke Access
                  </button>
                </div>
              ))
            )}
          </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-400">
            You remain in control. You can reject requests or revoke an approved caregiver's access at any time.
          </p>
        </div>
      </section>

      {/* Section 2: My Medications & Medication Reminders */}
      <section aria-label="My Medications and Reminders">
        <div className="p-6 md:p-8 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-teal-700 dark:text-teal-300 flex items-center gap-2">
                {remindersEnabled ? (
                  <Bell className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <BellOff className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  Medication Reminders: {remindersEnabled ? 'Active' : 'Paused'}{' '}
                  <span aria-hidden="true">·</span>{' '}
                  <span className="font-mono-nums">
                    {takenCount} of {todaysDoses.length} taken today
                  </span>
                </span>
              </p>
              <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-2">
                {medications.length === 0
                  ? 'My Medications'
                  : dueDoses.length > 0
                    ? `Today's Remaining Doses (${dueDoses.length})`
                    : todaysDoses.length > 0
                      ? 'All Medications Taken Today'
                      : 'No Doses Scheduled Today'}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('medications')}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-bold text-base whitespace-nowrap cursor-pointer self-start sm:self-auto"
            >
              {medications.length === 0 ? 'Add My Medication' : 'Manage Medications'}
            </button>
          </div>

          {medications.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-lg text-slate-700 dark:text-slate-300">
                You have not added any medications yet. Add your medicines and reminder times to receive scheduled alerts.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('medications')}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-base flex items-center gap-2 whitespace-nowrap cursor-pointer shrink-0"
              >
                <Plus className="w-5 h-5" aria-hidden="true" />
                <span>Add Medication</span>
              </button>
            </div>
          ) : dueDoses.length > 0 ? (
            <ol className="divide-y divide-slate-200 dark:divide-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
              {dueDoses.map((dose, idx) => (
                <li
                  key={`${dose.med.id}-${dose.scheduledTime}`}
                  className="p-5 md:p-6 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      aria-hidden="true"
                      className="w-9 h-9 rounded-xl bg-teal-100 dark:bg-teal-900/50 text-teal-800 dark:text-teal-200 font-mono-nums font-bold text-base flex items-center justify-center shrink-0 mt-0.5"
                    >
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-lg font-extrabold text-slate-950 dark:text-white">
                        {dose.med.name}{' '}
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          ({dose.med.dosage})
                        </span>
                      </p>
                      <p className="text-base text-slate-700 dark:text-slate-300">
                        <span className="font-mono-nums font-bold text-sky-800 dark:text-amber-300">
                          {formatTime12h(dose.scheduledTime)}
                        </span>{' '}
                        <span aria-hidden="true">·</span> {dose.med.instructions}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {onEditMedication && (
                      <button
                        type="button"
                        onClick={() => onEditMedication(dose.med)}
                        aria-label={`Edit ${dose.med.name}`}
                        className="min-h-[48px] px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 font-bold text-base flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        onMarkDoseTaken(
                          dose.med,
                          dose.scheduledDate,
                          dose.scheduledTime
                        )
                      }
                      className="min-h-[48px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950 text-white font-extrabold text-base flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                      <span>Mark as Taken</span>
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-lg text-emerald-800 dark:text-emerald-300 font-bold flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
              <span>Great job staying on schedule. Every dose for today is checked off.</span>
            </p>
          )}
        </div>
      </section>

      {/* Section 3: Quick Assistance Shortcuts */}
      <section aria-label="Main Assistance Shortcuts">
        <h2 className="text-2xl font-extrabold tracking-tight mb-4">
          Daily Care & Assistance
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <button
            type="button"
            onClick={() => onNavigate('medications')}
            className="text-left p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 hover:border-sky-700 dark:hover:border-amber-400 transition-colors cursor-pointer flex flex-col justify-between min-h-[160px]"
          >
            <div className="w-12 h-12 rounded-xl bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 flex items-center justify-center">
              <Pill className="w-7 h-7" aria-hidden="true" />
            </div>
            <div className="mt-4">
              <h3 className="text-xl font-extrabold">Medications</h3>
              <p className="text-base text-slate-700 dark:text-slate-300 mt-1">
                {medications.length === 0
                  ? 'Add your prescriptions'
                  : `${dueDoses.length} remaining today`}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('wellness')}
            className="text-left p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 hover:border-emerald-700 dark:hover:border-emerald-400 transition-colors cursor-pointer flex flex-col justify-between min-h-[160px]"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center justify-center">
              <Dumbbell className="w-7 h-7" aria-hidden="true" />
            </div>
            <div className="mt-4">
              <h3 className="text-xl font-extrabold">Exercise & Wellness</h3>
              <p className="text-base text-slate-700 dark:text-slate-300 mt-1">
                {completedExercises.length} done today <span aria-hidden="true">·</span> Safe guides
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('hospitals')}
            className="text-left p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 hover:border-sky-700 dark:hover:border-amber-400 transition-colors cursor-pointer flex flex-col justify-between min-h-[160px]"
          >
            <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 flex items-center justify-center">
              <Hospital className="w-7 h-7" aria-hidden="true" />
            </div>
            <div className="mt-4">
              <h3 className="text-xl font-extrabold">My Hospitals</h3>
              <p className="text-base text-slate-700 dark:text-slate-300 mt-1">
                {hospitals.length > 0
                  ? `${hospitals.length} saved · Directions`
                  : 'Add hospital or find nearby'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('videocall')}
            className="text-left p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 hover:border-sky-700 dark:hover:border-amber-400 transition-colors cursor-pointer flex flex-col justify-between min-h-[160px]"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center justify-center">
              <Video className="w-7 h-7" aria-hidden="true" />
            </div>
            <div className="mt-4">
              <h3 className="text-xl font-extrabold">Video Call Family</h3>
              <p className="text-base text-slate-700 dark:text-slate-300 mt-1">
                One-tap face-to-face chat
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Section 4: Exercise & Wellness + Food & Allergy Assistance + Nearby Healthcare */}
      <section aria-label="Wellness, Food Assistance, and Nearby Healthcare">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Exercise & Wellness Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-xl font-extrabold flex items-center gap-2">
                <Dumbbell className="w-6 h-6 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>Exercise & Wellness</span>
              </h2>
              <p className="text-base text-slate-700 dark:text-slate-300">
                {userProfile?.mobilityLimitations
                  ? `Adapted for: ${userProfile.mobilityLimitations}`
                  : 'Guided illustrated stretches & calm breathing.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onOpenExercise}
                className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:text-slate-950 text-white font-bold text-base cursor-pointer whitespace-nowrap"
              >
                Quick Guided Exercise
              </button>
              <button
                type="button"
                onClick={() => onNavigate('wellness')}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-bold text-base cursor-pointer whitespace-nowrap"
              >
                Full Plan
              </button>
            </div>
          </div>

          {/* Food & Allergy Assistance Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-xl font-extrabold flex items-center gap-2">
                <Apple className="w-6 h-6 text-sky-700 dark:text-amber-300" aria-hidden="true" />
                <span>Food & Allergy Assistance</span>
              </h2>
              <p className="text-base text-slate-700 dark:text-slate-300">
                {userProfile?.allergies
                  ? `Filtering out: ${userProfile.allergies}`
                  : 'No allergies entered yet. Add your food allergies for tailored meal safety notes.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                userProfile?.allergies ? onNavigate('wellness') : onNavigate('profile')
              }
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-bold text-base cursor-pointer whitespace-nowrap"
            >
              {userProfile?.allergies
                ? 'View Safe Food Suggestions'
                : 'Add Allergies in Profile'}
            </button>
          </div>

          {/* My Hospitals & Nearby Healthcare Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-xl font-extrabold flex items-center gap-2">
                <Navigation className="w-6 h-6 text-indigo-700 dark:text-indigo-300" aria-hidden="true" />
                <span>Nearby Healthcare</span>
              </h2>
              {firstSavedHospital ? (
                <p className="text-base text-slate-700 dark:text-slate-300">
                  Saved: <strong>{firstSavedHospital.name}</strong> ({firstSavedHospital.phone})
                </p>
              ) : (
                <p className="text-base text-slate-700 dark:text-slate-300">
                  Find hospitals, urgent care, or pharmacies near you in Maps.
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              {firstSavedHospital ? (
                <a
                  href={buildDirectionsUrl(
                    firstSavedHospital.address,
                    userProfile?.homeAddress
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-base flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Navigation className="w-4 h-4" aria-hidden="true" />
                  <span>Directions</span>
                </a>
              ) : (
                <a
                  href={buildNearbySearchUrl('hospitals', userProfile?.homeAddress)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold text-base flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Hospital className="w-4 h-4" aria-hidden="true" />
                  <span>Find Nearby Hospitals</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => onNavigate('hospitals')}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-bold text-base cursor-pointer whitespace-nowrap"
              >
                Manage Hospitals
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Emergency Assistance & Emergency Contacts */}
      <section aria-label="Emergency Assistance and Contacts">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">
              Emergency Contacts & Emergency Assistance
            </h2>
            <p className="text-base text-slate-700 dark:text-slate-300">
              Designate a primary emergency contact and access instant assistance.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddContact(true)}
            className="min-h-[48px] px-4 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-bold text-base flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            <span>Add Emergency Contact</span>
          </button>
        </div>

        {/* Dedicated Emergency Assistance Strip (Confirmation-gated!) */}
        <div className="mb-5 p-5 rounded-2xl bg-red-50 dark:bg-red-950/60 border-2 border-red-700 dark:border-red-500 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-red-700 text-white flex items-center justify-center shrink-0">
              <ShieldAlert className="w-8 h-8" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-red-950 dark:text-red-100">
                Emergency Services (<span className="font-mono-nums">{emergencyNumber}</span>)
              </h3>
              <p className="text-base text-red-900 dark:text-red-200">
                Confirmation required before calling <span aria-hidden="true">·</span> Available 24/7
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setDraftEmergencyNum(emergencyNumber);
                setEmergencyNumError(null);
                setShowEditEmergencyNum(true);
              }}
              className="min-h-[52px] px-4 py-3 rounded-xl bg-white hover:bg-red-100 dark:bg-slate-900 border-2 border-red-700 dark:border-red-400 text-red-900 dark:text-red-200 font-bold text-base flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Pencil className="w-4 h-4" aria-hidden="true" />
              <span>Edit Number</span>
            </button>

            {!confirmingEmergencyCall ? (
              <button
                type="button"
                onClick={() => setConfirmingEmergencyCall(true)}
                className="min-h-[52px] px-5 py-3 rounded-xl bg-red-700 hover:bg-red-800 text-white font-extrabold text-base whitespace-nowrap cursor-pointer"
              >
                Call {emergencyNumber}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <a
                  href={`tel:${emergencyNumber.replace(/[^\d+]/g, '')}`}
                  onClick={() => {
                    handlePhoneCall('Emergency Services', emergencyNumber);
                    setConfirmingEmergencyCall(false);
                  }}
                  className="min-h-[52px] px-5 py-3 rounded-xl bg-red-800 hover:bg-red-900 text-white font-extrabold text-base flex items-center gap-2 whitespace-nowrap"
                >
                  <PhoneCall className="w-5 h-5" aria-hidden="true" />
                  <span>Confirm Call {emergencyNumber}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setConfirmingEmergencyCall(false)}
                  className="min-h-[52px] px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 font-bold text-base cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onOpenHelp}
              className="min-h-[52px] px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-950 text-white font-extrabold text-base whitespace-nowrap cursor-pointer"
            >
              Open Instant Help
            </button>
          </div>
        </div>

        {/* Contact List or Empty State */}
        {sortedContacts.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 text-center space-y-4">
            <h3 className="text-2xl font-extrabold">
              No emergency contacts added yet
            </h3>
            <p className="text-base text-slate-700 dark:text-slate-300 max-w-xl mx-auto">
              Add a family member, neighbor, or doctor so you can reach them with one tap anytime.
            </p>
            <button
              type="button"
              onClick={() => setShowAddContact(true)}
              className="min-h-[52px] px-6 py-3 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-extrabold text-base inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-5 h-5" aria-hidden="true" />
              <span>Add Emergency Contact</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {sortedContacts.map((contact) => (
              <div
                key={contact.id}
                className={`p-6 rounded-2xl bg-white dark:bg-slate-900 flex flex-col justify-between gap-5 ${
                  contact.isPrimaryEmergency
                    ? 'border-2 border-sky-700 dark:border-amber-400'
                    : 'border border-slate-300 dark:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-4 min-w-0">
                    <AvatarPortrait
                      variant={contact.avatarVariant}
                      name={contact.name}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-sky-800 dark:text-amber-300 flex items-center gap-1.5">
                        {contact.isPrimaryEmergency && (
                          <Star className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {contact.isPrimaryEmergency
                            ? `Primary Emergency Contact · ${contact.relationship}`
                            : contact.relationship}
                        </span>
                      </p>
                      <h3 className="text-xl font-extrabold truncate mt-0.5">
                        {contact.name}
                      </h3>
                      <p className="text-base font-mono-nums font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                        {contact.phone}
                      </p>
                      {contact.altPhone && (
                        <p className="text-sm font-mono-nums text-slate-600 dark:text-slate-300">
                          Alt: {contact.altPhone}
                        </p>
                      )}
                      {contact.notes && (
                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                          {contact.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setEditingContact(contact)}
                    aria-label={`Edit ${contact.name}`}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-bold text-sm flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                  <a
                    href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}
                    onClick={() => handlePhoneCall(contact.name, contact.phone)}
                    className="flex-1 min-h-[52px] px-4 py-3 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-bold text-base flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <PhoneCall className="w-5 h-5" aria-hidden="true" />
                    <span>Call</span>
                  </a>

                  {contact.altPhone && (
                    <a
                      href={`tel:${contact.altPhone.replace(/[^\d+]/g, '')}`}
                      onClick={() => handlePhoneCall(contact.name, contact.altPhone)}
                      className="min-h-[52px] px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-bold text-base flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <PhoneCall className="w-4 h-4" aria-hidden="true" />
                      <span>Alt Phone</span>
                    </a>
                  )}

                  {contact.supportsVideoCall && (
                    <button
                      type="button"
                      onClick={() => onStartVideoCall(contact.id)}
                      className="flex-1 min-h-[52px] px-4 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-base flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <Video className="w-5 h-5" aria-hidden="true" />
                      <span>Video Call</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Edit Emergency Services Number Modal */}
      {showEditEmergencyNum && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-emergency-num-title"
        >
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border-2 border-red-700 dark:border-red-500 rounded-2xl p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
              <h3 id="edit-emergency-num-title" className="text-2xl font-extrabold">
                Edit Emergency Number
              </h3>
              <button
                type="button"
                onClick={() => setShowEditEmergencyNum(false)}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEmergencyNum} className="mt-5 space-y-4">
              {emergencyNumError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 dark:bg-red-950 border border-red-600 text-red-900 dark:text-red-200 font-bold text-sm"
                >
                  {emergencyNumError}
                </div>
              )}
              <div>
                <label
                  htmlFor="home-emergency-num-input"
                  className="block text-base font-bold mb-1"
                >
                  Emergency Dispatch Number
                </label>
                <input
                  id="home-emergency-num-input"
                  type="tel"
                  required
                  value={draftEmergencyNum}
                  onChange={(e) => setDraftEmergencyNum(e.target.value)}
                  placeholder="e.g., 911 or 112"
                  className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-lg font-mono-nums font-bold"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditEmergencyNum(false)}
                  className="min-h-[48px] px-5 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-base cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEmergencyNum}
                  className="min-h-[48px] px-6 rounded-xl bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white font-bold text-base cursor-pointer"
                >
                  {isSavingEmergencyNum ? 'Saving...' : 'Save Number'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Contact Modal */}
      {editingContact && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-contact-title"
        >
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 rounded-2xl p-6 my-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
              <h3 id="edit-contact-title" className="text-2xl font-extrabold">
                Edit Emergency Contact
              </h3>
              <button
                type="button"
                onClick={() => setEditingContact(null)}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEditedContact} className="mt-5 space-y-4">
              <div>
                <label className="block text-base font-bold mb-1">
                  Contact Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingContact.name}
                  onChange={(e) =>
                    setEditingContact({ ...editingContact, name: e.target.value })
                  }
                  className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                />
              </div>
              <div>
                <label className="block text-base font-bold mb-1">
                  Relationship
                </label>
                <input
                  type="text"
                  value={editingContact.relationship}
                  onChange={(e) =>
                    setEditingContact({
                      ...editingContact,
                      relationship: e.target.value,
                    })
                  }
                  className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-base font-bold mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={editingContact.phone}
                    onChange={(e) =>
                      setEditingContact({ ...editingContact, phone: e.target.value })
                    }
                    className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-mono-nums"
                  />
                </div>
                <div>
                  <label className="block text-base font-bold mb-1">
                    Alternative Phone (optional)
                  </label>
                  <input
                    type="tel"
                    value={editingContact.altPhone}
                    onChange={(e) =>
                      setEditingContact({
                        ...editingContact,
                        altPhone: e.target.value,
                      })
                    }
                    className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-mono-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-base font-bold mb-1">
                  Notes (optional)
                </label>
                <input
                  type="text"
                  value={editingContact.notes}
                  onChange={(e) =>
                    setEditingContact({ ...editingContact, notes: e.target.value })
                  }
                  className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                />
              </div>
              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-3 min-h-[44px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingContact.isPrimaryEmergency}
                    onChange={(e) =>
                      setEditingContact({
                        ...editingContact,
                        isPrimaryEmergency: e.target.checked,
                      })
                    }
                    className="w-5 h-5"
                  />
                  <span className="text-base font-bold">
                    Primary Emergency Contact
                  </span>
                </label>
                <label className="flex items-center gap-3 min-h-[44px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingContact.supportsVideoCall}
                    onChange={(e) =>
                      setEditingContact({
                        ...editingContact,
                        supportsVideoCall: e.target.checked,
                      })
                    }
                    className="w-5 h-5"
                  />
                  <span className="text-base font-bold">
                    Include in Video Call contacts
                  </span>
                </label>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteContact(editingContact.id);
                    setEditingContact(null);
                  }}
                  className="min-h-[48px] px-4 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 font-bold text-base flex items-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>Delete</span>
                </button>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingContact(null)}
                    className="min-h-[48px] px-5 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-base cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[48px] px-6 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-bold text-base cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Contact Modal */}
      {showAddContact && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-contact-title"
        >
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 rounded-2xl p-6 my-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
              <h3 id="add-contact-title" className="text-2xl font-extrabold">
                Add Emergency Contact
              </h3>
              <button
                type="button"
                onClick={() => setShowAddContact(false)}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateContact} className="mt-5 space-y-4">
              <div>
                <label className="block text-base font-bold mb-1">
                  Contact Name *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Robert Miller"
                  className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-base font-bold mb-1">
                    Relationship
                  </label>
                  <input
                    type="text"
                    value={newRelation}
                    onChange={(e) => setNewRelation(e.target.value)}
                    placeholder="e.g., Daughter, Neighbor"
                    className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                  />
                </div>
                <div>
                  <label className="block text-base font-bold mb-1">
                    Contact Icon Role
                  </label>
                  <select
                    value={newAvatar}
                    onChange={(e) =>
                      setNewAvatar(
                        e.target.value as EmergencyContact['avatarVariant']
                      )
                    }
                    className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-semibold"
                  >
                    <option value="daughter">Family (Daughter/Relative)</option>
                    <option value="son">Family (Son/Relative)</option>
                    <option value="doctor">Doctor</option>
                    <option value="caregiver">Caregiver / Neighbor</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-base font-bold mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="(555) 123-4567"
                    className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-mono-nums"
                  />
                </div>
                <div>
                  <label className="block text-base font-bold mb-1">
                    Alternative Phone (optional)
                  </label>
                  <input
                    type="tel"
                    value={newAltPhone}
                    onChange={(e) => setNewAltPhone(e.target.value)}
                    placeholder="Optional backup number"
                    className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base font-mono-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-base font-bold mb-1">
                  Notes (optional)
                </label>
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="e.g., Has spare house key"
                  className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-base"
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-3 min-h-[44px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newIsPrimary}
                    onChange={(e) => setNewIsPrimary(e.target.checked)}
                    className="w-5 h-5"
                  />
                  <span className="text-base font-bold">
                    Designate as Primary Emergency Contact
                  </span>
                </label>
                <label className="flex items-center gap-3 min-h-[44px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newSupportsVideo}
                    onChange={(e) => setNewSupportsVideo(e.target.checked)}
                    className="w-5 h-5"
                  />
                  <span className="text-base font-bold">
                    Include in Video Call contacts
                  </span>
                </label>
              </div>
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddContact(false)}
                  className="min-h-[48px] px-5 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold text-base cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[48px] px-6 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-bold text-base cursor-pointer"
                >
                  Save Contact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
