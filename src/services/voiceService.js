// Browser Web Speech API wrapper (Text-to-Speech + Speech Recognition)
// Gracefully falls back when browser APIs are unavailable.

const LANG_TAGS = {
  English: 'en-IN',
  Marathi: 'mr-IN',
  Hindi: 'hi-IN',
};

export function getSpeechTag(language = 'English') {
  return LANG_TAGS[language] || 'en-IN';
}

export function isTtsSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function isRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function speakText(text, language = 'English', { onStart, onEnd, onError } = {}) {
  if (!isTtsSupported() || !text) {
    onEnd?.();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const tag = getSpeechTag(language);
    utter.lang = tag;
    utter.rate = 0.96;
    utter.pitch = 1.0;

    // Pick a matching voice when available
    const voices = window.speechSynthesis.getVoices?.() || [];
    const match =
      voices.find((v) => v.lang === tag) ||
      voices.find((v) => v.lang.startsWith(tag.slice(0, 2)));
    if (match) utter.voice = match;

    utter.onstart = () => onStart?.();
    utter.onend = () => onEnd?.();
    utter.onerror = (err) => onError?.(err);

    window.speechSynthesis.speak(utter);
    return true;
  } catch (err) {
    onError?.(err);
    return false;
  }
}

export function stopSpeaking() {
  if (isTtsSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function startListening(language = 'English', { onResult, onEnd, onError } = {}) {
  if (!isRecognitionSupported()) return null;
  try {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new Recognition();
    rec.lang = getSpeechTag(language);
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) onResult?.(transcript);
    };
    rec.onerror = (err) => onError?.(err);
    rec.onend = () => onEnd?.();

    rec.start();
    return rec;
  } catch (err) {
    onError?.(err);
    return null;
  }
}
