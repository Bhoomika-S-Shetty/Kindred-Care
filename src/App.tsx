
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { DEFAULT_ACCESSIBILITY } from './data/initialData';
import { auth, googleProvider } from './firebase';
import {
  addEmergencyContactInDb,
  addHospitalInDb,
  addMedicationInDb,
  clearLegacyBrowserCareStorage,
  deleteEmergencyContactInDb,
  deleteHospitalInDb,
  deleteMedicationInDb,
  deleteUserProfileInDb,
  ensureUserAccount,
  removeMedicationLogInDb,
  savePersonalizedGuidanceInDb,
  saveUserProfileInDb,
  subscribeToUserCareData,
  toggleExerciseCompleteInDb,
  toggleMedicationReminderInDb,
  updateAccessibilityInDb,
  updateEmergencyContactInDb,
  updateEmergencyNumberInDb,
  updateHospitalInDb,
  updateMedicationInDb,
  updateRemindersEnabledInDb,
  upsertMedicationLogInDb,
  UserRole,
} from './services/careStore';
import { parseVoiceViaBackend } from './services/backendApi';
import {
  AccessibilitySettings,
  ActiveMedicationAlarm,
  AppView,
  EmergencyContact,
  HospitalFacility,
  Medication,
  MedicationLog,
  PersonalizedAiGuidance,
  UserProfile,
} from './types/care';
import {
  getLocalDateKey,
  getLocalTime24,
  getScheduledDosesForDate,
  isMedicationScheduledOnDate,
} from './utils/medicationSchedule';
import {
  formatTime12h,
  getSpeechRecognitionConstructor,
  parseVoiceCommand,
  playMedicationChime,
  speakText,
  SpeechRecognitionLike,
} from './utils/speech';
import { AuthSignInView } from './components/AuthSignInView';
import { TopBar } from './components/TopBar';
import { HomeDashboard } from './components/HomeDashboard';
import { ProfileSection } from './components/ProfileSection';
import { MedicationManager } from './components/MedicationManager';
import { WellnessAndFoodSection } from './components/WellnessAndFoodSection';
import { VideoCallView } from './components/VideoCallView';
import { HospitalDirectory } from './components/HospitalDirectory';
import { InstantHelpButton } from './components/InstantHelpButton';
import { InstantHelpModal } from './components/InstantHelpModal';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import { ExerciseButton } from './components/ExerciseButton';
import { ExerciseModal } from './components/ExerciseModal';
import { MedicationAlarmModal } from './components/MedicationAlarmModal';

function getBrowserNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [accountRole, setAccountRole] = useState<UserRole | null>(null);
  const requestedRoleRef = useRef<UserRole | null>(null);

  const [activeView, setActiveView] = useState<AppView>('home');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [displayName, setDisplayName] = useState<string>('Care Member');
  const [medications, setMedications] = useState<Medication[]>([]);
  const [medicationLogs, setMedicationLogs] = useState<MedicationLog[]>([]);
  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(true);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [emergencyNumber, setEmergencyNumber] = useState<string>('911');
  const [hospitals, setHospitals] = useState<HospitalFacility[]>([]);
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);
  const [aiGuidance, setAiGuidance] = useState<PersonalizedAiGuidance | null>(null);
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(
    DEFAULT_ACCESSIBILITY
  );

  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => getBrowserNotificationPermission());

  const [activeAlarm, setActiveAlarm] = useState<ActiveMedicationAlarm | null>(
    null
  );

  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isExerciseOpen, setIsExerciseOpen] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [lastTranscript, setLastTranscript] = useState('');
  const [lastReply, setLastReply] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const [pendingVideoContactId, setPendingVideoContactId] = useState<
    string | null
  >(null);

  const [pendingEditMedicationId, setPendingEditMedicationId] = useState<
    string | null
  >(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const triggeredDoseKeysRef = useRef<Set<string>>(new Set());
  const activeUidRef = useRef<string | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const resetAllUserState = useCallback(() => {
    setAccountRole(null);
    setActiveView('home');
    setUserProfile(null);
    setDisplayName('Care Member');
    setMedications([]);
    setMedicationLogs([]);
    setRemindersEnabled(true);
    setContacts([]);
    setEmergencyNumber('911');
    setHospitals([]);
    setCompletedExercises([]);
    setAiGuidance(null);
    setAccessibility(DEFAULT_ACCESSIBILITY);
    setActiveAlarm(null);
    setIsHelpOpen(false);
    setIsExerciseOpen(false);
    setIsVoiceOpen(false);
    setLastTranscript('');
    setLastReply('');
    setVoiceError(null);
    setPendingVideoContactId(null);
    setPendingEditMedicationId(null);
    triggeredDoseKeysRef.current.clear();
    clearLegacyBrowserCareStorage();
  }, []);

  // Firebase authentication listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      const prevUid = activeUidRef.current;
      const nextUid = nextUser?.uid ?? null;

      if (prevUid !== nextUid) {
        resetAllUserState();
        activeUidRef.current = nextUid;
      }

      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setAccountRole(null);
        requestedRoleRef.current = null;
        setDataLoading(false);
      }
    });

    return () => unsubscribe();
  }, [resetAllUserState]);

  // Connect the account and subscribe to senior care data only
  useEffect(() => {
    if (!authReady || !user) return;

    let cancelled = false;
    let unsubscribeData: (() => void) | null = null;

    setDataLoading(true);

    async function connectUserStore(activeUser: User) {
      try {
        const requestedRole = requestedRoleRef.current ?? 'senior';

        const resolvedRole = await ensureUserAccount(
          activeUser,
          requestedRole
        );

        if (cancelled) return;

        setAccountRole(resolvedRole);
        requestedRoleRef.current = null;

        // Caregiver accounts do not subscribe to senior care data.
        if (resolvedRole === 'caregiver') {
          setDataLoading(false);
          return;
        }

        unsubscribeData = subscribeToUserCareData(
          activeUser.uid,
          activeUser.email || '',
          {
            onUserAccount: ({
              emergencyNumber: num,
              remindersEnabled: remEnabled,
              accessibility: acc,
              displayName: name,
            }) => {
              setEmergencyNumber(num);
              setRemindersEnabled(remEnabled);
              setAccessibility(acc);
              setDisplayName(name);
            },

            onUserProfile: (profile) => setUserProfile(profile),
            onMedications: (meds) => setMedications(meds),
            onMedicationLogs: (logs) => setMedicationLogs(logs),
            onContacts: (list) => setContacts(list),
            onHospitals: (list) => setHospitals(list),
            onCompletedExercises: (ids) => setCompletedExercises(ids),
            onAiGuidance: (guidance) => setAiGuidance(guidance),
            onInitialLoadComplete: () => setDataLoading(false),
          }
        );
      } catch (err) {
        if (!cancelled) {
          setDataLoading(false);
          setFatalError(
            err instanceof Error ? err : new Error(String(err))
          );
        }
      }
    }

    void connectUserStore(user);

    return () => {
      cancelled = true;

      if (unsubscribeData) {
        unsubscribeData();
      }
    };
  }, [authReady, user]);

  // Sync High Contrast & Text Size classes onto <html>
  useEffect(() => {
    const root = document.documentElement;

    if (accessibility.highContrast) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    root.classList.remove('text-large', 'text-xlarge');

    if (accessibility.textScale === 'large') {
      root.classList.add('text-large');
    } else if (accessibility.textScale === 'xlarge') {
      root.classList.add('text-xlarge');
    }
  }, [accessibility]);

  const fireMedicationNotification = useCallback(
    (med: Medication, scheduledDate: string, scheduledTime: string) => {
      setActiveAlarm({ medication: med, scheduledDate, scheduledTime });

      playMedicationChime();

      speakText(
        `It's time for your scheduled medication: ${med.name}, ${med.dosage}. ${med.instructions}`,
        true
      );

      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        try {
          new Notification('Medication Reminder — Kindred Care', {
            body: `It's time for your scheduled medication: ${med.name} (${med.dosage}) at ${formatTime12h(
              scheduledTime
            )}.`,
            tag: `${med.id}-${scheduledDate}-${scheduledTime}`,
          });
        } catch {
          // Ignore browser Notification restrictions in embedded iframes
        }
      }
    },
    []
  );

  // Scheduled Medication Alarm & Notification Engine
  useEffect(() => {
    if (
      !user ||
      accountRole !== 'senior' ||
      dataLoading ||
      !remindersEnabled
    ) {
      return;
    }

    const evaluateSchedule = () => {
      if (activeAlarm) return;

      const now = new Date();
      const todayKey = getLocalDateKey(now);
      const currentHHMM = getLocalTime24(now);
      const [curH, curM] = currentHHMM.split(':').map(Number);
      const currentTotalMin = curH * 60 + curM;

      const logMap = new Map<string, MedicationLog>();

      for (const log of medicationLogs) {
        if (log.scheduledDate === todayKey) {
          logMap.set(`${log.medicationId}::${log.scheduledTime}`, log);
        }
      }

      for (const med of medications) {
        if (!med.remindersEnabled) continue;
        if (!isMedicationScheduledOnDate(med, todayKey, now)) continue;

        for (const schedTime of med.times) {
          const doseKey = `${med.id}::${todayKey}::${schedTime}`;
          const log = logMap.get(`${med.id}::${schedTime}`);

          if (log?.status === 'taken' || log?.status === 'skipped') {
            continue;
          }

          if (log?.status === 'snoozed' && log.snoozedUntil) {
            const snoozeTarget = Date.parse(log.snoozedUntil);
            const snoozeTriggerKey = `${doseKey}::snoozed::${log.snoozedUntil}`;

            if (
              Number.isFinite(snoozeTarget) &&
              Date.now() >= snoozeTarget &&
              !triggeredDoseKeysRef.current.has(snoozeTriggerKey)
            ) {
              triggeredDoseKeysRef.current.add(snoozeTriggerKey);
              fireMedicationNotification(med, todayKey, schedTime);
              return;
            }

            continue;
          }

          const [sH, sM] = schedTime.split(':').map(Number);
          const schedTotalMin = sH * 60 + sM;
          const diffMin = currentTotalMin - schedTotalMin;

          if (
            diffMin >= 0 &&
            diffMin <= 15 &&
            !triggeredDoseKeysRef.current.has(doseKey)
          ) {
            triggeredDoseKeysRef.current.add(doseKey);
            fireMedicationNotification(med, todayKey, schedTime);
            return;
          }
        }
      }
    };

    evaluateSchedule();

    const timer = window.setInterval(evaluateSchedule, 15000);

    return () => window.clearInterval(timer);
  }, [
    accountRole,
    activeAlarm,
    dataLoading,
    fireMedicationNotification,
    medicationLogs,
    medications,
    remindersEnabled,
    user,
  ]);

  const handleRequestNotificationPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationPermission('unsupported');
      return;
    }

    try {
      const result = await Notification.requestPermission();
      setNotificationPermission(result);
    } catch {
      setNotificationPermission(getBrowserNotificationPermission());
    }
  };

  // Google sign-in with selected account role
  const handleSignIn = async (role: UserRole) => {
    setAuthError(null);
    setIsSigningIn(true);

    requestedRoleRef.current = role;

    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      requestedRoleRef.current = null;

      const msg =
        error instanceof Error &&
        error.message.includes('popup-closed-by-user')
          ? 'Sign-in window was closed before completing. Please tap Sign In with Google again.'
          : 'Unable to complete Google sign-in. Please allow pop-ups and try again.';

      setAuthError(msg);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    requestedRoleRef.current = null;
    await signOut(auth);
    resetAllUserState();
  };

  const runDbAction = useCallback((fn: () => Promise<void>) => {
    void fn().catch((err) => {
      setFatalError(err instanceof Error ? err : new Error(String(err)));
    });
  }, []);

  const handleUpdateAccessibility = useCallback(
    (next: Partial<AccessibilitySettings>) => {
      const merged = { ...accessibility, ...next };

      setAccessibility(merged);

      if (user) {
        runDbAction(() => updateAccessibilityInDb(user.uid, merged));
      }
    },
    [accessibility, runDbAction, user]
  );

  const handleMarkDoseTaken = useCallback(
    (med: Medication, scheduledDate: string, scheduledTime: string) => {
      if (!user) return;

      speakText(`Marked ${med.name} as taken.`, accessibility.spokenFeedback);

      runDbAction(() =>
        upsertMedicationLogInDb(user.uid, {
          medication: med,
          scheduledDate,
          scheduledTime,
          status: 'taken',
        })
      );
    },
    [accessibility.spokenFeedback, runDbAction, user]
  );

  const handleUndoDoseLog = useCallback(
    (medicationId: string, scheduledDate: string, scheduledTime: string) => {
      if (!user) return;

      runDbAction(() =>
        removeMedicationLogInDb(
          user.uid,
          medicationId,
          scheduledDate,
          scheduledTime
        )
      );
    },
    [runDbAction, user]
  );

  const handleAlarmTaken = (alarm: ActiveMedicationAlarm) => {
    handleMarkDoseTaken(
      alarm.medication,
      alarm.scheduledDate,
      alarm.scheduledTime
    );

    setActiveAlarm(null);
  };

  const handleAlarmSnooze = (
    alarm: ActiveMedicationAlarm,
    minutes = 10
  ) => {
    if (!user) {
      setActiveAlarm(null);
      return;
    }

    const snoozedUntil = new Date(
      Date.now() + minutes * 60 * 1000
    ).toISOString();

    speakText(
      `Okay, I will remind you again in ${minutes} minutes.`,
      accessibility.spokenFeedback
    );

    setActiveAlarm(null);

    runDbAction(() =>
      upsertMedicationLogInDb(user.uid, {
        medication: alarm.medication,
        scheduledDate: alarm.scheduledDate,
        scheduledTime: alarm.scheduledTime,
        status: 'snoozed',
        snoozedUntil,
      })
    );
  };

  const handleAddMedication = (med: Omit<Medication, 'id'>) => {
    if (!user) return;
    runDbAction(() => addMedicationInDb(user.uid, med));
  };

  const handleUpdateMedication = (med: Medication) => {
    if (!user) return;
    runDbAction(() => updateMedicationInDb(user.uid, med));
  };

  const handleToggleMedicationReminder = (
    medId: string,
    nextEnabled: boolean
  ) => {
    if (!user) return;

    runDbAction(() =>
      toggleMedicationReminderInDb(user.uid, medId, nextEnabled)
    );
  };

  const handleDeleteMedication = (id: string) => {
    if (!user) return;
    runDbAction(() => deleteMedicationInDb(user.uid, id));
  };

  const handleToggleGlobalReminders = (enabled: boolean) => {
    if (!user) return;

    setRemindersEnabled(enabled);
    runDbAction(() => updateRemindersEnabledInDb(user.uid, enabled));
  };

  const handleAddContact = (contact: Omit<EmergencyContact, 'id'>) => {
    if (!user) return;

    runDbAction(() => addEmergencyContactInDb(user.uid, contact, contacts));
  };

  const handleUpdateContact = (updated: EmergencyContact) => {
    if (!user) return;

    runDbAction(() => updateEmergencyContactInDb(user.uid, updated, contacts));
  };

  const handleDeleteContact = (id: string) => {
    if (!user) return;
    runDbAction(() => deleteEmergencyContactInDb(user.uid, id));
  };

  const handleAddHospital = (facility: Omit<HospitalFacility, 'id'>) => {
    if (!user) return;
    runDbAction(() => addHospitalInDb(user.uid, facility));
  };

  const handleUpdateHospital = (updated: HospitalFacility) => {
    if (!user) return;
    runDbAction(() => updateHospitalInDb(user.uid, updated));
  };

  const handleDeleteHospital = (id: string) => {
    if (!user) return;
    runDbAction(() => deleteHospitalInDb(user.uid, id));
  };

  const handleUpdateEmergencyNumber = async (num: string): Promise<void> => {
    if (!user) return;

    const prev = emergencyNumber;
    setEmergencyNumber(num);

    try {
      await updateEmergencyNumberInDb(user.uid, num);
    } catch (error) {
      setEmergencyNumber(prev);
      throw error;
    }
  };

  const handleSaveUserProfile = async (profile: UserProfile) => {
    if (!user) return;
    await saveUserProfileInDb(user.uid, profile);
  };

  const handleDeleteUserProfile = async () => {
    if (!user) return;
    await deleteUserProfileInDb(user.uid);
  };

  const handleToggleExerciseComplete = (id: string) => {
    if (!user) return;

    runDbAction(() =>
      toggleExerciseCompleteInDb(user.uid, id, completedExercises)
    );
  };

  const handleSaveAiGuidance = async (guidance: PersonalizedAiGuidance) => {
    if (!user) return;
    await savePersonalizedGuidanceInDb(user.uid, guidance);
  };

  const handleStartVideoCall = useCallback((contactId: string) => {
    setPendingVideoContactId(contactId);
    setActiveView('videocall');
  }, []);

  const executeVoiceCommand = useCallback(
    async (transcript: string) => {
      setLastTranscript(transcript);

      const backendAction = await parseVoiceViaBackend(transcript, contacts);
      const action = backendAction ?? parseVoiceCommand(transcript);

      setLastReply(action.reply);
      speakText(action.reply, true);

      switch (action.type) {
        case 'navigate':
          setActiveView(action.view);
          setIsVoiceOpen(false);
          break;

        case 'help':
          setIsVoiceOpen(false);
          setIsHelpOpen(true);
          break;

        case 'exercise':
          setIsVoiceOpen(false);
          setIsExerciseOpen(true);
          break;

        case 'call_contact': {
          const explicitId =
            'contactId' in action && typeof action.contactId === 'string'
              ? action.contactId
              : null;

          const match =
            (explicitId && contacts.find((c) => c.id === explicitId)) ||
            contacts.find((c) =>
              c.name.toLowerCase().includes(action.query)
            );

          if (match) {
            setIsVoiceOpen(false);
            handleStartVideoCall(match.id);
          }

          break;
        }

        case 'read_medications': {
          const doses = getScheduledDosesForDate(
            medications,
            medicationLogs
          ).filter((d) => !d.isTaken);

          const spoken =
            medications.length === 0
              ? 'You have not added any medications yet.'
              : doses.length === 0
                ? 'You have taken all of your scheduled medications today.'
                : `You have ${doses.length} doses remaining today: ` +
                  doses
                    .map(
                      (d) =>
                        `${d.med.name} at ${formatTime12h(d.scheduledTime)}`
                    )
                    .join(', ');

          setLastReply(spoken);
          speakText(spoken, true);
          break;
        }

        case 'take_next_medication': {
          const next = getScheduledDosesForDate(
            medications,
            medicationLogs
          ).find((d) => !d.isTaken);

          if (next) {
            handleMarkDoseTaken(
              next.med,
              next.scheduledDate,
              next.scheduledTime
            );

            const msg = `Marked ${next.med.name} (${next.med.dosage}) as taken.`;

            setLastReply(msg);
            speakText(msg, true);
          } else {
            const msg =
              medications.length === 0
                ? 'You have no medications scheduled.'
                : 'All medications for today are already marked as taken.';

            setLastReply(msg);
            speakText(msg, true);
          }

          break;
        }

        case 'toggle_contrast':
          handleUpdateAccessibility({
            highContrast: !accessibility.highContrast,
          });
          break;

        case 'increase_text':
          handleUpdateAccessibility({
            textScale:
              accessibility.textScale === 'standard' ? 'large' : 'xlarge',
          });
          break;

        default:
          break;
      }
    },
    [
      accessibility.highContrast,
      accessibility.textScale,
      contacts,
      handleMarkDoseTaken,
      handleStartVideoCall,
      handleUpdateAccessibility,
      medicationLogs,
      medications,
    ]
  );

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }

      recognitionRef.current = null;
    }

    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    setVoiceError(null);

    const SpeechRec = getSpeechRecognitionConstructor();

    if (!SpeechRec) {
      setVoiceError(
        'Microphone voice recognition is not supported in this browser. You can tap any command below or type it.'
      );
      return;
    }

    try {
      stopListening();

      const rec = new SpeechRec();

      rec.lang = 'en-US';
      rec.continuous = false;
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        const result = event.results[0]?.[0]?.transcript;

        if (result) {
          void executeVoiceCommand(result);
        }

        setIsListening(false);
      };

      rec.onerror = (event) => {
        setIsListening(false);

        if (event.error === 'not-allowed') {
          setVoiceError(
            'Microphone permission was denied. You can still tap any quick command below.'
          );
        } else {
          setVoiceError(
            'Could not hear clearly. Please try again or tap a quick command below.'
          );
        }
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
      rec.start();
      setIsListening(true);
    } catch {
      setIsListening(false);

      setVoiceError(
        'Unable to start microphone. Tap any quick command below instead.'
      );
    }
  }, [executeVoiceCommand, stopListening]);

  const handleOpenVoice = () => {
    setIsVoiceOpen(true);

    if (getSpeechRecognitionConstructor()) {
      startListening();
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-white flex items-center justify-center p-6">
        <p className="text-xl font-extrabold">Loading Kindred Care...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthSignInView
        onSignIn={handleSignIn}
        isSigningIn={isSigningIn}
        authError={authError}
      />
    );
  }

  if (dataLoading || accountRole === null) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-white flex items-center justify-center p-6">
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 text-center space-y-2">
          <p className="text-2xl font-extrabold">
            Loading your personal care space...
          </p>

          <p className="text-base text-slate-600 dark:text-slate-300">
            Syncing account data for {user.email || 'your account'}.
          </p>
        </div>
      </div>
    );
  }

  // Separate caregiver landing page
  if (accountRole === 'caregiver') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-white">
        <header className="flex items-center justify-between px-6 py-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="text-2xl font-extrabold">Kindred Care</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Caregiver space
            </p>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="px-5 py-3 rounded-xl font-bold bg-slate-200 dark:bg-slate-800 hover:opacity-80"
          >
            Sign Out
          </button>
        </header>

        <main className="max-w-5xl mx-auto px-5 py-12">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-700 p-8 md:p-12">
            <div className="w-16 h-16 rounded-2xl bg-teal-100 dark:bg-teal-900 flex items-center justify-center mb-6">
              <span className="text-3xl">❤️</span>
            </div>

            <h2 className="text-3xl font-extrabold mb-3">
              Welcome, Caregiver!
            </h2>

            <p className="text-slate-600 dark:text-slate-300 text-lg leading-relaxed">
              Your caregiver account is ready. Soon, you will be able to
              connect with senior profiles, monitor their care activities,
              and support their daily wellbeing.
            </p>

            <div className="mt-8 p-6 rounded-2xl bg-slate-50 dark:bg-slate-800">
              <h3 className="font-bold text-lg mb-2">
                Senior profile connections
              </h3>

              <p className="text-slate-600 dark:text-slate-300">
                The senior invitation and approval system is the next
                feature to be implemented.
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const nearestHospital = hospitals[0];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-white transition-colors">
      <TopBar
        activeView={activeView}
        onNavigate={(view) => setActiveView(view)}
        onOpenVoice={handleOpenVoice}
        isListening={isListening}
        onSignOut={handleSignOut}
      />

      <main className="max-w-[1360px] mx-auto px-4 md:px-8 pt-8 pb-36 md:pb-24">
        {activeView === 'home' && (
          <HomeDashboard
            userEmail={user.email || ''}
            userDisplayName={displayName}
            userProfile={userProfile}
            medications={medications}
            medicationLogs={medicationLogs}
            remindersEnabled={remindersEnabled}
            contacts={contacts}
            hospitals={hospitals}
            emergencyNumber={emergencyNumber}
            completedExercises={completedExercises}
            accessibility={accessibility}
            onUpdateAccessibility={handleUpdateAccessibility}
            onNavigate={setActiveView}
            onMarkDoseTaken={handleMarkDoseTaken}
            onStartVideoCall={handleStartVideoCall}
            onOpenExercise={() => setIsExerciseOpen(true)}
            onOpenHelp={() => setIsHelpOpen(true)}
            onAddContact={handleAddContact}
            onUpdateContact={handleUpdateContact}
            onDeleteContact={handleDeleteContact}
            onUpdateEmergencyNumber={handleUpdateEmergencyNumber}
            onEditMedication={(med) => {
              setPendingEditMedicationId(med.id);
              setActiveView('medications');
            }}
          />
        )}

        {activeView === 'profile' && (
          <ProfileSection
            userEmail={user.email || ''}
            userProfile={userProfile}
            onSaveProfile={handleSaveUserProfile}
            onDeleteProfile={handleDeleteUserProfile}
            onNavigateWellness={() => setActiveView('wellness')}
          />
        )}

        {activeView === 'medications' && (
          <MedicationManager
            medications={medications}
            medicationLogs={medicationLogs}
            remindersEnabled={remindersEnabled}
            notificationPermission={notificationPermission}
            onRequestNotificationPermission={() =>
              void handleRequestNotificationPermission()
            }
            onToggleGlobalReminders={handleToggleGlobalReminders}
            onMarkDoseTaken={handleMarkDoseTaken}
            onUndoDoseLog={handleUndoDoseLog}
            onAddMedication={handleAddMedication}
            onUpdateMedication={handleUpdateMedication}
            onToggleMedicationReminder={handleToggleMedicationReminder}
            onDeleteMedication={handleDeleteMedication}
            onTriggerTestAlarm={(alarm) =>
              fireMedicationNotification(
                alarm.medication,
                alarm.scheduledDate,
                alarm.scheduledTime
              )
            }
            initialEditMedicationId={pendingEditMedicationId}
            onClearInitialEditMedication={() =>
              setPendingEditMedicationId(null)
            }
          />
        )}

        {activeView === 'wellness' && (
          <WellnessAndFoodSection
            userProfile={userProfile}
            completedExercises={completedExercises}
            aiGuidance={aiGuidance}
            onToggleExerciseComplete={handleToggleExerciseComplete}
            onSaveAiGuidance={handleSaveAiGuidance}
            onNavigateProfile={() => setActiveView('profile')}
          />
        )}

        {activeView === 'videocall' && (
          <VideoCallView
            contacts={contacts}
            initialContactId={pendingVideoContactId}
            onClearInitialContact={() => setPendingVideoContactId(null)}
            onNavigateHomeForContacts={() => setActiveView('home')}
          />
        )}

        {activeView === 'hospitals' && (
          <HospitalDirectory
            hospitals={hospitals}
            userHomeAddress={userProfile?.homeAddress || ''}
            onAddHospital={handleAddHospital}
            onUpdateHospital={handleUpdateHospital}
            onDeleteHospital={handleDeleteHospital}
          />
        )}

        <div className="sticky bottom-4 z-40 flex justify-center mt-6 mb-4">
          <ExerciseButton
            onClick={() => setIsExerciseOpen(true)}
            completedCount={completedExercises.length}
          />

          <InstantHelpButton
            onClick={() => setIsHelpOpen(true)}
          />
        </div>
      </main>

      <ExerciseModal
        isOpen={isExerciseOpen}
        onClose={() => setIsExerciseOpen(false)}
        userProfile={userProfile}
        completedIds={completedExercises}
        onToggleComplete={handleToggleExerciseComplete}
      />

      <InstantHelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        emergencyNumber={emergencyNumber}
        contacts={contacts}
        medications={medications}
        nearestHospital={nearestHospital}
        userProfile={userProfile}
        onStartVideoCall={handleStartVideoCall}
        onNavigateContacts={() => setActiveView('home')}
        onNavigateHospitals={() => setActiveView('hospitals')}
        onUpdateEmergencyNumber={handleUpdateEmergencyNumber}
      />

      <MedicationAlarmModal
        alarm={activeAlarm}
        onMarkTaken={handleAlarmTaken}
        onRemindLater={handleAlarmSnooze}
      />

      <VoiceAssistantModal
        isOpen={isVoiceOpen}
        isListening={isListening}
        lastTranscript={lastTranscript}
        lastReply={lastReply}
        voiceError={voiceError}
        onStartListening={startListening}
        onStopListening={stopListening}
        onExecuteCommand={(cmd) => void executeVoiceCommand(cmd)}
        onClose={() => {
          stopListening();
          setIsVoiceOpen(false);
        }}
      />
    </div>
  );
}

