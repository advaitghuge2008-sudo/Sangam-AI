/**
 * Sangam AI — Multilingual Speech Synthesis Helper (English, Hindi, Marathi)
 *
 * Uses the browser's Web Speech API with graceful voice matching and fallback.
 */

import { LANGUAGES } from '../data/islSigns.js';

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking() {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(text, langId = 'en', callbacks = {}) {
  const { onStart, onEnd, onError } = callbacks;

  if (!text || !text.trim()) {
    onEnd?.();
    return false;
  }

  if (!isSpeechSupported()) {
    onError?.('Web Speech synthesis is not supported in this browser.');
    onEnd?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const langMeta = LANGUAGES.find((l) => l.id === langId) || LANGUAGES[0];
    utterance.lang = langMeta.speechLang;
    utterance.rate = 0.96;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    if (voices && voices.length > 0) {
      const exactVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith(langMeta.speechLang.toLowerCase())
      );
      const fallbackPrefix = voices.find((v) =>
        v.lang.toLowerCase().startsWith(langId.toLowerCase())
      );
      const indianEnglish = voices.find((v) => v.lang.toLowerCase() === 'en-in');
      utterance.voice = exactVoice || fallbackPrefix || indianEnglish || voices[0];
    }

    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();

    window.speechSynthesis.speak(utterance);
    return true;
  } catch (err) {
    onError?.(err?.message || 'Speech playback failed.');
    onEnd?.();
    return false;
  }
}
