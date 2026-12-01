import { AppView } from '../types/care';

export function speakText(text: string, enabled = true): void {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully ignore if browser speech synthesis is restricted
  }
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function playMedicationChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.22;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.48);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 1500);
  } catch {
    // Browser audio may require prior user gesture
  }
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export interface SpeechRecognitionResultEventLike {
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

export function getSpeechRecognitionConstructor():
  | (new () => SpeechRecognitionLike)
  | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export type VoiceAction =
  | { type: 'navigate'; view: AppView; reply: string }
  | { type: 'help'; reply: string }
  | { type: 'exercise'; reply: string }
  | { type: 'call_contact'; query: string; video: boolean; reply: string }
  | { type: 'read_medications'; reply: string }
  | { type: 'take_next_medication'; reply: string }
  | { type: 'toggle_contrast'; enable?: boolean; reply: string }
  | { type: 'increase_text'; reply: string }
  | { type: 'unknown'; reply: string };

export function parseVoiceCommand(rawInput: string): VoiceAction {
  const text = rawInput.toLowerCase().trim();

  if (!text) {
    return {
      type: 'unknown',
      reply:
        'Please say a command such as "Open medications", "Open wellness", "Show hospitals", or "Help me".',
    };
  }

  if (
    text.includes('profile') ||
    text.includes('health details') ||
    text.includes('medical id')
  ) {
    return {
      type: 'navigate',
      view: 'profile',
      reply: 'Opening your personal health profile.',
    };
  }

  if (
    text.includes('food') ||
    text.includes('allergy') ||
    text.includes('wellness') ||
    text.includes('nutrition')
  ) {
    return {
      type: 'navigate',
      view: 'wellness',
      reply: 'Opening Exercise, Wellness, and Food Assistance.',
    };
  }

  if (
    text.includes('exercise') ||
    text.includes('stretch') ||
    text.includes('movement') ||
    text.includes('walk')
  ) {
    return {
      type: 'exercise',
      reply: 'Opening gentle movement guidance tailored to your profile.',
    };
  }

  if (
    text.includes('help') ||
    text.includes('emergency') ||
    text.includes('911') ||
    text.includes('hurt') ||
    text.includes('fall') ||
    text.includes('sos')
  ) {
    return {
      type: 'help',
      reply: 'Opening Instant Help with emergency contacts and your medical summary.',
    };
  }

  if (
    text.includes('read') &&
    (text.includes('med') || text.includes('pill') || text.includes('schedule'))
  ) {
    return {
      type: 'read_medications',
      reply: 'Reading your medication schedule for today.',
    };
  }

  if (
    (text.includes('take') || text.includes('took') || text.includes('mark')) &&
    (text.includes('med') || text.includes('pill') || text.includes('dose'))
  ) {
    return {
      type: 'take_next_medication',
      reply: 'Marking your next due medication as taken.',
    };
  }

  if (
    text.includes('hospital') ||
    text.includes('clinic') ||
    text.includes('urgent care') ||
    text.includes('pharmacy') ||
    text.includes('nearby')
  ) {
    return {
      type: 'navigate',
      view: 'hospitals',
      reply: 'Opening your hospitals and nearby healthcare assistance.',
    };
  }

  if (
    text.includes('medication') ||
    text.includes('medicine') ||
    text.includes('pill') ||
    text.includes('reminder')
  ) {
    return {
      type: 'navigate',
      view: 'medications',
      reply: 'Opening your medication reminders.',
    };
  }

  if (text.includes('video') || text.includes('face')) {
    return {
      type: 'navigate',
      view: 'videocall',
      reply: 'Opening simplified video calling.',
    };
  }

  if (text.includes('contrast') || text.includes('dark')) {
    return {
      type: 'toggle_contrast',
      reply: 'Switching display contrast mode.',
    };
  }

  if (
    text.includes('bigger') ||
    text.includes('larger') ||
    text.includes('text size')
  ) {
    return {
      type: 'increase_text',
      reply: 'Increasing text size for easier reading.',
    };
  }

  if (
    text.includes('home') ||
    text.includes('dashboard') ||
    text.includes('main') ||
    text.includes('back')
  ) {
    return {
      type: 'navigate',
      view: 'home',
      reply: 'Returning to the main dashboard.',
    };
  }

  return {
    type: 'unknown',
    reply: `I heard "${rawInput}". Try saying "Open medications", "Open wellness", "Show hospitals", or "Help me".`,
  };
}

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const hour = Number(hStr);
  const minute = Number(mStr);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return time24;
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${ampm}`;
}
