// Textbook-grounded Gemini AI client (Phase 9 & Phase 10).
// Supports:
//   - Verified RAG context injection (never fabricates page citations!)
//   - Server-side proxy mode (/api/gemini) when VITE_USE_API_PROXY=true
//   - Local BYO key mode (.env.local or Profile settings) for local demos
//   - Multi-turn conversation history & strict Marathi/Hindi Devanagari rules

import { getGeminiApiKey } from './storageService';

const DEFAULT_MODEL = (import.meta.env.VITE_AI_MODEL || 'gemini-3.5-flash-lite').trim();
const USE_PROXY = String(import.meta.env.VITE_USE_API_PROXY || '').toLowerCase() === 'true';

function buildDirectEndpoint(model = DEFAULT_MODEL) {
  return `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
}

export function isUsingServerProxy() {
  return USE_PROXY;
}

export function isGeminiConfigured() {
  return USE_PROXY || Boolean(getGeminiApiKey());
}

export function getActiveModelName() {
  return DEFAULT_MODEL;
}

async function postToGemini(payload, apiKey, signal) {
  if (USE_PROXY) {
    return fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({ model: DEFAULT_MODEL, ...payload }),
    });
  }
  return fetch(`${buildDirectEndpoint()}?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify(payload),
  });
}

export async function testGeminiConnection(overrideKey) {
  if (USE_PROXY) {
    try {
      const res = await postToGemini(
        {
          contents: [{ role: 'user', parts: [{ text: 'Reply with only: OK' }] }],
          generationConfig: { maxOutputTokens: 10 },
        },
        ''
      );
      if (!res.ok) return { ok: false, message: `Proxy error: HTTP ${res.status}` };
      return { ok: true, message: `Connected via secure /api/gemini proxy (${DEFAULT_MODEL})!` };
    } catch (err) {
      return { ok: false, message: `Proxy unreachable: ${err?.message || 'Unknown error'}` };
    }
  }

  const apiKey = (overrideKey ?? getGeminiApiKey() ?? '').trim();
  if (!apiKey) {
    return {
      ok: false,
      message: 'No API key found. Add VITE_GEMINI_API_KEY in .env.local or paste it above.',
    };
  }

  try {
    const res = await postToGemini(
      {
        contents: [{ role: 'user', parts: [{ text: 'Reply with only: OK' }] }],
        generationConfig: { maxOutputTokens: 10 },
      },
      apiKey
    );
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
  chapterTitle = '',
  printedPage = null,
  pdfPage = null,
  selectedQuote = '',
  retrievedPassages = [],
  ragMode = 'page',
  mode = 'doubt',
  history = [],
}) {
  const apiKey = getGeminiApiKey();
  if (!USE_PROXY && !apiKey) return null;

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

  // Build verified context block from actual extracted PDF passages ONLY
  const hasPassages = Array.isArray(retrievedPassages) && retrievedPassages.length > 0;
  const contextBlock = hasPassages
    ? retrievedPassages
        .slice(0, 4)
        .map((p, i) => {
          const pLabel = p.printedPage ? `Printed p${p.printedPage} (PDF p${p.pdfPage})` : `PDF p${p.pdfPage}`;
          return `[Source ${i + 1}: ${p.chapterTitle || subject} • ${pLabel}]\n${String(p.text || p.excerpt || '').slice(0, 900)}`;
        })
        .join('\n\n')
    : '';

  const groundingRule = hasPassages
    ? 'Ground your explanation strictly in the textbook source excerpts provided below. Never invent page numbers or chapter names that are not listed.'
    : 'No verified textbook excerpt matched this query. Answer helpfully using curriculum knowledge, and state clearly in "text" that no exact page reference was retrieved from the textbook.';

  const systemInstruction = [
    `You are UNNATI, a friendly AI tutor for Indian school students (${standard}, ${subject}).`,
    chapterTitle ? `Current chapter: ${chapterTitle}.` : '',
    languageRule,
    groundingRule,
    `If the student asks for another example or follow-up, give a fresh, DIFFERENT example instead of repeating earlier ones.`,
    modeHint,
    `Respond in plain JSON with exact keys: "heading" (short friendly title), "text" (1-3 clear sentences), "bullets" (array of 3 crisp bullet strings), and "usedSources" (array of 1-based source numbers like [1, 2] that actually supported your answer, or [] if none). No markdown fences.`,
  ]
    .filter(Boolean)
    .join('\n');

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
    contextBlock ? `Verified textbook excerpts (${ragMode === 'rag' ? 'Whole-book RAG' : 'Current page'}):\n${contextBlock}` : '',
    selectedQuote ? `Highlighted student excerpt:\n"${selectedQuote.slice(0, 1200)}"` : '',
    prompt ? `Student question:\n${prompt}` : `Explain this textbook content (${mode}).`,
  ]
    .filter(Boolean)
    .join('\n\n');

  contents.push({ role: 'user', parts: [{ text: userContent }] });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 18000);

  try {
    const res = await postToGemini(
      {
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: {
          temperature: 0.45,
          responseMimeType: 'application/json',
        },
      },
      apiKey,
      controller.signal
    );

    if (!res.ok) {
      throw new Error(`Gemini HTTP ${res.status}`);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!rawText) return null;

    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    const parsed = JSON.parse(cleaned);

    // Derive verified citations STRICTLY from passages actually supplied
    let verifiedSources = [];
    if (hasPassages) {
      const pickedIndices = Array.isArray(parsed.usedSources)
        ? parsed.usedSources.filter((n) => Number.isInteger(n) && n >= 1 && n <= retrievedPassages.length)
        : [];
      const chosen = pickedIndices.length > 0
        ? pickedIndices.map((idx) => retrievedPassages[idx - 1])
        : retrievedPassages.slice(0, 2);

      const seen = new Set();
      verifiedSources = chosen
        .filter((s) => {
          const key = `${s.pdfPage}`;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .map((s) => ({
          chapterTitle: s.chapterTitle || chapterTitle || subject,
          printedPage: s.printedPage ?? null,
          pdfPage: s.pdfPage,
          excerpt: (s.excerpt || s.text || '').slice(0, 140),
        }));
    }

    const citation =
      verifiedSources.length > 0
        ? `Verified: ${verifiedSources
            .map((s) => (s.printedPage ? `${s.chapterTitle} (p${s.printedPage})` : `${s.chapterTitle} (PDF p${s.pdfPage})`))
            .join(' • ')}`
        : printedPage
        ? `General AI guidance (no exact excerpt retrieved on Printed p${printedPage} • PDF p${pdfPage})`
        : 'General AI guidance (no verified textbook passage retrieved)';

    return {
      heading: parsed.heading || 'Here’s your explanation:',
      text: parsed.text || '',
      bullets: Array.isArray(parsed.bullets) ? parsed.bullets.slice(0, 5) : [],
      citation,
      sources: verifiedSources,
      isGrounded: verifiedSources.length > 0,
      live: true,
    };
  } catch (err) {
    console.warn('Gemini fallback to offline tutor:', err?.message || err);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
