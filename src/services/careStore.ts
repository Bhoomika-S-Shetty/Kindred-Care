import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
  runTransaction,
} from 'firebase/firestore';
import {
  createEmptyUserProfile,
  DEFAULT_ACCESSIBILITY,
} from '../data/initialData';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AccessibilitySettings,
  ActivityLevel,
  EmergencyContact,
  FacilityCategory,
  HospitalFacility,
  Medication,
  MedicationFrequency,
  MedicationLog,
  MedicationLogStatus,
  PersonalizedAiGuidance,
  UserProfile,
} from '../types/care';
import {
  buildDoseLogId,
  getLocalDateKey,
} from '../utils/medicationSchedule';

export type UserRole = 'senior' | 'caregiver';
export type ConnectionStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'revoked';

export interface CaregiverConnection {
  id: string;
  seniorId: string;
  caregiverId: string;
  seniorName: string;
  seniorEmail: string;
  caregiverName: string;
  caregiverEmail: string;
  status: ConnectionStatus;
}
const VALID_FREQUENCIES: MedicationFrequency[] = [
  'Once Daily',
  'Twice Daily',
  'Multiple Times Daily',
  'Specific Days',
];

const VALID_AVATARS: EmergencyContact['avatarVariant'][] = [
  'daughter',
  'son',
  'doctor',
  'caregiver',
];

const VALID_CATEGORIES: FacilityCategory[] = [
  'Hospital',
  'Clinic',
  'Emergency Room',
  'Urgent Care',
  'Pharmacy',
];

const VALID_ACTIVITY_LEVELS: ActivityLevel[] = [
  'Low',
  'Light',
  'Moderate',
];

const VALID_TEXT_SCALES: AccessibilitySettings['textScale'][] = [
  'standard',
  'large',
  'xlarge',
];

function sanitizeString(
  value: unknown,
  maxLength: number,
  fallback = ''
): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLength);
}

function sanitizeRequiredString(
  value: unknown,
  maxLength: number,
  fallback: string
): string {
  const cleaned = sanitizeString(value, maxLength, '');
  return cleaned.length > 0 ? cleaned : fallback.slice(0, maxLength);
}

function sanitizeTime24h(value: unknown): string {
  if (
    typeof value === 'string' &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
  ) {
    return value;
  }

  return '09:00';
}

function sanitizeTimesArray(times: unknown): string[] {
  if (!Array.isArray(times)) return ['09:00'];

  const cleaned = Array.from(
    new Set(
      times
        .map((t) => sanitizeTime24h(t))
        .filter((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t))
    )
  ).slice(0, 8);

  return cleaned.length > 0 ? cleaned.sort() : ['09:00'];
}

function sanitizeSpecificDays(days: unknown): string[] {
  if (!Array.isArray(days)) return [];

  return days
    .map((d) => sanitizeString(d, 10))
    .filter((d) => d.length >= 2)
    .slice(0, 7);
}

export function clearLegacyBrowserCareStorage(): void {
  if (typeof window === 'undefined') return;

  const legacyKeys = [
    'kindred_medications',
    'kindred_contacts',
    'kindred_hospitals',
    'kindred_medical_profile',
    'kindred_completed_exercises',
    'kindred_accessibility',
    'kindred_emergency_number',
  ];

  for (const k of legacyKeys) {
    try {
      window.localStorage.removeItem(k);
    } catch {
      // Ignore storage errors
    }
  }
}

export function sanitizeAccessibility(
  acc: Partial<AccessibilitySettings> | undefined
): AccessibilitySettings {
  return {
    highContrast: Boolean(acc?.highContrast),

    textScale: VALID_TEXT_SCALES.includes(
      acc?.textScale as AccessibilitySettings['textScale']
    )
      ? (acc?.textScale as AccessibilitySettings['textScale'])
      : DEFAULT_ACCESSIBILITY.textScale,

    spokenFeedback:
      typeof acc?.spokenFeedback === 'boolean'
        ? acc.spokenFeedback
        : DEFAULT_ACCESSIBILITY.spokenFeedback,
  };
}

/**
 * Ensures the authenticated user's root account document exists.
 *
 * New accounts receive the role selected during sign-in.
 * Existing accounts retain their previously saved role.
 * Legacy accounts without a role default to senior.
 *
 * Daily exercise progress is initialized only for senior accounts.
 */
