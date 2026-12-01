import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Hospital,
  Navigation,
  Pencil,
  PhoneCall,
  Plus,
  ShieldAlert,
  Volume2,
  X,
} from 'lucide-react';
import {
  EmergencyContact,
  HospitalFacility,
  Medication,
  UserProfile,
} from '../types/care';
import { fetchEmergencyHandoff } from '../services/backendApi';
import { speakText } from '../utils/speech';
import { buildDirectionsUrl } from './HospitalDirectory';

interface InstantHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  emergencyNumber: string;
  contacts: EmergencyContact[];
  medications: Medication[];
  nearestHospital?: HospitalFacility;
  userProfile: UserProfile | null;
  onStartVideoCall: (contactId: string) => void;
  onNavigateContacts: () => void;
  onNavigateHospitals: () => void;
  onUpdateEmergencyNumber?: (num: string) => Promise<void> | void;
}

export const InstantHelpModal: React.FC<InstantHelpModalProps> = ({
  isOpen,
  onClose,
  emergencyNumber,
  contacts,
  medications,
  nearestHospital,
  userProfile,
  onStartVideoCall,
  onNavigateContacts,
  onNavigateHospitals,
  onUpdateEmergencyNumber,
}) => {
  const [confirming911, setConfirming911] = useState(false);
  const [isEditingNumber, setIsEditingNumber] = useState(false);
  const [draftNumber, setDraftNumber] = useState(emergencyNumber);
  const [isSavingNumber, setIsSavingNumber] = useState(false);
  const [numberError, setNumberError] = useState<string | null>(null);
  const [callBanner, setCallBanner] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    setDraftNumber(emergencyNumber);
  }, [emergencyNumber]);

  useEffect(() => {
    if (!isOpen) {
      setConfirming911(false);
      setIsEditingNumber(false);
      setNumberError(null);
      setCallBanner(null);
      setCopiedSummary(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const primaryCaregiver =
    contacts.find((c) => c.isPrimaryEmergency) || contacts[0];

  const handleReadMedicalInfo = () => {
    if (!userProfile || !userProfile.isCompleted) {
      speakText(
        'Your health profile has not been filled in yet. Please open My Profile to add your blood group, allergies, and medical conditions.',
        true
      );
      return;
    }
    const summary = `Medical information for ${userProfile.fullName}. Age ${userProfile.age || 'not listed'}. Blood group ${userProfile.bloodGroup || 'not listed'}. Allergies: ${userProfile.allergies || 'none listed'}. Conditions: ${userProfile.medicalConditions || 'none listed'}. Home address: ${userProfile.homeAddress || 'not listed'}.`;
    speakText(summary, true);
  };

  const handleSimulatedDial = (label: string, phone: string) => {
    setCallBanner(`Dialing ${label} at ${phone}...`);
    speakText(`Dialing ${label}`, true);
  };

  const handleSaveEmergencyNumber = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateEmergencyNumber) return;
    const cleaned = draftNumber.trim();
    if (!cleaned) {
      setNumberError('Please enter a valid emergency number.');
      return;
    }
    setIsSavingNumber(true);
    setNumberError(null);
    try {
      await onUpdateEmergencyNumber(cleaned);
      setIsEditingNumber(false);
      setConfirming911(false);
      const msg = `Emergency Services number updated to ${cleaned}.`;
      setCallBanner(msg);
      speakText(msg, false);
    } catch {
      setNumberError('Could not update the emergency number. Please try again.');
    } finally {
      setIsSavingNumber(false);
    }
  };

  const handleCopyMedicalSummary = async () => {
    const serverHandoff = await fetchEmergencyHandoff({
      userProfile,
      emergencyNumber,
      primaryContact: primaryCaregiver,
      nearestHospital,
      medications,
    });
    const fallbackText = `KINDRED CARE — EMERGENCY SUMMARY\nName: ${userProfile?.fullName || 'Not provided'}\nAge / DOB: ${userProfile?.age || '-'} / ${userProfile?.dateOfBirth || '-'}\nBlood Group: ${userProfile?.bloodGroup || 'Not provided'}\nAllergies: ${userProfile?.allergies || 'None listed'}\nConditions: ${userProfile?.medicalConditions || 'None listed'}\nAddress: ${userProfile?.homeAddress || 'Not provided'}`;
    const summaryText = serverHandoff?.textSummary || fallbackText;
    try {
      await navigator.clipboard.writeText(summaryText);
    } catch {
      // Ignore clipboard restriction
    }
    setCopiedSummary(true);
    window.setTimeout(() => setCopiedSummary(false), 3000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="instant-help-title"
    >
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border-2 border-red-700 dark:border-red-500 rounded-2xl p-6 md:p-8 text-slate-950 dark:text-white my-auto">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-700">
          <div>
            <p className="text-sm font-bold text-red-700 dark:text-red-400">
              Immediate Assistance
            </p>
            <h2
              id="instant-help-title"
              className="text-2xl md:text-3xl font-extrabold tracking-tight mt-1"
            >
              Instant Help Center
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Instant Help"
            className="min-h-[48px] min-w-[48px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 font-bold text-base flex items-center gap-2 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        {callBanner && (
          <div
            role="status"
            className="mt-5 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950 border border-emerald-700 dark:border-emerald-400 text-emerald-950 dark:text-emerald-100 font-bold text-lg flex items-center justify-between gap-4"
          >
            <span>{callBanner}</span>
            <button
              type="button"
              onClick={() => setCallBanner(null)}
              className="text-sm underline font-semibold cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="mt-6 space-y-4">
          {/* 1. Emergency Services (Confirmation Gated + Editable) */}
          <div className="p-5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-700 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-extrabold text-red-900 dark:text-red-200 flex items-center gap-2">
                  <ShieldAlert className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>Emergency Services ({emergencyNumber})</span>
                </h3>
                <p className="text-base text-red-950 dark:text-red-100 mt-1">
                  For urgent medical help, chest pain, or falls.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {onUpdateEmergencyNumber && !isEditingNumber && (
                  <button
                    type="button"
                    onClick={() => {
                      setDraftNumber(emergencyNumber);
                      setNumberError(null);
                      setIsEditingNumber(true);
                    }}
                    className="min-h-[52px] px-4 py-3 rounded-xl bg-white hover:bg-red-100 dark:bg-slate-900 border border-red-400 text-red-900 dark:text-red-200 font-bold text-base flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                    <span>Edit Number</span>
                  </button>
                )}

                {!confirming911 ? (
                  <button
                    type="button"
                    onClick={() => setConfirming911(true)}
                    className="min-h-[56px] px-6 py-3 rounded-xl bg-red-700 hover:bg-red-800 text-white font-extrabold text-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Call {emergencyNumber} Now
                  </button>
                ) : (
                  <div className="flex items-center gap-3 shrink-0">
                    <a
                      href={`tel:${emergencyNumber.replace(/[^\d+]/g, '')}`}
                      onClick={() =>
                        handleSimulatedDial('Emergency Services', emergencyNumber)
                      }
                      className="min-h-[56px] px-5 py-3 rounded-xl bg-red-700 hover:bg-red-800 text-white font-extrabold text-lg flex items-center gap-2 whitespace-nowrap"
                    >
                      <PhoneCall className="w-5 h-5" aria-hidden="true" />
                      <span>Confirm {emergencyNumber}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setConfirming911(false)}
                      className="min-h-[56px] px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-bold text-base cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>

            {isEditingNumber && onUpdateEmergencyNumber && (
              <form
                onSubmit={handleSaveEmergencyNumber}
                className="pt-4 border-t border-red-200 dark:border-red-800 space-y-3"
              >
                {numberError && (
                  <p role="alert" className="text-sm font-bold text-red-800 dark:text-red-200">
                    {numberError}
                  </p>
                )}
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="tel"
                    required
                    aria-label="Emergency Services Number"
                    value={draftNumber}
                    onChange={(e) => setDraftNumber(e.target.value)}
                    placeholder="e.g., 911 or 112"
                    className="flex-1 min-h-[48px] px-4 rounded-xl border-2 border-red-300 dark:border-red-700 bg-white dark:bg-slate-950 text-lg font-mono-nums font-bold"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingNumber(false)}
                      className="min-h-[48px] px-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-bold text-base cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingNumber}
                      className="min-h-[48px] px-5 rounded-xl bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white font-bold text-base cursor-pointer"
                    >
                      {isSavingNumber ? 'Saving...' : 'Save Number'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>

          {/* 2. Primary Emergency Contact */}
          {primaryCaregiver ? (
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-sky-800 dark:text-amber-300">
                  {primaryCaregiver.isPrimaryEmergency
                    ? `Primary Emergency Contact · ${primaryCaregiver.relationship}`
                    : primaryCaregiver.relationship}
                </p>
                <h3 className="text-xl font-extrabold mt-0.5">
                  {primaryCaregiver.name}
                </h3>
                <p className="text-base font-mono-nums text-slate-700 dark:text-slate-200 mt-1">
                  {primaryCaregiver.phone}
                  {primaryCaregiver.altPhone ? ` · Alt: ${primaryCaregiver.altPhone}` : ''}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href={`tel:${primaryCaregiver.phone.replace(/[^\d+]/g, '')}`}
                  onClick={() =>
                    handleSimulatedDial(primaryCaregiver.name, primaryCaregiver.phone)
                  }
                  className="min-h-[52px] px-5 py-3 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-bold text-base flex items-center gap-2 whitespace-nowrap"
                >
                  <PhoneCall className="w-5 h-5" aria-hidden="true" />
                  <span>Call Contact</span>
                </a>
                {primaryCaregiver.supportsVideoCall && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onStartVideoCall(primaryCaregiver.id);
                    }}
                    className="min-h-[52px] px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-base whitespace-nowrap cursor-pointer"
                  >
                    Video Call
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-extrabold">No emergency contact saved</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Add a family member or caregiver for one-tap emergency calling.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateContacts();
                }}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-sky-700 text-white dark:bg-amber-400 dark:text-slate-950 font-bold text-base flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-5 h-5" aria-hidden="true" />
                <span>Add Emergency Contact</span>
              </button>
            </div>
          )}

          {/* 3. Saved Hospital */}
          {nearestHospital ? (
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Hospital className="w-4 h-4" aria-hidden="true" />
                  <span>Saved {nearestHospital.category}</span>
                </p>
                <h3 className="text-xl font-extrabold mt-0.5">
                  {nearestHospital.name}
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-200 mt-1">
                  {nearestHospital.address}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                <a
                  href={`tel:${nearestHospital.phone.replace(/[^\d+]/g, '')}`}
                  onClick={() =>
                    handleSimulatedDial(nearestHospital.name, nearestHospital.phone)
                  }
                  className="min-h-[52px] px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-950 text-white font-bold text-base flex items-center gap-2 whitespace-nowrap"
                >
                  <PhoneCall className="w-5 h-5" aria-hidden="true" />
                  <span>Call</span>
                </a>
                <a
                  href={buildDirectionsUrl(
                    nearestHospital.address,
                    userProfile?.homeAddress
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[52px] px-4 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-base flex items-center gap-2 whitespace-nowrap"
                >
                  <Navigation className="w-5 h-5" aria-hidden="true" />
                  <span>Directions</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-extrabold">No hospital saved yet</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Save your hospital or find nearby emergency care in Maps.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateHospitals();
                }}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-bold text-base whitespace-nowrap cursor-pointer"
              >
                Open Hospitals
              </button>
            </div>
          )}

          {/* 4. Medical ID Summary */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <h3 className="text-lg font-extrabold">
                My Health & Emergency Card
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyMedicalSummary}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 font-bold text-sm flex items-center gap-2 cursor-pointer"
                >
                  {copiedSummary ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                      <span>Copied Summary</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      <span>Copy Summary</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleReadMedicalInfo}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 font-bold text-sm flex items-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  <span>Read Info Aloud</span>
                </button>
              </div>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-base">
              <div>
                <dt className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Name & Age / DOB
                </dt>
                <dd className="font-bold">
                  {userProfile?.fullName || 'Not entered'}
                  {userProfile?.age || userProfile?.dateOfBirth
                    ? ` · ${[userProfile.age ? `${userProfile.age} yrs` : '', userProfile.dateOfBirth].filter(Boolean).join(', ')}`
                    : ''}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Blood Group
                </dt>
                <dd className="font-bold">
                  {userProfile?.bloodGroup || 'Not entered'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Allergies
                </dt>
                <dd className="font-bold text-red-700 dark:text-red-400">
                  {userProfile?.allergies || 'None entered'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-slate-600 dark:text-slate-400">
                  Home Address
                </dt>
                <dd className="font-bold">
                  {userProfile?.homeAddress || 'Not entered'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
};
