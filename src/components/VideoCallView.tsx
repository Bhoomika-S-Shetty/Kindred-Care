import React, { useEffect, useRef, useState } from 'react';
import {
  Captions,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Plus,
  Video,
  VideoOff,
  Volume2,
} from 'lucide-react';
import { EmergencyContact } from '../types/care';
import { speakText } from '../utils/speech';
import { AvatarPortrait } from './AvatarPortrait';

interface VideoCallViewProps {
  contacts: EmergencyContact[];
  initialContactId: string | null;
  onClearInitialContact: () => void;
  onNavigateHomeForContacts: () => void;
}

const CALL_PROMPTS = [
  'Hello! It is wonderful to connect with you today.',
  'How are you feeling today?',
  'Let me know if you need help with groceries, rides, or medications.',
  'Take your time speaking—no rush at all.',
];

export const VideoCallView: React.FC<VideoCallViewProps> = ({
  contacts,
  initialContactId,
  onClearInitialContact,
  onNavigateHomeForContacts,
}) => {
  const videoContacts = contacts.filter((c) => c.supportsVideoCall);
  const [activeContactId, setActiveContactId] = useState<string | null>(
    initialContactId
  );
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraNotice, setCameraNotice] = useState<string | null>(null);
  const [captionIndex, setCaptionIndex] = useState(0);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (initialContactId) {
      setActiveContactId(initialContactId);
      onClearInitialContact();
    }
  }, [initialContactId, onClearInitialContact]);

  const activeContact =
    videoContacts.find((c) => c.id === activeContactId) || null;

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  };

  useEffect(() => {
    if (!activeContact) {
      stopCameraStream();
      setElapsedSeconds(0);
      setIsMicMuted(false);
      setIsCameraOff(false);
      return;
    }

    speakText(`Starting video call with ${activeContact.name}`, true);

    let cancelled = false;
    async function startPreview() {
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setCameraNotice('Camera preview unavailable in this browser.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        setCameraReady(true);
        setCameraNotice(null);
      } catch {
        setCameraReady(false);
        setCameraNotice('Camera access not enabled — audio & portrait mode active.');
      }
    }

    startPreview();

    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    const captionTimer = window.setInterval(() => {
      setCaptionIndex((prev) => (prev + 1) % CALL_PROMPTS.length);
    }, 7000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.clearInterval(captionTimer);
      stopCameraStream();
    };
  }, [activeContact]);

  const handleToggleMic = () => {
    const nextMuted = !isMicMuted;
    setIsMicMuted(nextMuted);
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((t) => {
        t.enabled = !nextMuted;
      });
    }
  };

  const handleToggleCamera = () => {
    const nextOff = !isCameraOff;
    setIsCameraOff(nextOff);
    if (streamRef.current) {
      streamRef.current.getVideoTracks().forEach((t) => {
        t.enabled = !nextOff;
      });
    }
  };

  const handleEndCall = () => {
    stopCameraStream();
    setActiveContactId(null);
    speakText('Video call ended.', true);
  };

  const formatDuration = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  // Stage 1: Simplified Contact Picker (or Empty State)
  if (!activeContact) {
    return (
      <div className="space-y-8">
        <div className="pb-6 border-b border-slate-200 dark:border-slate-700">
          <p className="text-base font-bold text-sky-800 dark:text-amber-300">
            One-Tap Face-to-Face Calling
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mt-1">
            Who would you like to video call?
          </h1>
          <p className="text-lg text-slate-700 dark:text-slate-300 mt-2">
            Tap any green button below to start a clear, full-screen video call with large controls.
          </p>
        </div>

        {videoContacts.length === 0 ? (
          <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 text-center max-w-2xl mx-auto space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center justify-center mx-auto">
              <Video className="w-9 h-9" aria-hidden="true" />
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold">
              No video call contacts added yet
            </h2>
            <p className="text-lg text-slate-700 dark:text-slate-300">
              Add a family member or caregiver in Emergency Contacts and mark them for Video Calling.
            </p>
            <button
              type="button"
              onClick={onNavigateHomeForContacts}
              className="min-h-[56px] px-8 py-3.5 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 text-white font-extrabold text-lg inline-flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-6 h-6" aria-hidden="true" />
              <span>Add Emergency Contact</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {videoContacts.map((contact) => (
              <div
                key={contact.id}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-600 flex flex-col justify-between gap-6"
              >
                <div className="flex flex-col items-center text-center">
                  <AvatarPortrait
                    variant={contact.avatarVariant}
                    name={contact.name}
                    size="lg"
                  />
                  <p className="text-sm font-bold text-slate-600 dark:text-slate-300 mt-4">
                    {contact.relationship}
                  </p>
                  <h2 className="text-2xl font-extrabold mt-1">{contact.name}</h2>
                  <p className="text-base font-mono-nums text-slate-700 dark:text-slate-300 mt-1">
                    {contact.phone}
                  </p>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setActiveContactId(contact.id)}
                    className="w-full min-h-[56px] px-5 py-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 text-white font-extrabold text-lg flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <Video className="w-6 h-6" aria-hidden="true" />
                    <span>Start Video Call</span>
                  </button>

                  <a
                    href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}
                    className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 font-bold text-base flex items-center justify-center gap-2"
                  >
                    <PhoneCall className="w-5 h-5" aria-hidden="true" />
                    <span>Voice Call Only</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Stage 2: Active Video Call Screen
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-700">
        <div>
          <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
            Connected <span aria-hidden="true">·</span>{' '}
            <span className="font-mono-nums">{formatDuration(elapsedSeconds)}</span>
          </p>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Video Call with {activeContact.name}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setShowCaptions((prev) => !prev)}
          aria-pressed={showCaptions}
          className={`min-h-[48px] px-4 py-2.5 rounded-xl font-bold text-base flex items-center gap-2 border cursor-pointer ${
            showCaptions
              ? 'bg-sky-700 text-white border-sky-700 dark:bg-amber-400 dark:text-slate-950 dark:border-amber-400'
              : 'bg-slate-100 text-slate-950 border-slate-300 dark:bg-slate-800 dark:text-white dark:border-slate-600'
          }`}
        >
          <Captions className="w-5 h-5" aria-hidden="true" />
          <span>{showCaptions ? 'Captions: On' : 'Captions: Off'}</span>
        </button>
      </div>

      <div className="relative rounded-2xl overflow-hidden bg-slate-900 border-2 border-slate-700 min-h-[400px] md:min-h-[480px] flex flex-col justify-between p-6 text-white">
        <div className="flex items-center justify-between gap-4">
          <div className="px-4 py-2 rounded-xl bg-slate-950/80 border border-slate-700">
            <p className="text-base font-extrabold">{activeContact.name}</p>
            <p className="text-sm text-slate-300">{activeContact.relationship}</p>
          </div>
          <button
            type="button"
            onClick={() => speakText(CALL_PROMPTS[captionIndex], true)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-600 font-bold text-sm flex items-center gap-2 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" aria-hidden="true" />
            <span>Repeat Audio</span>
          </button>
        </div>

        <div className="my-6 flex flex-col items-center justify-center text-center">
          <AvatarPortrait
            variant={activeContact.avatarVariant}
            name={activeContact.name}
            size="xl"
          />
          <p className="mt-4 text-lg font-bold text-slate-200">
            {activeContact.name} is on the call
          </p>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          {showCaptions ? (
            <div
              role="region"
              aria-label="Live Call Captions"
              className="flex-1 p-4 rounded-xl bg-slate-950/90 border border-slate-600 max-w-2xl"
            >
              <p className="text-xs font-bold text-amber-300">
                Call Prompts ({activeContact.name})
              </p>
              <p className="text-lg md:text-xl font-bold text-white mt-1 leading-snug">
                "{CALL_PROMPTS[captionIndex]}"
              </p>
            </div>
          ) : (
            <div />
          )}

          <div className="w-44 h-32 rounded-xl overflow-hidden bg-slate-800 border-2 border-slate-500 flex items-center justify-center shrink-0 self-end">
            {cameraReady && !isCameraOff ? (
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="p-3 text-center">
                <p className="text-xs font-bold text-slate-200">
                  {isCameraOff ? 'Your Camera Is Off' : 'Your Video Preview'}
                </p>
                {cameraNotice && !isCameraOff && (
                  <p className="text-[11px] text-slate-400 mt-1">
                    {cameraNotice}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={handleToggleMic}
          aria-pressed={isMicMuted}
          className={`min-h-[68px] px-6 py-4 rounded-2xl font-extrabold text-lg flex items-center justify-center gap-3 border-2 cursor-pointer transition-colors ${
            isMicMuted
              ? 'bg-amber-400 text-slate-950 border-amber-500'
              : 'bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-950 dark:text-white border-slate-300 dark:border-slate-600'
          }`}
        >
          {isMicMuted ? (
            <MicOff className="w-6 h-6" aria-hidden="true" />
          ) : (
            <Mic className="w-6 h-6" aria-hidden="true" />
          )}
          <span>{isMicMuted ? 'Unmute Mic' : 'Mute Mic'}</span>
        </button>

        <button
          type="button"
          onClick={handleToggleCamera}
          aria-pressed={isCameraOff}
          className={`min-h-[68px] px-6 py-4 rounded-2xl font-extrabold text-lg flex items-center justify-center gap-3 border-2 cursor-pointer transition-colors ${
            isCameraOff
              ? 'bg-amber-400 text-slate-950 border-amber-500'
              : 'bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-950 dark:text-white border-slate-300 dark:border-slate-600'
          }`}
        >
          {isCameraOff ? (
            <VideoOff className="w-6 h-6" aria-hidden="true" />
          ) : (
            <Video className="w-6 h-6" aria-hidden="true" />
          )}
          <span>{isCameraOff ? 'Turn On Camera' : 'Turn Off Camera'}</span>
        </button>

        <button
          type="button"
          onClick={handleEndCall}
          className="min-h-[68px] px-6 py-4 rounded-2xl bg-red-700 hover:bg-red-800 text-white font-extrabold text-lg flex items-center justify-center gap-3 cursor-pointer"
        >
          <PhoneOff className="w-6 h-6" aria-hidden="true" />
          <span>End Call</span>
        </button>
      </div>
    </div>
  );
};
