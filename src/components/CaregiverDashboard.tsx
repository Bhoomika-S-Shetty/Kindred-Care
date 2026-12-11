
import React, { useState } from 'react';
import {
  HeartHandshake,
  UserPlus,
  Users,
  ShieldCheck,
  LogOut,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Mail,
} from 'lucide-react';
import type { CaregiverConnection } from '../services/careStore';
import type {
  UserProfile,
  Medication,
  MedicationLog,
  EmergencyContact,
  HospitalFacility,
  PersonalizedAiGuidance,
} from '../types/care';
interface SeniorCareData {
  userProfile: UserProfile | null;
  medications: Medication[];
  medicationLogs: MedicationLog[];
  contacts: EmergencyContact[];
  hospitals: HospitalFacility[];
  completedExercises: string[];
  aiGuidance: PersonalizedAiGuidance | null;
  loading: boolean;
}
interface CaregiverDashboardProps {
  userName: string;
  userEmail: string;
  connections: CaregiverConnection[];
  onSendRequest: (code: string) => Promise<void>;
  onSignOut: () => void;
  seniorData: Record<string, SeniorCareData>;
}


export const CaregiverDashboard: React.FC<CaregiverDashboardProps> = ({
  userName,
  userEmail,
  connections,
  onSendRequest,
  onSignOut,
  seniorData,
}) => {
  const [connectionCode, setConnectionCode] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
const [expandedSeniorId, setExpandedSeniorId] = useState<string | null>(null);
  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const code = connectionCode.trim().toUpperCase();

  if (!/^[A-HJ-NP-Z2-9]{8}$/.test(code)) {
    setError('Please enter a valid 8-character connection code.');
    return;
  }

  setError('');
  setMessage('');
  setIsSending(true);

  try {
    await onSendRequest(code);
    setMessage(
      'Connection request sent successfully. Waiting for Senior approval.'
    );
    setConnectionCode('');
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : 'Unable to send the request. Please check the code and try again.'
    );
  } finally {
    setIsSending(false);
  }
};

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-white">
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-5 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-teal-100 dark:bg-teal-900 flex items-center justify-center">
              <HeartHandshake className="w-7 h-7 text-teal-700 dark:text-teal-300" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold">Kindred Care</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Caregiver space
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-8 space-y-8">
        <section className="rounded-3xl bg-gradient-to-br from-teal-800 to-cyan-900 text-white p-8 md:p-10">
          <div className="flex items-center gap-3 mb-5">
            <ShieldCheck className="w-8 h-8 text-teal-200" />
            <span className="font-semibold text-teal-100">
              CAREGIVER ACCOUNT
            </span>
          </div>

          <h2 className="text-3xl md:text-4xl font-extrabold mb-3">
            Welcome, {userName || 'Caregiver'}!
          </h2>

          <p className="text-teal-100 text-lg max-w-2xl leading-relaxed">
            Stay connected with the seniors you support. Send a connection
            request and access their care information after they approve it.
          </p>

          <p className="mt-5 text-sm text-teal-200">{userEmail}</p>
        </section>

        <section className="grid md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-7">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-xl bg-sky-100 dark:bg-sky-950 flex items-center justify-center">
                <UserPlus className="w-6 h-6 text-sky-700 dark:text-sky-300" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold">Connect with a Senior</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Send an access request
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block">
  <span className="block font-semibold mb-2">
    8-Character Connection Code
  </span>
  <input
    value={connectionCode}
    onChange={(e) =>
      setConnectionCode(e.target.value.toUpperCase())
    }
    placeholder="Enter connection code"
    maxLength={8}
    autoComplete="off"
    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 outline-none focus:ring-2 focus:ring-teal-500 tracking-widest uppercase"
  />
