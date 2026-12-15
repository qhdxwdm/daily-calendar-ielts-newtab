export type SpeechAccent = 'en-GB' | 'en-US';

let cachedVoices: SpeechSynthesisVoice[] = [];
let initialized = false;

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

export function initSpeechEngine(): void {
  if (initialized || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  initialized = true;
  refreshVoices();
  window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
}

function pickPreferredVoice(accent: SpeechAccent): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  if (voices.length === 0) return null;

  const exactMatch = voices.find(
    (v) => v.lang.toLowerCase() === accent.toLowerCase() && /google|natural|enhanced|daniel|samantha|serena/i.test(v.name)
  );
  if (exactMatch) return exactMatch;

  const langMatch = voices.find((v) => v.lang.toLowerCase().startsWith(accent.toLowerCase()));
  if (langMatch) return langMatch;

  const fallbackAccent = accent === 'en-GB' ? 'en-us' : 'en-gb';
  const secondaryMatch = voices.find((v) => v.lang.toLowerCase().startsWith(fallbackAccent));
  if (secondaryMatch) return secondaryMatch;

  return voices.find((v) => v.lang.toLowerCase().startsWith('en')) ?? null;
}

export function speakEnglishText(
  text: string,
  accent: SpeechAccent = 'en-GB',
  options?: {
    rate?: number;
    onStart?: () => void;
    onEnd?: () => void;
  }
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  initSpeechEngine();
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = accent;
  utterance.rate = options?.rate ?? 0.94;
  utterance.pitch = 1.0;

  const voice = pickPreferredVoice(accent);
  if (voice) {
    utterance.voice = voice;
  }

  utterance.onstart = () => options?.onStart?.();
  utterance.onend = () => options?.onEnd?.();
  utterance.onerror = () => options?.onEnd?.();

  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
