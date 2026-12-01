import React, { useEffect, useState } from 'react';
import { Mic, MicOff, Send, Volume2, X } from 'lucide-react';
import { getSpeechRecognitionConstructor } from '../utils/speech';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  isListening: boolean;
  lastTranscript: string;
  lastReply: string;
  voiceError: string | null;
  onStartListening: () => void;
  onStopListening: () => void;
  onExecuteCommand: (commandText: string) => void;
  onClose: () => void;
}

const SAMPLE_COMMANDS = [
  'Read my medications',
  'Open medications',
  'Open wellness',
  'Open my profile',
  'Show local hospitals',
  'Help me',
];

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  isListening,
  lastTranscript,
  lastReply,
  voiceError,
  onStartListening,
  onStopListening,
  onExecuteCommand,
  onClose,
}) => {
  const [manualCommand, setManualCommand] = useState('');
  const speechSupported = Boolean(getSpeechRecognitionConstructor());

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCommand.trim()) return;
    onExecuteCommand(manualCommand.trim());
    setManualCommand('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-modal-title"
    >
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border-2 border-sky-700 dark:border-amber-400 rounded-2xl p-6 md:p-8 text-slate-950 dark:text-white my-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-700">
          <div>
            <p className="text-sm font-bold text-sky-800 dark:text-amber-300">
              Hands-Free Navigation
            </p>
            <h2
              id="voice-modal-title"
              className="text-2xl md:text-3xl font-extrabold tracking-tight mt-1"
            >
              Voice Control
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Voice Control"
            className="min-h-[48px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 font-bold text-base flex items-center gap-2 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        {/* Microphone Action Area */}
        <div className="mt-6 flex flex-col items-center text-center p-6 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={isListening ? onStopListening : onStartListening}
            className={`w-24 h-24 rounded-full flex items-center justify-center transition-transform active:scale-95 cursor-pointer border-4 ${
              isListening
                ? 'bg-red-700 border-red-300 text-white'
                : 'bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:hover:bg-amber-300 border-sky-200 dark:border-amber-200 text-white dark:text-slate-950'
            }`}
            aria-label={isListening ? 'Stop Listening' : 'Start Listening'}
          >
            {isListening ? (
              <MicOff className="w-10 h-10" aria-hidden="true" />
            ) : (
              <Mic className="w-10 h-10" aria-hidden="true" />
            )}
          </button>

          <p className="mt-4 text-xl font-extrabold">
            {isListening
              ? 'Listening now — speak clearly'
              : speechSupported
                ? 'Tap the microphone button and speak'
                : 'Tap any quick command below or type a command'}
          </p>

          {voiceError && (
            <p className="mt-2 text-base font-semibold text-red-700 dark:text-red-300">
              {voiceError}
            </p>
          )}

          {lastTranscript && (
            <div className="mt-4 w-full p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-left">
              <p className="text-xs font-bold text-slate-600 dark:text-slate-400">
                You said
              </p>
              <p className="text-lg font-bold mt-0.5">"{lastTranscript}"</p>
            </div>
          )}

          {lastReply && (
            <div className="mt-3 w-full p-4 rounded-xl bg-sky-50 dark:bg-slate-950 border border-sky-300 dark:border-amber-400 text-left flex items-start gap-3">
              <Volume2
                className="w-5 h-5 mt-1 shrink-0 text-sky-800 dark:text-amber-300"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-bold text-sky-800 dark:text-amber-300">
                  Assistant Response
                </p>
                <p className="text-base font-bold mt-0.5">{lastReply}</p>
              </div>
            </div>
          )}
        </div>

        {/* One-Tap Quick Voice Commands */}
        <div className="mt-6">
          <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-200 mb-3">
            Try saying or tapping a command
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SAMPLE_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => onExecuteCommand(cmd)}
                className="min-h-[48px] px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 font-bold text-base text-left cursor-pointer transition-colors"
              >
                "{cmd}"
              </button>
            ))}
          </div>
        </div>

        {/* Type Command Fallback */}
        <form onSubmit={handleSubmit} className="mt-6 flex gap-3">
          <label htmlFor="manual-voice-command" className="sr-only">
            Type a voice command
          </label>
          <input
            id="manual-voice-command"
            type="text"
            value={manualCommand}
            onChange={(e) => setManualCommand(e.target.value)}
            placeholder="Or type a command (e.g., Open medications)..."
            className="flex-1 min-h-[48px] px-4 py-2 rounded-xl bg-white dark:bg-slate-950 border-2 border-slate-300 dark:border-slate-600 text-base font-medium text-slate-950 dark:text-white"
          />
          <button
            type="submit"
            className="min-h-[48px] px-5 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-amber-300 text-white font-bold text-base flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Run</span>
          </button>
        </form>
      </div>
    </div>
  );
};