export async function ensureUserAccount(
  user: User,
  requestedRole: UserRole = 'senior'
): Promise<UserRole> {
  clearLegacyBrowserCareStorage();

  const userId = user.uid;
  const userPath = `users/${userId}`;
  const userRef = doc(db, 'users', userId);

  let userSnap;

  try {
    userSnap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
    throw error;
  }

  const displayName = sanitizeRequiredString(
    user.displayName || user.email?.split('@')[0],
    120,
    'Care Member'
  );

  const email = sanitizeString(user.email, 160);

  let actualRole: UserRole;

  if (!userSnap.exists()) {
    actualRole = requestedRole;

    try {
      await setDoc(userRef, {
        ownerId: userId,
        email,
        displayName,
        role: actualRole,
        emergencyNumber: '911',
        remindersEnabled: true,
        accessibility: DEFAULT_ACCESSIBILITY,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userPath);
      throw error;
    }
  } else {
    const existingData = userSnap.data();

    // Never overwrite an existing account's role using the login selection.
    // Legacy accounts without a role are treated as senior accounts.
    actualRole =
      existingData.role === 'caregiver' ? 'caregiver' : 'senior';

    const needsMigration =
      'seeded' in existingData ||
      typeof existingData.email !== 'string' ||
      typeof existingData.remindersEnabled !== 'boolean' ||
      typeof existingData.emergencyNumber !== 'string' ||
      !existingData.emergencyNumber.trim() ||
      typeof existingData.displayName !== 'string' ||
      !existingData.displayName.trim() ||
      existingData.ownerId !== userId ||
      existingData.role !== actualRole ||
      !existingData.accessibility ||
      !existingData.createdAt;

    if (needsMigration) {
      try {
        await updateDoc(userRef, {
          ownerId: userId,
          email: sanitizeString(existingData.email, 160, email),
          displayName: sanitizeRequiredString(
            existingData.displayName,
            120,
            displayName
          ),
          role: actualRole,
          emergencyNumber: sanitizeRequiredString(
            existingData.emergencyNumber,
            30,
            '911'
          ),
          remindersEnabled:
            typeof existingData.remindersEnabled === 'boolean'
              ? existingData.remindersEnabled
              : true,
          accessibility: sanitizeAccessibility(
            existingData.accessibility
          ),
          ...('seeded' in existingData
            ? { seeded: deleteField() }
            : {}),
          ...(!existingData.createdAt
            ? { createdAt: serverTimestamp() }
            : {}),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, userPath);
        throw error;
      }
    }
  }

  // Only senior accounts need daily exercise progress.
  if (actualRole === 'senior') {
    const dateKey = getLocalDateKey();

    const progressPath =
      `users/${userId}/dailyProgress/${dateKey}`;

    const progressRef = doc(
      db,
      'users',
      userId,
      'dailyProgress',
      dateKey
    );

    try {
      const progressSnap = await getDoc(progressRef);

      if (!progressSnap.exists()) {
        await setDoc(progressRef, {
          ownerId: userId,
          dateKey,
          completedExerciseIds: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, progressPath);
      throw error;
    }
  }

  return actualRole;
}

// --- Senior and Caregiver Connections ---

const connectionCollection = (seniorId: string) =>
  collection(db, 'users', seniorId, 'caregiverConnections');

const connectedSeniorsCollection = (caregiverId: string) =>
  collection(db, 'users', caregiverId, 'connectedSeniors');

const CONNECTION_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateRandomConnectionCode(): string {
  const values = new Uint8Array(8);
  crypto.getRandomValues(values);

  return Array.from(values)
    .map((value) => CONNECTION_CODE_CHARS[value % CONNECTION_CODE_CHARS.length])
    .join('');
}

/**
 * Senior generates a one-time caregiver connection code.
 * The code expires after 24 hours.
 */
export async function generateCaregiverConnectionCode(
  seniorId: string
): Promise<string> {
  const seniorRef = doc(db, 'users', seniorId);
  const seniorSnap = await getDoc(seniorRef);

  if (!seniorSnap.exists() || seniorSnap.data().role !== 'senior') {
    throw new Error('Only Senior accounts can generate connection codes.');
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateRandomConnectionCode();
    const codeRef = doc(db, 'connectionCodes', code);

    try {
      const created = await runTransaction(db, async (transaction) => {
        const existingCode = await transaction.get(codeRef);

        if (existingCode.exists()) {
          return false;
        }

        transaction.set(codeRef, {

          seniorId,
          seniorName: sanitizeRequiredString(
    seniorSnap.data().displayName,
    120,
    'Senior'
  ),
  seniorEmail: sanitizeString(seniorSnap.data().email, 160),
          used: false,
          expiresAt: Timestamp.fromDate(
            new Date(Date.now() + 24 * 60 * 60 * 1000)
          ),
          createdAt: serverTimestamp(),
        });

        return true;
      });

      if (created) return code;
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.CREATE,
        `connectionCodes/${code}`
      );
      throw error;
    }
  }

  throw new Error('Could not generate a connection code. Please try again.');
}


function mapConnection(
  id: string,
  data: Record<string, unknown>
): CaregiverConnection {
  const validStatuses: ConnectionStatus[] = [
    'pending',
    'approved',
    'rejected',
    'revoked',
  ];

  const status = validStatuses.includes(
    data.status as ConnectionStatus
  )
    ? (data.status as ConnectionStatus)
    : 'pending';

  return {
    id,
    seniorId: sanitizeString(data.seniorId, 128),
    caregiverId: sanitizeString(data.caregiverId, 128),
    seniorName: sanitizeString(data.seniorName, 120, 'Senior'),
    seniorEmail: sanitizeString(data.seniorEmail, 160),
    caregiverName: sanitizeString(data.caregiverName, 120, 'Caregiver'),
    caregiverEmail: sanitizeString(data.caregiverEmail, 160),
    status,
  };
}

/**
 * A caregiver sends a request to a senior using the senior's Firebase UID.
 */

/**
 * Caregiver submits a Senior's one-time connection code.
 * This creates a pending request; it does not grant access.
 */
export async function sendCaregiverRequest(
  caregiver: User,
  enteredCode: string
): Promise<void> {
  const code = sanitizeString(enteredCode, 8).toUpperCase();

  if (!/^[A-HJ-NP-Z2-9]{8}$/.test(code)) {
    throw new Error('Please enter a valid 8-character connection code.');
  }

  const caregiverRef = doc(db, 'users', caregiver.uid);
  const codeRef = doc(db, 'connectionCodes', code);
  const caregiverSnap = await getDoc(caregiverRef);

  if (
    !caregiverSnap.exists() ||
    caregiverSnap.data().role !== 'caregiver'
  ) {
    throw new Error('Only caregiver accounts can send requests.');
  }

  try {
    await runTransaction(db, async (transaction) => {
      const codeSnap = await transaction.get(codeRef);

      if (!codeSnap.exists()) {
        throw new Error('Connection code not found. Please check it.');
      }

      const codeData = codeSnap.data();
      const seniorId = sanitizeString(codeData.seniorId, 128);

      if (!seniorId || seniorId === caregiver.uid) {
        throw new Error('This connection code is invalid.');
      }

      if (codeData.used === true) {
        throw new Error('This connection code has already been used.');
      }

      if (
        !codeData.expiresAt ||
        typeof codeData.expiresAt.toMillis !== 'function' ||
        codeData.expiresAt.toMillis() <= Date.now()
      ) {
        throw new Error('This connection code has expired.');
      }

      const requestRef = doc(
  db,
  'users',
  seniorId,
  'caregiverConnections',
  caregiver.uid
);

const existingRequest = await transaction.get(requestRef);


      if (existingRequest.exists()) {
        throw new Error(
          'A request or previous connection already exists.'
        );
      }

      transaction.set(requestRef, {
  seniorId,
  caregiverId: caregiver.uid,
  seniorName: sanitizeRequiredString(
    codeData.seniorName,
    120,
    'Senior'
  ),
  seniorEmail: sanitizeString(codeData.seniorEmail, 160),
  caregiverName: sanitizeRequiredString(
    caregiver.displayName,
    120,
    'Caregiver'
  ),
  caregiverEmail: sanitizeString(caregiver.email, 160),
  connectionCode: code,
  status: 'pending',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});

      transaction.update(codeRef, {
        used: true,
        usedBy: caregiver.uid,
        usedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `connectionCodes/${code}`
    );
    throw error;
  }
}


/**
 * Senior listens for incoming caregiver requests.
 */

/**
 * Senior listens to all caregiver connections.
 * Includes pending, approved, rejected and revoked records.
 */
export function subscribeToSeniorCaregiverConnections(
  seniorId: string,
  callback: (connections: CaregiverConnection[]) => void
): Unsubscribe {
  return onSnapshot(
    connectionCollection(seniorId),
    (snapshot) => {
      callback(
        snapshot.docs.map((item) =>
          mapConnection(item.id, item.data())
        )
      );
    },
    (error) =>
      handleFirestoreError(
        error,
        OperationType.LIST,
        `users/${seniorId}/caregiverConnections`
      )
  );
}


/**
 * Senior approves or rejects a caregiver request.
 * Approval writes both sides atomically.
 */
export async function respondToCaregiverRequest(
  seniorId: string,
  caregiverId: string,
  decision: 'approved' | 'rejected'
): Promise<void> {
  const requestRef = doc(
    db,
    'users',
    seniorId,
    'caregiverConnections',
    caregiverId
  );

  const mirrorRef = doc(
    db,
    'users',
    caregiverId,
    'connectedSeniors',
    seniorId
  );

  try {
    await runTransaction(db, async (transaction) => {
      const requestSnap = await transaction.get(requestRef);

      if (!requestSnap.exists()) {
        throw new Error('This connection request no longer exists.');
      }

      if (requestSnap.data().status !== 'pending') {
        throw new Error('This request has already been handled.');
      }

      const requestData = requestSnap.data();

      transaction.update(requestRef, {
        status: decision,
        updatedAt: serverTimestamp(),
      });

      if (decision === 'approved') {
        transaction.set(mirrorRef, {
          seniorId,
          caregiverId,
          seniorName: sanitizeString(
            requestData.seniorName,
            120,
            'Senior'
          ),
          seniorEmail: sanitizeString(requestData.seniorEmail, 160),
          caregiverName: sanitizeString(
            requestData.caregiverName,
            120,
            'Caregiver'
          ),
          caregiverEmail: sanitizeString(
            requestData.caregiverEmail,
            160
          ),
          status: 'approved',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `users/${seniorId}/caregiverConnections/${caregiverId}`
    );
    throw error;
  }
}

/**
 * Caregiver listens to their approved senior connections.
 */
export function subscribeToConnectedSeniors(
  caregiverId: string,
  callback: (seniors: CaregiverConnection[]) => void
): Unsubscribe {
  const seniorsQuery = query(
    connectedSeniorsCollection(caregiverId),
    where('status', '==', 'approved')
  );

  return onSnapshot(
    seniorsQuery,
    (snapshot) => {
      callback(
        snapshot.docs.map((item) =>
          mapConnection(item.id, item.data())
        )
      );
    },
    (error) =>
      handleFirestoreError(
        error,
        OperationType.LIST,
        `users/${caregiverId}/connectedSeniors`
      )
  );
}

/**
 * Senior revokes caregiver access.
 * Both connection records are updated atomically.
 */
export async function revokeCaregiverAccess(
  seniorId: string,
  caregiverId: string
): Promise<void> {
  const requestRef = doc(
    db,
    'users',
    seniorId,
    'caregiverConnections',
    caregiverId
  );

  const mirrorRef = doc(
    db,
    'users',
    caregiverId,
    'connectedSeniors',
    seniorId
  );

  try {
    await runTransaction(db, async (transaction) => {
      const requestSnap = await transaction.get(requestRef);
      const mirrorSnap = await transaction.get(mirrorRef);

      if (
        !requestSnap.exists() ||
        requestSnap.data().status !== 'approved'
      ) {
        throw new Error('No active caregiver connection was found.');
      }

      transaction.update(requestRef, {
        status: 'revoked',
        updatedAt: serverTimestamp(),
      });

          if (!mirrorSnap.exists()) {
        throw new Error('The caregiver connection record is missing.');
      }

      transaction.update(mirrorRef, {
        status: 'revoked',
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `users/${seniorId}/caregiverConnections/${caregiverId}`
    );
    throw error;
  }
}

export interface CareStoreCallbacks {
  onUserAccount: (data: {
    emergencyNumber: string;
    remindersEnabled: boolean;
    accessibility: AccessibilitySettings;
    displayName: string;
    email: string;
  }) => void;

  onUserProfile: (profile: UserProfile | null) => void;
  onMedications: (meds: Medication[]) => void;
  onMedicationLogs: (logs: MedicationLog[]) => void;
  onContacts: (contacts: EmergencyContact[]) => void;
  onHospitals: (hospitals: HospitalFacility[]) => void;
  onCompletedExercises: (ids: string[]) => void;
  onAiGuidance: (guidance: PersonalizedAiGuidance | null) => void;
  onInitialLoadComplete: () => void;
}

export interface CaregiverSeniorCareCallbacks {
  onUserProfile: (profile: UserProfile | null) => void;
  onMedications: (meds: Medication[]) => void;
  onMedicationLogs: (logs: MedicationLog[]) => void;
  onContacts: (contacts: EmergencyContact[]) => void;
  onHospitals: (hospitals: HospitalFacility[]) => void;
  onCompletedExercises: (ids: string[]) => void;
  onAiGuidance: (guidance: PersonalizedAiGuidance | null) => void;
  onInitialLoadComplete: () => void;
}


export function subscribeToUserCareData(
  userId: string,
  userEmail: string,
  callbacks: CareStoreCallbacks
): Unsubscribe {
  const loaded = {
    user: false,
    profile: false,
    meds: false,
    logs: false,
    contacts: false,
    hospitals: false,
    progress: false,
    ai: false,
  };

  const checkDone = () => {
    if (
      loaded.user &&
      loaded.profile &&
      loaded.meds &&
      loaded.logs &&
      loaded.contacts &&
      loaded.hospitals &&
      loaded.progress &&
      loaded.ai
    ) {
      callbacks.onInitialLoadComplete();
    }
  };

  const userPath = `users/${userId}`;

  const unsubUser = onSnapshot(
    doc(db, 'users', userId),
    (snap) => {
      if (snap.exists()) {
        const d = snap.data();

        callbacks.onUserAccount({
          emergencyNumber: sanitizeRequiredString(
            d.emergencyNumber,
            30,
            '911'
          ),
          remindersEnabled:
            typeof d.remindersEnabled === 'boolean'
              ? d.remindersEnabled
              : true,
          accessibility: sanitizeAccessibility(d.accessibility),
          displayName: sanitizeRequiredString(
            d.displayName,
            120,
            'Care Member'
          ),
          email: sanitizeString(d.email, 160, userEmail),
        });
      }

      loaded.user = true;
      checkDone();
    },
    (error) =>
      handleFirestoreError(error, OperationType.GET, userPath)
  );

  const profilePath = `users/${userId}/userProfiles/primary`;

  const unsubProfile = onSnapshot(
    doc(db, 'users', userId, 'userProfiles', 'primary'),
    (snap) => {
      if (snap.exists()) {
        const d = snap.data();

        callbacks.onUserProfile({
          fullName: sanitizeString(d.fullName, 120),
          age: sanitizeString(d.age, 12),
          dateOfBirth: sanitizeString(d.dateOfBirth, 40),
          gender: sanitizeString(d.gender, 40),
          email: sanitizeString(d.email, 160, userEmail),
          bloodGroup: sanitizeString(d.bloodGroup, 40),
          allergies: sanitizeString(d.allergies, 400),
          medicalConditions: sanitizeString(
            d.medicalConditions,
            500
          ),
          currentConcerns: sanitizeString(d.currentConcerns, 400),
          mobilityLimitations: sanitizeString(
            d.mobilityLimitations,
            300
          ),
          dietaryRestrictions: sanitizeString(
            d.dietaryRestrictions,
            300
          ),
          height: sanitizeString(d.height, 40),
          weight: sanitizeString(d.weight, 40),
          doctorName: sanitizeString(d.doctorName, 120),
          doctorContact: sanitizeString(d.doctorContact, 40),
          homeAddress: sanitizeString(d.homeAddress, 300),
          activityLevel: VALID_ACTIVITY_LEVELS.includes(
            d.activityLevel
          )
            ? (d.activityLevel as ActivityLevel)
            : 'Light',
          wellnessGoals: sanitizeString(d.wellnessGoals, 300),
          isCompleted: Boolean(d.isCompleted),
        });
      } else {
        callbacks.onUserProfile(null);
      }

      loaded.profile = true;
      checkDone();
    },
    (error) =>
      handleFirestoreError(error, OperationType.GET, profilePath)
  );

  const medsPath = `users/${userId}/medications`;

  const unsubMeds = onSnapshot(
    query(
      collection(db, 'users', userId, 'medications'),
      where('ownerId', '==', userId)
    ),
    (snap) => {
      const meds: Medication[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();

        return {
          id: docSnap.id,
          name: sanitizeString(d.name, 120),
          dosage: sanitizeString(d.dosage, 120),
          instructions: sanitizeString(d.instructions, 300),
          startDate: sanitizeString(d.startDate, 20),
          endDate: sanitizeString(d.endDate, 20),
          times: sanitizeTimesArray(d.times),
          frequency: VALID_FREQUENCIES.includes(d.frequency)
            ? (d.frequency as MedicationFrequency)
            : 'Once Daily',
          specificDays: sanitizeSpecificDays(d.specificDays),
          notes: sanitizeString(d.notes, 400),
          remindersEnabled:
            typeof d.remindersEnabled === 'boolean'
              ? d.remindersEnabled
              : true,
        };
      });

      callbacks.onMedications(meds);
      loaded.meds = true;
      checkDone();
    },
    (error) =>
      handleFirestoreError(error, OperationType.LIST, medsPath)
  );

  const logsPath = `users/${userId}/medicationLogs`;

  const unsubLogs = onSnapshot(
    query(
      collection(db, 'users', userId, 'medicationLogs'),
      where('ownerId', '==', userId)
    ),
    (snap) => {
      const logs: MedicationLog[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();

        return {
          id: docSnap.id,
          medicationId: sanitizeString(d.medicationId, 128),
          medicationName: sanitizeString(d.medicationName, 120),
          dosage: sanitizeString(d.dosage, 120),
          scheduledDate: sanitizeString(d.scheduledDate, 20),
          scheduledTime: sanitizeTime24h(d.scheduledTime),
          status: ([
            'taken',
            'snoozed',
            'skipped',
          ].includes(String(d.status))
            ? d.status
            : 'taken') as MedicationLogStatus,
          snoozedUntil: sanitizeString(d.snoozedUntil, 40),
          actionAt: sanitizeString(d.actionAt, 60),
        };
      });

      callbacks.onMedicationLogs(logs);
      loaded.logs = true;
      checkDone();
    },
    (error) =>
      handleFirestoreError(error, OperationType.LIST, logsPath)
  );

  const contactsPath = `users/${userId}/emergencyContacts`;

  const unsubContacts = onSnapshot(
    query(
      collection(db, 'users', userId, 'emergencyContacts'),
      where('ownerId', '==', userId)
    ),
    (snap) => {
      const contacts: EmergencyContact[] = snap.docs.map(
        (docSnap) => {
          const d = docSnap.data();

          return {
            id: docSnap.id,
            name: sanitizeString(d.name, 120),
            relationship: sanitizeString(d.relationship, 120),
            phone: sanitizeString(d.phone, 40),
            altPhone: sanitizeString(d.altPhone, 40),
            notes: sanitizeString(d.notes, 300),
            isPrimaryEmergency: Boolean(d.isPrimaryEmergency),
            supportsVideoCall: Boolean(d.supportsVideoCall),
            avatarVariant: VALID_AVATARS.includes(d.avatarVariant)
              ? d.avatarVariant
              : 'caregiver',
          };
        }
      );

      callbacks.onContacts(contacts);
      loaded.contacts = true;
      checkDone();
    },
    (error) =>
      handleFirestoreError(error, OperationType.LIST, contactsPath)
  );

  const hospitalsPath = `users/${userId}/hospitals`;

  const unsubHospitals = onSnapshot(
    query(
      collection(db, 'users', userId, 'hospitals'),
      where('ownerId', '==', userId)
    ),
    (snap) => {
      const hospitals: HospitalFacility[] = snap.docs.map(
        (docSnap) => {
          const d = docSnap.data();

          return {
            id: docSnap.id,
            name: sanitizeString(d.name, 150),
            doctorName: sanitizeString(d.doctorName, 120),
            department: sanitizeString(d.department, 120),
            category: VALID_CATEGORIES.includes(d.category)
              ? (d.category as FacilityCategory)
              : 'Hospital',
            address: sanitizeString(d.address, 300),
            phone: sanitizeString(d.phone, 40),
            appointmentDate: sanitizeString(
              d.appointmentDate,
              40
            ),
            notes: sanitizeString(d.notes, 400),
          };
        }
      );

      callbacks.onHospitals(hospitals);
      loaded.hospitals = true;
      checkDone();
    },
    (error) =>
      handleFirestoreError(error, OperationType.LIST, hospitalsPath)
  );

  const dateKey = getLocalDateKey();

  const progressPath =
    `users/${userId}/dailyProgress/${dateKey}`;

  const unsubProgress = onSnapshot(
    doc(db, 'users', userId, 'dailyProgress', dateKey),
    (snap) => {
      if (snap.exists()) {
        const d = snap.data();

        callbacks.onCompletedExercises(
          Array.isArray(d.completedExerciseIds)
            ? d.completedExerciseIds.map(String)
            : []
        );
      } else {
        callbacks.onCompletedExercises([]);
      }

      loaded.progress = true;
      checkDone();
    },
    (error) =>
      handleFirestoreError(error, OperationType.GET, progressPath)
  );

  const aiPath =
    `users/${userId}/exerciseRecommendations/latest`;

  const unsubAi = onSnapshot(
    doc(
      db,
      'users',
      userId,
      'exerciseRecommendations',
      'latest'
    ),
    (snap) => {
      if (snap.exists()) {
        const d = snap.data();

        callbacks.onAiGuidance({
          wellnessSummary: sanitizeString(
            d.wellnessSummary,
            2000
          ),

          exerciseAdaptations: Array.isArray(
            d.exerciseAdaptations
          )
            ? d.exerciseAdaptations.map(
                (item: Record<string, unknown>) => ({
                  exerciseId: sanitizeString(
                    item?.exerciseId,
                    80
                  ),
                  suitabilityNote: sanitizeString(
                    item?.suitabilityNote,
                    400
                  ),
                  easierAlternative: sanitizeString(
                    item?.easierAlternative,
                    400
                  ),
                })
              )
            : [],

          foodGuidanceSummary: sanitizeString(
            d.foodGuidanceSummary,
            2000
          ),

          allergyWarnings: Array.isArray(d.allergyWarnings)
            ? d.allergyWarnings
                .map((w) => sanitizeString(w, 300))
                .filter(Boolean)
            : [],

          safeFoodIdeas: Array.isArray(d.safeFoodIdeas)
            ? d.safeFoodIdeas.map(
                (f: Record<string, unknown>) => ({
                  title: sanitizeString(f?.title, 140),
                  whySuitable: sanitizeString(
                    f?.whySuitable,
                    400
                  ),
                })
              )
            : [],

          doctorQuestions: Array.isArray(d.doctorQuestions)
            ? d.doctorQuestions
                .map((q) => sanitizeString(q, 300))
                .filter(Boolean)
            : [],

          disclaimer: sanitizeString(d.disclaimer, 600),
          generatedAt: sanitizeString(d.generatedAt, 60),
        });
      } else {
        callbacks.onAiGuidance(null);
      }

      loaded.ai = true;
      checkDone();
    },
    (error) =>
      handleFirestoreError(error, OperationType.GET, aiPath)
  );

  return () => {
    unsubUser();
    unsubProfile();
    unsubMeds();
    unsubLogs();
    unsubContacts();
    unsubHospitals();
    unsubProgress();
    unsubAi();
  };
}

export function subscribeToSeniorCareDataForCaregiver(
  seniorId: string,
  seniorEmail: string,
  callbacks: CaregiverSeniorCareCallbacks
): Unsubscribe {
  const loaded = {
    profile: false,
    meds: false,
    logs: false,
    contacts: false,
    hospitals: false,
    progress: false,
    ai: false,
  };

  let initialLoadCompleted = false;

  const checkDone = () => {
    if (
      !initialLoadCompleted &&
      Object.values(loaded).every(Boolean)
    ) {
      initialLoadCompleted = true;
      callbacks.onInitialLoadComplete();
    }
  };

  const profilePath = `users/${seniorId}/userProfiles/primary`;

  const unsubProfile = onSnapshot(
    doc(db, 'users', seniorId, 'userProfiles', 'primary'),
    (snap) => {
      if (snap.exists()) {
        const d = snap.data();

        callbacks.onUserProfile({
          fullName: sanitizeString(d.fullName, 120),
          age: sanitizeString(d.age, 12),
          dateOfBirth: sanitizeString(d.dateOfBirth, 40),
          gender: sanitizeString(d.gender, 40),
          email: sanitizeString(d.email, 160, seniorEmail),
          bloodGroup: sanitizeString(d.bloodGroup, 40),
          allergies: sanitizeString(d.allergies, 400),
          medicalConditions: sanitizeString(d.medicalConditions, 500),
          currentConcerns: sanitizeString(d.currentConcerns, 400),
          mobilityLimitations: sanitizeString(d.mobilityLimitations, 300),
          dietaryRestrictions: sanitizeString(d.dietaryRestrictions, 300),
          height: sanitizeString(d.height, 40),
          weight: sanitizeString(d.weight, 40),
          doctorName: sanitizeString(d.doctorName, 120),
          doctorContact: sanitizeString(d.doctorContact, 40),
          homeAddress: sanitizeString(d.homeAddress, 300),
          activityLevel: VALID_ACTIVITY_LEVELS.includes(d.activityLevel)
            ? (d.activityLevel as ActivityLevel)
            : 'Light',
          wellnessGoals: sanitizeString(d.wellnessGoals, 300),
          isCompleted: Boolean(d.isCompleted),
        });
      } else {
        callbacks.onUserProfile(null);
      }

      loaded.profile = true;
      checkDone();
    },
    (error) =>
      handleFirestoreError(error, OperationType.GET, profilePath)
  );

  const medsPath = `users/${seniorId}/medications`;

  const unsubMeds = onSnapshot(
    query(
      collection(db, 'users', seniorId, 'medications'),
      where('ownerId', '==', seniorId)
    ),
    (snap) => {
      const meds: Medication[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();

        return {
          id: docSnap.id,
          name: sanitizeString(d.name, 120),
          dosage: sanitizeString(d.dosage, 120),
          instructions: sanitizeString(d.instructions, 300),
          startDate: sanitizeString(d.startDate, 20),
          endDate: sanitizeString(d.endDate, 20),
          times: sanitizeTimesArray(d.times),
          frequency: VALID_FREQUENCIES.includes(d.frequency)
            ? (d.frequency as MedicationFrequency)
            : 'Once Daily',
          specificDays: sanitizeSpecificDays(d.specificDays),
          notes: sanitizeString(d.notes, 400),
          remindersEnabled:
            typeof d.remindersEnabled === 'boolean'
              ? d.remindersEnabled
              : true,
        };
      });

      callbacks.onMedications(meds);
      loaded.meds = true;
      checkDone();
    },
    (error) =>
      handleFirestoreError(error, OperationType.LIST, medsPath)
  );

  const logsPath = `users/${seniorId}/medicationLogs`;

  const unsubLogs = onSnapshot(
    query(
      collection(db, 'users', seniorId, 'medicationLogs'),
      where('ownerId', '==', seniorId)
    ),
    (snap) => {
      const logs: MedicationLog[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();

        return {
          id: docSnap.id,
          medicationId: sanitizeString(d.medicationId, 128),
          medicationName: sanitizeString(d.medicationName, 120),
          dosage: sanitizeString(d.dosage, 120),
          scheduledDate: sanitizeString(d.scheduledDate, 20),
          scheduledTime: sanitizeTime24h(d.scheduledTime),
          status: (
            ['taken', 'snoozed', 'skipped'].includes(String(d.status))
              ? d.status
              : 'taken'
          ) as MedicationLogStatus,
          snoozedUntil: sanitizeString(d.snoozedUntil, 40),
          actionAt: sanitizeString(d.actionAt, 60),
        };
      });

      callbacks.onMedicationLogs(logs);
      loaded.logs = true;
      checkDone();
    },
    (error) =>
      handleFirestoreError(error, OperationType.LIST, logsPath)
  );

  const contactsPath = `users/${seniorId}/emergencyContacts`;

  const unsubContacts = onSnapshot(
    query(
      collection(db, 'users', seniorId, 'emergencyContacts'),
      where('ownerId', '==', seniorId)
    ),
    (snap) => {
      const contacts: EmergencyContact[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();

        return {
          id: docSnap.id,
          name: sanitizeString(d.name, 120),
          relationship: sanitizeString(d.relationship, 120),
          phone: sanitizeString(d.phone, 40),
          altPhone: sanitizeString(d.altPhone, 40),
          notes: sanitizeString(d.notes, 300),
          isPrimaryEmergency: Boolean(d.isPrimaryEmergency),
          supportsVideoCall: Boolean(d.supportsVideoCall),
          avatarVariant: VALID_AVATARS.includes(d.avatarVariant)
            ? d.avatarVariant
            : 'caregiver',
        };
      });

      callbacks.onContacts(contacts);
      loaded.contacts = true;
      checkDone();
    },
    (error) =>
      handleFirestoreError(error, OperationType.LIST, contactsPath)
  );

  const hospitalsPath = `users/${seniorId}/hospitals`;

  const unsubHospitals = onSnapshot(
    query(
      collection(db, 'users', seniorId, 'hospitals'),
      where('ownerId', '==', seniorId)
    ),
    (snap) => {
      const hospitals: HospitalFacility[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();

        return {
          id: docSnap.id,
          name: sanitizeString(d.name, 150),
          doctorName: sanitizeString(d.doctorName, 120),
          department: sanitizeString(d.department, 120),
          category: VALID_CATEGORIES.includes(d.category)
            ? (d.category as FacilityCategory)
            : 'Hospital',
          address: sanitizeString(d.address, 300),
          phone: sanitizeString(d.phone, 40),
          appointmentDate: sanitizeString(d.appointmentDate, 40),
          notes: sanitizeString(d.notes, 400),
        };
      });

      callbacks.onHospitals(hospitals);
      loaded.hospitals = true;
      checkDone();
    },
    (error) =>
      handleFirestoreError(error, OperationType.LIST, hospitalsPath)
  );

  const dateKey = getLocalDateKey();
  const progressPath = `users/${seniorId}/dailyProgress/${dateKey}`;

  const unsubProgress = onSnapshot(
    doc(db, 'users', seniorId, 'dailyProgress', dateKey),
    (snap) => {
      if (snap.exists()) {
        const d = snap.data();

        callbacks.onCompletedExercises(
          Array.isArray(d.completedExerciseIds)
            ? d.completedExerciseIds.map(String)
            : []
        );
      } else {
        callbacks.onCompletedExercises([]);
      }

      loaded.progress = true;
      checkDone();
    },
    (error) =>
      handleFirestoreError(error, OperationType.GET, progressPath)
  );

  const aiPath = `users/${seniorId}/exerciseRecommendations/latest`;

  const unsubAi = onSnapshot(
    doc(db, 'users', seniorId, 'exerciseRecommendations', 'latest'),
    (snap) => {
      if (snap.exists()) {
        const d = snap.data();

        callbacks.onAiGuidance({
          wellnessSummary: sanitizeString(d.wellnessSummary, 2000),

          exerciseAdaptations: Array.isArray(d.exerciseAdaptations)
            ? d.exerciseAdaptations.map(
                (item: Record<string, unknown>) => ({
                  exerciseId: sanitizeString(item?.exerciseId, 80),
                  suitabilityNote: sanitizeString(item?.suitabilityNote, 400),
                  easierAlternative: sanitizeString(item?.easierAlternative, 400),
                })
              )
            : [],

          foodGuidanceSummary: sanitizeString(d.foodGuidanceSummary, 2000),

          allergyWarnings: Array.isArray(d.allergyWarnings)
            ? d.allergyWarnings
                .map((w) => sanitizeString(w, 300))
                .filter(Boolean)
            : [],

          safeFoodIdeas: Array.isArray(d.safeFoodIdeas)
            ? d.safeFoodIdeas.map(
                (f: Record<string, unknown>) => ({
                  title: sanitizeString(f?.title, 140),
                  whySuitable: sanitizeString(f?.whySuitable, 400),
                })
              )
            : [],

          doctorQuestions: Array.isArray(d.doctorQuestions)
            ? d.doctorQuestions
                .map((q) => sanitizeString(q, 300))
                .filter(Boolean)
            : [],

          disclaimer: sanitizeString(d.disclaimer, 600),
          generatedAt: sanitizeString(d.generatedAt, 60),
        });
      } else {
        callbacks.onAiGuidance(null);
      }

      loaded.ai = true;
      checkDone();
    },
    (error) =>
      handleFirestoreError(error, OperationType.GET, aiPath)
  );

  return () => {
    unsubProfile();
    unsubMeds();
    unsubLogs();
    unsubContacts();
    unsubHospitals();
    unsubProgress();
    unsubAi();
  };
}

// --- User Profile CRUD ---

export async function saveUserProfileInDb(
  userId: string,
  profile: UserProfile
): Promise<void> {
  const path = `users/${userId}/userProfiles/primary`;

  const ref = doc(
    db,
    'users',
    userId,
    'userProfiles',
    'primary'
  );

  const payload = {
    fullName: sanitizeString(profile.fullName, 120),
    age: sanitizeString(profile.age, 12),
    dateOfBirth: sanitizeString(profile.dateOfBirth, 40),
    gender: sanitizeString(profile.gender, 40),
    email: sanitizeString(profile.email, 160),
    bloodGroup: sanitizeString(profile.bloodGroup, 40),
    allergies: sanitizeString(profile.allergies, 400),
    medicalConditions: sanitizeString(
      profile.medicalConditions,
      500
    ),
    currentConcerns: sanitizeString(profile.currentConcerns, 400),
    mobilityLimitations: sanitizeString(
      profile.mobilityLimitations,
      300
    ),
    dietaryRestrictions: sanitizeString(
      profile.dietaryRestrictions,
      300
    ),
    height: sanitizeString(profile.height, 40),
    weight: sanitizeString(profile.weight, 40),
    doctorName: sanitizeString(profile.doctorName, 120),
    doctorContact: sanitizeString(profile.doctorContact, 40),
    homeAddress: sanitizeString(profile.homeAddress, 300),
    activityLevel: VALID_ACTIVITY_LEVELS.includes(
      profile.activityLevel
    )
      ? profile.activityLevel
      : 'Light',
    wellnessGoals: sanitizeString(profile.wellnessGoals, 300),
    isCompleted: true,
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: userId,
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, payload);
    }

    if (payload.fullName) {
      try {
        await updateDoc(doc(db, 'users', userId), {
          displayName: payload.fullName,
          updatedAt: serverTimestamp(),
        });
      } catch (syncError) {
        console.warn(
          'Could not sync displayName to root user doc:',
          syncError
        );
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserProfileInDb(
  userId: string
): Promise<void> {
  const path = `users/${userId}/userProfiles/primary`;

  try {
    await deleteDoc(
      doc(db, 'users', userId, 'userProfiles', 'primary')
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Medications & Dose Logs ---

export async function addMedicationInDb(
  userId: string,
  med: Omit<Medication, 'id'>
): Promise<void> {
  const medId = `med-${Date.now()}`;
  const path = `users/${userId}/medications/${medId}`;

  try {
    await setDoc(
      doc(db, 'users', userId, 'medications', medId),
      {
        ownerId: userId,
        name: sanitizeRequiredString(
          med.name,
          120,
          'Medication'
        ),
        dosage: sanitizeRequiredString(
          med.dosage,
          120,
          '1 tablet'
        ),
        instructions: sanitizeString(med.instructions, 300),
        startDate:
          sanitizeString(med.startDate, 20) || getLocalDateKey(),
        endDate: sanitizeString(med.endDate, 20),
        times: sanitizeTimesArray(med.times),
        frequency: VALID_FREQUENCIES.includes(med.frequency)
          ? med.frequency
          : 'Once Daily',
        specificDays: sanitizeSpecificDays(med.specificDays),
        notes: sanitizeString(med.notes, 400),
        remindersEnabled:
          typeof med.remindersEnabled === 'boolean'
            ? med.remindersEnabled
            : true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateMedicationInDb(
  userId: string,
  med: Medication
): Promise<void> {
  const path = `users/${userId}/medications/${med.id}`;

  try {
    await updateDoc(
      doc(db, 'users', userId, 'medications', med.id),
      {
        name: sanitizeRequiredString(
          med.name,
          120,
          'Medication'
        ),
        dosage: sanitizeRequiredString(
          med.dosage,
          120,
          '1 tablet'
        ),
        instructions: sanitizeString(med.instructions, 300),
        startDate:
          sanitizeString(med.startDate, 20) || getLocalDateKey(),
        endDate: sanitizeString(med.endDate, 20),
        times: sanitizeTimesArray(med.times),
        frequency: VALID_FREQUENCIES.includes(med.frequency)
          ? med.frequency
          : 'Once Daily',
        specificDays: sanitizeSpecificDays(med.specificDays),
        notes: sanitizeString(med.notes, 400),
        remindersEnabled: Boolean(med.remindersEnabled),
        updatedAt: serverTimestamp(),
      }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleMedicationReminderInDb(
  userId: string,
  medId: string,
  nextEnabled: boolean
): Promise<void> {
  const path = `users/${userId}/medications/${medId}`;

  try {
    await updateDoc(
      doc(db, 'users', userId, 'medications', medId),
      {
        remindersEnabled: nextEnabled,
        updatedAt: serverTimestamp(),
      }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMedicationInDb(
  userId: string,
  medId: string
): Promise<void> {
  const path = `users/${userId}/medications/${medId}`;

  try {
    await deleteDoc(
      doc(db, 'users', userId, 'medications', medId)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertMedicationLogInDb(
  userId: string,
  params: {
    medication: Medication;
    scheduledDate: string;
    scheduledTime: string;
    status: MedicationLogStatus;
    snoozedUntil?: string;
  }
): Promise<void> {
  const logId = buildDoseLogId(
    params.medication.id,
    params.scheduledDate,
    params.scheduledTime
  );

  const path = `users/${userId}/medicationLogs/${logId}`;

  const ref = doc(
    db,
    'users',
    userId,
    'medicationLogs',
    logId
  );

  const actionAt = new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  try {
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: userId,
        medicationId: params.medication.id,
        medicationName: sanitizeRequiredString(
          params.medication.name,
          120,
          'Medication'
        ),
        dosage: sanitizeString(
          params.medication.dosage,
          120
        ),
        scheduledDate: params.scheduledDate,
        scheduledTime: sanitizeTime24h(
          params.scheduledTime
        ),
        status: params.status,
        snoozedUntil: sanitizeString(
          params.snoozedUntil ?? '',
          40
        ),
        actionAt: sanitizeString(actionAt, 60),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        status: params.status,
        snoozedUntil: sanitizeString(
          params.snoozedUntil ?? '',
          40
        ),
        actionAt: sanitizeString(actionAt, 60),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeMedicationLogInDb(
  userId: string,
  medicationId: string,
  scheduledDate: string,
  scheduledTime: string
): Promise<void> {
  const logId = buildDoseLogId(
    medicationId,
    scheduledDate,
    scheduledTime
  );

  const path = `users/${userId}/medicationLogs/${logId}`;

  try {
    await deleteDoc(
      doc(db, 'users', userId, 'medicationLogs', logId)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Hospitals & Healthcare Providers ---

export async function addHospitalInDb(
  userId: string,
  facility: Omit<HospitalFacility, 'id'>
): Promise<void> {
  const hospId = `hosp-${Date.now()}`;
  const path = `users/${userId}/hospitals/${hospId}`;

  try {
    await setDoc(
      doc(db, 'users', userId, 'hospitals', hospId),
      {
        ownerId: userId,
        name: sanitizeRequiredString(
          facility.name,
          150,
          'Healthcare Facility'
        ),
        doctorName: sanitizeString(
          facility.doctorName,
          120
        ),
        department: sanitizeString(
          facility.department,
          120
        ),
        category: VALID_CATEGORIES.includes(facility.category)
          ? facility.category
          : 'Hospital',
        address: sanitizeRequiredString(
          facility.address,
          300,
          'Address pending'
        ),
        phone: sanitizeRequiredString(
          facility.phone,
          40,
          'Not provided'
        ),
        appointmentDate: sanitizeString(
          facility.appointmentDate,
          40
        ),
        notes: sanitizeString(facility.notes, 400),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateHospitalInDb(
  userId: string,
  updated: HospitalFacility
): Promise<void> {
  const path = `users/${userId}/hospitals/${updated.id}`;

  try {
    await updateDoc(
      doc(db, 'users', userId, 'hospitals', updated.id),
      {
        name: sanitizeRequiredString(
          updated.name,
          150,
          'Healthcare Facility'
        ),
        doctorName: sanitizeString(
          updated.doctorName,
          120
        ),
        department: sanitizeString(
          updated.department,
          120
        ),
        category: VALID_CATEGORIES.includes(updated.category)
          ? updated.category
          : 'Hospital',
        address: sanitizeRequiredString(
          updated.address,
          300,
          'Address pending'
        ),
        phone: sanitizeRequiredString(
          updated.phone,
          40,
          'Not provided'
        ),
        appointmentDate: sanitizeString(
          updated.appointmentDate,
          40
        ),
        notes: sanitizeString(updated.notes, 400),
        updatedAt: serverTimestamp(),
      }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteHospitalInDb(
  userId: string,
  hospitalId: string
): Promise<void> {
  const path = `users/${userId}/hospitals/${hospitalId}`;

  try {
    await deleteDoc(
      doc(db, 'users', userId, 'hospitals', hospitalId)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Emergency Contacts ---

export async function addEmergencyContactInDb(
  userId: string,
  contact: Omit<EmergencyContact, 'id'>,
  allContacts: EmergencyContact[]
): Promise<void> {
  const contactId = `contact-${Date.now()}`;
  const path = `users/${userId}/emergencyContacts/${contactId}`;

  try {
    const batch = writeBatch(db);

    if (contact.isPrimaryEmergency) {
      for (const existing of allContacts) {
        if (existing.isPrimaryEmergency) {
          batch.update(
            doc(
              db,
              'users',
              userId,
              'emergencyContacts',
              existing.id
            ),
            {
              isPrimaryEmergency: false,
              updatedAt: serverTimestamp(),
            }
          );
        }
      }
    }

    batch.set(
      doc(
        db,
        'users',
        userId,
        'emergencyContacts',
        contactId
      ),
      {
        ownerId: userId,
        name: sanitizeRequiredString(
          contact.name,
          120,
          'Emergency Contact'
        ),
        relationship: sanitizeString(
          contact.relationship,
          120
        ),
        phone: sanitizeRequiredString(
          contact.phone,
          40,
          'Not provided'
        ),
        altPhone: sanitizeString(contact.altPhone, 40),
        notes: sanitizeString(contact.notes, 300),
        isPrimaryEmergency: Boolean(
          contact.isPrimaryEmergency
        ),
        supportsVideoCall: Boolean(
          contact.supportsVideoCall
        ),
        avatarVariant: VALID_AVATARS.includes(
          contact.avatarVariant
        )
          ? contact.avatarVariant
          : 'caregiver',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
    );

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateEmergencyContactInDb(
  userId: string,
  updated: EmergencyContact,
  allContacts: EmergencyContact[]
): Promise<void> {
  const path =
    `users/${userId}/emergencyContacts/${updated.id}`;

  try {
    const batch = writeBatch(db);

    if (updated.isPrimaryEmergency) {
      for (const existing of allContacts) {
        if (
          existing.id !== updated.id &&
          existing.isPrimaryEmergency
        ) {
          batch.update(
            doc(
              db,
              'users',
              userId,
              'emergencyContacts',
              existing.id
            ),
            {
              isPrimaryEmergency: false,
              updatedAt: serverTimestamp(),
            }
          );
        }
      }
    }

    batch.update(
      doc(
        db,
        'users',
        userId,
        'emergencyContacts',
        updated.id
      ),
      {
        name: sanitizeRequiredString(
          updated.name,
          120,
          'Emergency Contact'
        ),
        relationship: sanitizeString(
          updated.relationship,
          120
        ),
        phone: sanitizeRequiredString(
          updated.phone,
          40,
          'Not provided'
        ),
        altPhone: sanitizeString(updated.altPhone, 40),
        notes: sanitizeString(updated.notes, 300),
        isPrimaryEmergency: Boolean(
          updated.isPrimaryEmergency
        ),
        supportsVideoCall: Boolean(
          updated.supportsVideoCall
        ),
        avatarVariant: VALID_AVATARS.includes(
          updated.avatarVariant
        )
          ? updated.avatarVariant
          : 'caregiver',
        updatedAt: serverTimestamp(),
      }
    );

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEmergencyContactInDb(
  userId: string,
  contactId: string
): Promise<void> {
  const path =
    `users/${userId}/emergencyContacts/${contactId}`;

  try {
    await deleteDoc(
      doc(
        db,
        'users',
        userId,
        'emergencyContacts',
        contactId
      )
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Account Preferences, Progress, AI Guidance ---

export async function updateEmergencyNumberInDb(
  userId: string,
  emergencyNumber: string
): Promise<void> {
  const path = `users/${userId}`;
  const userRef = doc(db, 'users', userId);

  const cleanedNumber = sanitizeRequiredString(
    emergencyNumber,
    30,
    '911'
  );

  try {
    const snap = await getDoc(userRef);

    if (!snap.exists()) {
      await setDoc(userRef, {
        ownerId: userId,
        email: '',
        displayName: 'Care Member',
        role: 'senior',
        emergencyNumber: cleanedNumber,
        remindersEnabled: true,
        accessibility: DEFAULT_ACCESSIBILITY,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return;
    }

    const existingData = snap.data();

    const existingRole: UserRole =
      existingData.role === 'caregiver'
        ? 'caregiver'
        : 'senior';

    const needsRepair =
      'seeded' in existingData ||
      typeof existingData.email !== 'string' ||
      typeof existingData.remindersEnabled !== 'boolean' ||
      !existingData.accessibility ||
      !existingData.createdAt ||
      existingData.ownerId !== userId ||
      existingData.role !== existingRole;

    if (needsRepair) {
      await updateDoc(userRef, {
        ownerId: userId,
        email: sanitizeString(existingData.email, 160, ''),
        displayName: sanitizeRequiredString(
          existingData.displayName,
          120,
          'Care Member'
        ),
        role: existingRole,
        emergencyNumber: cleanedNumber,
        remindersEnabled:
          typeof existingData.remindersEnabled === 'boolean'
            ? existingData.remindersEnabled
            : true,
        accessibility: sanitizeAccessibility(
          existingData.accessibility
        ),
        ...('seeded' in existingData
          ? { seeded: deleteField() }
          : {}),
        ...(!existingData.createdAt
          ? { createdAt: serverTimestamp() }
          : {}),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        emergencyNumber: cleanedNumber,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateRemindersEnabledInDb(
  userId: string,
  remindersEnabled: boolean
): Promise<void> {
  const path = `users/${userId}`;

  try {
    await updateDoc(doc(db, 'users', userId), {
      remindersEnabled,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateAccessibilityInDb(
  userId: string,
  next: AccessibilitySettings
): Promise<void> {
  const path = `users/${userId}`;

  try {
    await updateDoc(doc(db, 'users', userId), {
      accessibility: sanitizeAccessibility(next),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleExerciseCompleteInDb(
  userId: string,
  exerciseId: string,
  currentCompletedIds: string[]
): Promise<void> {
  const dateKey = getLocalDateKey();

  const path =
    `users/${userId}/dailyProgress/${dateKey}`;

  const cleanedId = exerciseId.trim().slice(0, 64);

  if (!cleanedId) return;

  const nextIds = currentCompletedIds.includes(cleanedId)
    ? currentCompletedIds.filter((id) => id !== cleanedId)
    : [...currentCompletedIds, cleanedId].slice(0, 20);

  try {
    const progressRef = doc(
      db,
      'users',
      userId,
      'dailyProgress',
      dateKey
    );

    const existing = await getDoc(progressRef);

    if (!existing.exists()) {
      await setDoc(progressRef, {
        ownerId: userId,
        dateKey,
        completedExerciseIds: nextIds,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(progressRef, {
        completedExerciseIds: nextIds,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function savePersonalizedGuidanceInDb(
  userId: string,
  guidance: PersonalizedAiGuidance
): Promise<void> {
  const path =
    `users/${userId}/exerciseRecommendations/latest`;

  const ref = doc(
    db,
    'users',
    userId,
    'exerciseRecommendations',
    'latest'
  );

  const payload = {
    wellnessSummary: sanitizeRequiredString(
      guidance.wellnessSummary,
      2000,
      'Gentle daily activity summary.'
    ),

    exerciseAdaptations: guidance.exerciseAdaptations
      .slice(0, 12)
      .map((item) => ({
        exerciseId: sanitizeString(item.exerciseId, 80),
        suitabilityNote: sanitizeString(
          item.suitabilityNote,
          400
        ),
        easierAlternative: sanitizeString(
          item.easierAlternative,
          400
        ),
      })),

    foodGuidanceSummary: sanitizeString(
      guidance.foodGuidanceSummary,
      2000
    ),

    allergyWarnings: guidance.allergyWarnings
      .slice(0, 15)
      .map((w) => sanitizeString(w, 300))
      .filter(Boolean),

    safeFoodIdeas: guidance.safeFoodIdeas
      .slice(0, 12)
      .map((f) => ({
        title: sanitizeString(f.title, 140),
        whySuitable: sanitizeString(
          f.whySuitable,
          400
        ),
      })),

    doctorQuestions: guidance.doctorQuestions
      .slice(0, 10)
      .map((q) => sanitizeString(q, 300))
      .filter(Boolean),

    disclaimer: sanitizeRequiredString(
      guidance.disclaimer,
      600,
      'General wellness information only. Please consult your healthcare provider before changing diet or exercise.'
    ),

    generatedAt: sanitizeRequiredString(
      guidance.generatedAt,
      60,
      new Date().toISOString()
    ),

    updatedAt: serverTimestamp(),
  };

  try {
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: userId,
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export { createEmptyUserProfile };