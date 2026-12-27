// Optional live Gemini AI client with multi-turn memory & graceful offline fallback.
// Reads VITE_GEMINI_API_KEY from .env.local or user-configured localStorage.
// Never commit real API keys into source control.

import { getGeminiApiKey } from './storageService';

const DEFAULT_MODEL = (import.meta.env.VITE_AI_MODEL || 'gemini-3.5-flash-lite').trim();

function buildEndpoint(model = DEFAULT_MODEL) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
}

export function isGeminiConfigured() {
  return Boolean(getGeminiApiKey());
}

export function getActiveModelName() {
  return DEFAULT_MODEL;
}

export async function testGeminiConnection(overrideKey) {
  const apiKey = (overrideKey ?? getGeminiApiKey() ?? '').trim();
  if (!apiKey) {
    return { ok: false, message: 'No API key found. Add VITE_GEMINI_API_KEY in .env.local or paste it above.' };
  }

  try {
    const res = await fetch(`${buildEndpoint()}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: 'Reply with only: OK' }] }],
        generationConfig: { maxOutputTokens: 10 },
      }),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      const msg = errData?.error?.message || `HTTP ${res.status}`;
      return { ok: false, message: `Connection failed: ${msg}` };
    }
    return { ok: true, message: `Connected to ${DEFAULT_MODEL}! Live Gemini AI is ready.` };
  } catch (err) {
    return { ok: false, message: `Network error: ${err?.message || 'Could not reach Gemini API'}` };
  }
}

export async function callGeminiTutor({
  prompt,
  language = 'English',
  subject = 'Science',
  standard = 'Class 8',
  page = 1,
  selectedQuote = '',
  mode = 'doubt',
  history = [],
}) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;

  const modeHint =
    {
      simple: 'Explain in very simple, friendly words suitable for a school student.',
      story: 'Explain using a short, memorable real-world story or analogy.',
      example: 'Give 3 clear everyday life examples relevant to an Indian school student.',
      summary: 'Provide a concise 3-bullet exam-ready summary.',
      doubt: 'Answer step-by-step clearly and warmly.',
    }[mode] || 'Answer clearly and concisely.';

  const languageRule =
    language === 'Marathi'
      ? 'CRITICAL: Write EVERY word of "heading", "text", and all "bullets" strictly in natural Marathi using Devanagari script (do NOT reply in English).'
      : language === 'Hindi'
      ? 'CRITICAL: Write EVERY word of "heading", "text", and all "bullets" strictly in natural Hindi using Devanagari script (do NOT reply in English).'
      : 'Write clearly in simple, friendly English.';

  const systemInstruction = [
    `You are UNNATI, a friendly AI tutor for Maharashtra State Board (Balbharati) students.`,
    `Student context: ${standard}, Subject: ${subject}, Textbook Page: ${page}.`,
    languageRule,
    `If the student asks for another example or follow-up, give a fresh, DIFFERENT example instead of repeating earlier ones.`,
    modeHint,
    `Respond in plain JSON with exact keys: "heading" (short friendly title), "text" (1-3 clear sentences), and "bullets" (array of 3 crisp bullet strings). No markdown fences.`,
  ].join('\n');

  // Include recent multi-turn history so follow-up questions keep context
  const recentHistory = Array.isArray(history) ? history.slice(-6) : [];
  const contents = [];

  for (const msg of recentHistory) {
    if (msg.role === 'student' && msg.text) {
      contents.push({ role: 'user', parts: [{ text: msg.text }] });
    } else if (msg.role === 'ai' && (msg.heading || msg.text)) {
      contents.push({
        role: 'model',
        parts: [{ text: [msg.heading, msg.text].filter(Boolean).join(' ') }],
      });
    }
  }

  const userContent = [
    selectedQuote ? `Selected textbook excerpt:\n"${selectedQuote.slice(0, 1200)}"` : '',
    prompt ? `Student request:\n${prompt}` : `Explain this page / excerpt (${mode}).`,
  ]
    .filter(Boolean)
    .join('\n\n');

  contents.push({ role: 'user', parts: [{ text: userContent }] });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 16000);

  try {
    const res = await fetch(`${buildEndpoint()}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: {
          temperature: 0.55,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      throw new Error(`Gemini HTTP ${res.status}`);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!rawText) return null;

    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    const parsed = JSON.parse(cleaned);
    return {
      heading: parsed.heading || 'Here’s your explanation:',
      text: parsed.text || '',
      bullets: Array.isArray(parsed.bullets) ? parsed.bullets.slice(0, 5) : [],
      citation: `Source: ${subject} Balbharati • ${standard}, Page ${page} (${DEFAULT_MODEL})`,
      live: true,
    };
  } catch (err) {
    console.warn('Gemini fallback to offline tutor:', err?.message || err);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
