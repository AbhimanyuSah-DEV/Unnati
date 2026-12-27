// Optional live Gemini AI client with graceful offline fallback.
// API key is read from VITE_GEMINI_API_KEY or user-configured localStorage.
// Never commit real API keys into source control.

import { getGeminiApiKey } from './storageService';

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

export function isGeminiConfigured() {
  return Boolean(getGeminiApiKey());
}

export async function callGeminiTutor({
  prompt,
  language = 'English',
  subject = 'Science',
  standard = 'Class 8',
  page = 1,
  selectedQuote = '',
  mode = 'doubt',
}) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;

  const modeHint = {
    simple: 'Explain in very simple, friendly words suitable for a school student.',
    story: 'Explain using a short, memorable real-world story or analogy.',
    example: 'Give 3 clear everyday life examples relevant to an Indian school student.',
    summary: 'Provide a concise 3-bullet exam-ready summary.',
    doubt: 'Answer step-by-step clearly and warmly.',
  }[mode] || 'Answer clearly and concisely.';

  const systemInstruction = [
    `You are UNNATI, a friendly AI tutor for Maharashtra State Board (Balbharati) students.`,
    `Student context: ${standard}, Subject: ${subject}, Textbook Page: ${page}.`,
    `Language: Reply strictly in ${language} (use natural Devanagari script for Marathi or Hindi).`,
    modeHint,
    `Respond in plain JSON with exact keys: "heading" (short friendly title), "text" (1-2 short sentences), and "bullets" (array of 3 crisp bullet strings). No markdown fences.`,
  ].join('\n');

  const userContent = [
    selectedQuote ? `Selected textbook excerpt:\n"${selectedQuote.slice(0, 1200)}"` : '',
    prompt ? `Student request:\n${prompt}` : `Explain this page / excerpt (${mode}).`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14000);

  try {
    const res = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: 'user', parts: [{ text: userContent }] }],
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

    const parsed = JSON.parse(rawText);
    return {
      heading: parsed.heading || 'Here’s your explanation:',
      text: parsed.text || '',
      bullets: Array.isArray(parsed.bullets) ? parsed.bullets.slice(0, 5) : [],
      citation: `Source: ${subject} Balbharati • ${standard}, Page ${page} (Live Gemini AI)`,
      live: true,
    };
  } catch (err) {
    console.warn('Gemini fallback to offline tutor:', err?.message || err);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