</label>

              {error && (
                <div role="alert" className="flex gap-2 text-sm text-red-600 dark:text-red-400">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  {error}
                </div>
              )}

              {message && (
                <div role="status" className="flex gap-2 text-sm text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={isSending}
                className="w-full rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white font-bold py-3 flex items-center justify-center gap-2"
              >
                {isSending ? (
                  <>
                    <LoaderCircle className="w-5 h-5 animate-spin" />
                    Sending request...
                  </>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5" />
                    Send Connection Request
                  </>
                )}
              </button>
            </form>
<p className="text-xs text-slate-500 dark:text-slate-400 mt-4">
  Enter the code shared by the Senior. They must approve your
  request before you can view their care information.
</p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-7">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center">
                <Users className="w-6 h-6 text-emerald-700 dark:text-emerald-300" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold">Connected Seniors</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Approved connections
                </p>
              </div>
            </div>

            <div className="text-4xl font-extrabold mb-2">
              {connections.length}
            </div>
            <p className="text-slate-500 dark:text-slate-400">
              Senior accounts that have approved your access.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h3 className="text-2xl font-extrabold">Your Senior Connections</h3>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              Only approved connections appear here.
            </p>
          </div>

          {connections.length === 0 ? (
            <div className="rounded-3xl border-2 border-dashed border-slate-300 dark:border-slate-700 p-10 text-center">
              <Users className="w-12 h-12 mx-auto mb-4 text-slate-400" />
              <h4 className="font-bold text-lg">No connected seniors yet</h4>
              <p className="text-slate-500 dark:text-slate-400 mt-2">
                Send a connection request to get started.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {connections.map((connection) => (
                <div
                  key={connection.seniorId}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-teal-100 dark:bg-teal-950 flex items-center justify-center">
                      <HeartHandshake className="w-6 h-6 text-teal-700 dark:text-teal-300" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-extrabold text-lg truncate">
                        {connection.seniorName || 'Senior'}
                      </h4>
                      <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                        <Mail className="w-3 h-3 inline mr-1" />
                        {connection.seniorEmail || 'Email unavailable'}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950 px-3 py-1 rounded-full">
                      Approved
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-4">
                    Read-only connection
                  </p>
                  <button
  type="button"
  onClick={() =>
    setExpandedSeniorId((current) =>
      current === connection.seniorId ? null : connection.seniorId
    )
  }
  className="mt-4 w-full rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold py-3"
>
  {expandedSeniorId === connection.seniorId
    ? 'Hide Care Details'
    : 'View Care Details'}
</button>
{expandedSeniorId === connection.seniorId && (() => {
  const data = seniorData[connection.seniorId];

  if (!data || data.loading) {
    return (
      <div className="mt-5 rounded-xl bg-slate-50 dark:bg-slate-800 p-5 text-center">
        <LoaderCircle className="w-6 h-6 animate-spin mx-auto mb-2 text-teal-600" />
        <p className="text-sm text-slate-500">
          Loading Senior's care information...
        </p>
      </div>
    );
  }

  const profile = data.userProfile;

  return (
    <div className="mt-5 space-y-5 border-t border-slate-200 dark:border-slate-700 pt-5">

      {/* PERSONAL AND HEALTH PROFILE */}
      <section>
        <h5 className="font-extrabold text-lg mb-3">Health Profile</h5>

        {profile ? (
          <div className="grid grid-cols-2 gap-3 text-sm">
            {[
              ['Age', profile.age],
              ['Gender', profile.gender],
              ['Blood Group', profile.bloodGroup],
              ['Date of Birth', profile.dateOfBirth],
              ['Height', profile.height],
              ['Weight', profile.weight],
              ['Allergies', profile.allergies],
              ['Medical Conditions', profile.medicalConditions],
              ['Current Concerns', profile.currentConcerns],
              ['Mobility Limitations', profile.mobilityLimitations],
              ['Dietary Restrictions', profile.dietaryRestrictions],
              ['Doctor', profile.doctorName],
              ['Doctor Contact', profile.doctorContact],
              ['Home Address', profile.homeAddress],
              ['Wellness Goals', profile.wellnessGoals],
            ].filter(([, value]) => value).map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3 min-w-0"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                  {label}
                </p>
                <p className="font-semibold break-words">{value}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No health profile available.</p>
        )}
      </section>

      {/* MEDICATIONS */}
      <section>
        <h5 className="font-extrabold text-lg mb-3">Medications</h5>

        {data.medications.length === 0 ? (
          <p className="text-sm text-slate-500">No medications added.</p>
        ) : (
          <div className="space-y-3">
            {data.medications.map((med) => (
              <div key={med.id} className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4">
                <p className="font-bold">{med.name}</p>
                <p className="text-sm mt-1">Dosage: {med.dosage}</p>
                <p className="text-sm">Frequency: {med.frequency}</p>
                {med.times.length > 0 && (
                  <p className="text-sm">Times: {med.times.join(', ')}</p>
                )}
                {med.instructions && (
                  <p className="text-sm mt-1">Instructions: {med.instructions}</p>
                )}
                {med.notes && (
                  <p className="text-sm mt-1">Notes: {med.notes}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MEDICATION LOGS */}
      <section>
        <h5 className="font-extrabold text-lg mb-3">Medication History</h5>

        {data.medicationLogs.length === 0 ? (
          <p className="text-sm text-slate-500">No medication history available.</p>
        ) : (
          <div className="space-y-2">
            {data.medicationLogs.map((log) => (
              <div key={log.id} className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3 text-sm">
                <p className="font-bold">{log.medicationName}</p>
                <p>{log.scheduledDate} at {log.scheduledTime}</p>
                <p className="capitalize mt-1">
                  Status: <span className="font-bold">{log.status}</span>
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* EMERGENCY CONTACTS */}
      <section>
        <h5 className="font-extrabold text-lg mb-3">Emergency Contacts</h5>

        {data.contacts.length === 0 ? (
          <p className="text-sm text-slate-500">No emergency contacts added.</p>
        ) : (
          <div className="space-y-2">
            {data.contacts.map((contact) => (
              <div key={contact.id} className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3 text-sm">
                <p className="font-bold">
                  {contact.name}
                  {contact.isPrimaryEmergency && (
                    <span className="ml-2 text-xs text-emerald-600">
                      Primary
                    </span>
                  )}
                </p>
                <p>{contact.relationship}</p>
                <p>Phone: {contact.phone}</p>
                {contact.altPhone && <p>Alternate: {contact.altPhone}</p>}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* HOSPITALS */}
      <section>
        <h5 className="font-extrabold text-lg mb-3">Hospitals & Healthcare</h5>

        {data.hospitals.length === 0 ? (
          <p className="text-sm text-slate-500">No healthcare facilities added.</p>
        ) : (
          <div className="space-y-2">
            {data.hospitals.map((hospital) => (
              <div key={hospital.id} className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3 text-sm">
                <p className="font-bold">{hospital.name}</p>
                <p>{hospital.category} {hospital.department && `• ${hospital.department}`}</p>
                {hospital.doctorName && <p>Doctor: {hospital.doctorName}</p>}
                {hospital.address && <p>Address: {hospital.address}</p>}
                {hospital.phone && <p>Phone: {hospital.phone}</p>}
                {hospital.appointmentDate && (
                  <p>Appointment: {hospital.appointmentDate}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* WELLNESS */}
      <section>
        <h5 className="font-extrabold text-lg mb-3">Wellness & Exercise</h5>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4">
          <p className="font-semibold">
            Completed exercises today: {data.completedExercises.length}
          </p>

          {data.aiGuidance ? (
            <>
              {data.aiGuidance.wellnessSummary && (
                <p className="text-sm mt-3">
                  {data.aiGuidance.wellnessSummary}
                </p>
              )}
              {data.aiGuidance.foodGuidanceSummary && (
                <p className="text-sm mt-3">
                  Food guidance: {data.aiGuidance.foodGuidanceSummary}
                </p>
              )}
              {data.aiGuidance.allergyWarnings.length > 0 && (
                <div className="mt-3">
                  <p className="font-bold text-amber-700 dark:text-amber-400">
                    Allergy Warnings
                  </p>
                  {data.aiGuidance.allergyWarnings.map((warning, index) => (
                    <p key={index} className="text-sm mt-1">{warning}</p>
                  ))}
                </div>
              )}
              {data.aiGuidance.safeFoodIdeas.length > 0 && (
                <div className="mt-3">
                  <p className="font-bold">Suggested Foods</p>
                  {data.aiGuidance.safeFoodIdeas.map((food, index) => (
                    <p key={index} className="text-sm mt-1">
                      {food.title}: {food.whySuitable}
                    </p>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-slate-500 mt-2">
              No personalized wellness guidance available.
            </p>
          )}
        </div>
      </section>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        This information is provided in read-only mode. Only the Senior can
        update their care information.
      </p>
    </div>
  );
})()}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
