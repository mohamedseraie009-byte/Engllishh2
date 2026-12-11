import type { SpeechAccent } from '../types/curriculum';

interface SpeechRecognitionConstructor {
  new (): SpeechRecognitionInstance;
}

interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionResultEvent {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

let sharedAudioCtx: AudioContext | null = null;
let ttsUnlocked = false;

function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function pickBestVoice(accent: SpeechAccent): SpeechSynthesisVoice | undefined {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return undefined;
  const voices = window.speechSynthesis.getVoices();
  const normalized = accent.toLowerCase();
  return (
    voices.find((v) => v.lang.toLowerCase() === normalized) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(normalized.slice(0, 2)))
  );
}

export const speechService = {
  isTtsSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  },

  isSttSupported(): boolean {
    return Boolean(getSpeechRecognitionCtor());
  },

  unlockTts(): void {
    getSharedAudioContext();
    if (!this.isTtsSupported()) return;
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      if (!ttsUnlocked) {
        const primer = new SpeechSynthesisUtterance(' ');
        primer.volume = 0;
        primer.rate = 2;
        window.speechSynthesis.speak(primer);
        ttsUnlocked = true;
      }
    } catch {
      // Ignore browser speech unlock errors gracefully
    }
  },

  speak(text: string, accent: SpeechAccent = 'en-GB', rate = 0.92): void {
    if (!this.isTtsSupported() || !text.trim()) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = accent;
      utterance.rate = rate;
      utterance.pitch = 1.05;

      const matchingVoice = pickBestVoice(accent);
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      window.speechSynthesis.speak(utterance);
      ttsUnlocked = true;
    } catch {
      // Ignore browser speech synthesis playback errors gracefully
    }
  },

  stopSpeaking(): void {
    if (!this.isTtsSupported()) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  },

  playChime(enabled: boolean, kind: 'tap' | 'success' = 'tap'): void {
    if (!enabled) return;
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const now = ctx.currentTime;
      if (kind === 'success') {
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.14);
      } else {
        osc.frequency.setValueAtTime(587.33, now);
      }
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    } catch {
      // Ignore Web Audio restriction errors
    }
  },

  listenOnce(
    accent: SpeechAccent,
    onTranscript: (transcript: string) => void,
    onError: (reason: string) => void,
    onEnd?: () => void
  ): () => void {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      onError('Speech recognition is not supported in this browser.');
      onEnd?.();
      return () => {};
    }

    const recognition = new Ctor();
    recognition.lang = accent;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? '';
      if (transcript) {
        onTranscript(transcript);
      }
    };

    recognition.onerror = (event) => {
      onError(event.error || 'microphone_error');
    };

    recognition.onend = () => {
      onEnd?.();
    };

    try {
      recognition.start();
    } catch {
      onError('Unable to start microphone capture.');
      onEnd?.();
    }

    return () => {
      try {
        recognition.stop();
      } catch {
        // Ignore
      }
    };
  },
};
