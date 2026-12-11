import { useCallback, useState } from 'react';
import { speechService } from '../services/speechService';
import type { SpeechAccent } from '../types/curriculum';

export function useSpeech(accent: SpeechAccent, soundEnabled: boolean) {
  const [speakingText, setSpeakingText] = useState<string | null>(null);

  const speak = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      speechService.playChime(soundEnabled, 'tap');
      setSpeakingText(text);
      speechService.speak(text, accent);
      window.setTimeout(() => {
        setSpeakingText((prev) => (prev === text ? null : prev));
      }, Math.min(4000, Math.max(1200, text.length * 80)));
    },
    [accent, soundEnabled]
  );

  const playTap = useCallback(() => {
    speechService.playChime(soundEnabled, 'tap');
  }, [soundEnabled]);

  const playSuccess = useCallback(() => {
    speechService.playChime(soundEnabled, 'success');
  }, [soundEnabled]);

  return {
    speak,
    playTap,
    playSuccess,
    speakingText,
    ttsSupported: speechService.isTtsSupported(),
    sttSupported: speechService.isSttSupported(),
  };
}
