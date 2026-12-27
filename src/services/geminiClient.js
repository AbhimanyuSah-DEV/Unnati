// Client-side AI service calling our secure server-side proxy (/api/gemini).
// Automatically detects Hinglish, Minglish, or mixed-language prompts and instructs
// the AI to mirror the exact language mix, script, and friendly tone of the student!
// ZERO API keys are ever read, stored, or sent from the browser!

import { GEMINI_GUARDRAIL_POLICY } from './guardrails.js';

const DEFAULT_MODEL = (
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_AI_MODEL) ||
  'gemini-3.5-flash-lite'
).trim();

export function isUsingServerProxy() {
  return true;
}

export function isGeminiConfigured() {
  return true;
}

export function getActiveModelName() {
  return DEFAULT_MODEL;
}

// Detect whether the student wrote/spoke in Hinglish, Minglish, or a mixed language
export function detectLanguageMix(text = '', preferredLanguage = 'English') {
  const raw = String(text || '').trim();
  if (!raw) return { style: preferredLanguage, isMixed: false };

  const hasDevanagari = /[\u0900-\u097F]/.test(raw);
  const hasLatin = /[A-Za-z]{2,}/.test(raw);

  // Mixed script (e.g., "Resistance म्हणजे काय?" or "Force क्या होता है?")
  if (hasDevanagari && hasLatin) {
    return {
      style: preferredLanguage === 'Marathi' ? 'mixed-mr-en' : 'mixed-hi-en',
      isMixed: true,
    };
  }

  // Roman-script Marathi markers (Minglish) vs Roman-script Hindi markers (Hinglish)
  // Score both instead of first-match so shared words like "hota"/"nahi" never misclassify Hinglish as Minglish.
  const lower = raw.toLowerCase();
  const minglishMarkers =
    /\b(mhanje|kay|kasa|kashi|kase|mala|tula|ahe|aahe|nakki|samajla|sang|sanga|soppa|sopya|bhashet|kuthla|karaycha|zala|hoti|pan|aani|tar|mag|bhava|tai|madhe|baddal|krupaya|tumcha|majha)\b/gi;
  const hinglishMarkers =
    /\b(kya|kaise|kaisa|kaisi|hai|hain|hota|hote|nahin|mujhe|mera|meri|mere|tum|tera|samjhao|samajh|batao|bata|bhai|bhaiya|yaar|dost|bahut|thoda|wala|wali|wale|mein|me|aur|lekin|kyunki|matlab|jaise|ise|iska|uski|ye|yeh|wo|woh|karo|karen|karna|chahiye|aasan|kyu|kyun|abhi)\b/gi;

  if (hasLatin) {
    const mrHits = (lower.match(minglishMarkers) || []).length;
    const hiHits = (lower.match(hinglishMarkers) || []).length;
    if (mrHits > 0 || hiHits > 0) {
      if (mrHits > hiHits) return { style: 'minglish', isMixed: true };
      if (hiHits > mrHits) return { style: 'hinglish', isMixed: true };
      return {
        style: preferredLanguage === 'Marathi' ? 'minglish' : 'hinglish',
        isMixed: true,
      };
    }
  }

  if (hasDevanagari) {
    return {
      style: preferredLanguage === 'Marathi' ? 'Marathi' : 'Hindi',
      isMixed: false,
    };
  }

  return { style: preferredLanguage, isMixed: false };
}

function buildLanguageRule(detected, preferredLanguage) {
  switch (detected.style) {
    case 'hinglish':
      return 'CRITICAL LANGUAGE MIRRORING: The student is speaking in Hinglish (Hindi written in Roman/English letters mixed with English). Reply naturally in the EXACT same warm Hinglish style — mixing simple Roman-script Hindi and English words (e.g., "Bilkul! Simple words me dekhte hain...", "iska matlab hai..."). Do NOT reply in pure English or pure Devanagari.';
    case 'minglish':
      return 'CRITICAL LANGUAGE MIRRORING: The student is speaking in Minglish (Marathi written in Roman/English letters mixed with English). Reply naturally in the EXACT same warm Minglish style — mixing simple Roman-script Marathi and English words (e.g., "Nakki! Sopya bhashet samjuya...", "yacha artha asa ki..."). Do NOT reply in pure English or pure Devanagari.';
    case 'mixed-hi-en':
      return 'CRITICAL LANGUAGE MIRRORING: The student mixed Hindi (Devanagari) and English in the same sentence. Mirror the exact same natural mix — write explanations in simple Hindi (Devanagari) while keeping textbook/technical English terms as English words (like "resistance", "current", "force").';
    case 'mixed-mr-en':
      return 'CRITICAL LANGUAGE MIRRORING: The student mixed Marathi (Devanagari) and English in the same sentence. Mirror the exact same natural mix — write explanations in simple Marathi (Devanagari) while keeping textbook/technical English terms as English words (like "resistance", "current", "force").';
    case 'Marathi':
      return 'CRITICAL: Write EVERY word of "heading", "text", and all "bullets" strictly in natural Marathi using Devanagari script (you may keep standard scientific symbols/units).';
    case 'Hindi':
      return 'CRITICAL: Write EVERY word of "heading", "text", and all "bullets" strictly in natural Hindi using Devanagari script (you may keep standard scientific symbols/units).';
    default:
      return preferredLanguage === 'Marathi'
        ? 'Write in simple, friendly Marathi (Devanagari). If the student writes in a mix of languages, mirror their exact mix.'
        : preferredLanguage === 'Hindi'
        ? 'Write in simple, friendly Hindi (Devanagari). If the student writes in a mix of languages, mirror their exact mix.'
        : 'Write clearly in simple, friendly English. If the student mixes languages, mirror their exact language mix.';
  }
}

async function postToProxy(payload, signal) {
  return fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({ model: DEFAULT_MODEL, ...payload }),
  });
}

export async function testGeminiConnection() {
  try {
    const res = await postToProxy({
      contents: [{ role: 'user', parts: [{ text: 'Reply with only: OK' }] }],
      generationConfig: { maxOutputTokens: 10 },
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      const msg = errData?.error?.message || `HTTP ${res.status}`;
      return { ok: false, message: `AI service unavailable: ${msg}` };
    }
    return { ok: true, message: 'AI Tutor is connected and ready!' };
  } catch {
    return { ok: false, message: 'Could not reach AI service. Using offline tutor mode.' };
  }
}

export async function callGeminiTutor({
  prompt,
  language = 'English',
  subject = 'Science',
  standard = 'Class 8',
  chapterTitle = '',
  printedPage = null,
  selectedQuote = '',
  retrievedPassages = [],
  ragMode = 'page',
  mode = 'doubt',
  history = [],
}) {
  const modeHint =
    {
      simple: 'Explain in very simple, friendly words suitable for a school student.',
      story: 'Explain using a short, memorable real-world story or analogy.',
      example: 'Give 3 clear everyday life examples relevant to an Indian school student.',
      summary: 'Provide a concise 3-bullet exam-ready summary.',
      doubt: 'Answer step-by-step clearly and warmly.',
    }[mode] || 'Answer clearly and concisely.';

  // Detect mixed language / Hinglish / Minglish directly from what the student typed/spoke
  const detected = detectLanguageMix(prompt || selectedQuote, language);
  const languageRule = buildLanguageRule(detected, language);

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
    GEMINI_GUARDRAIL_POLICY,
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
    contextBlock
      ? `Verified textbook excerpts (${ragMode === 'rag' ? 'Whole-book' : 'Current page'}):\n${contextBlock}`
      : '',
    selectedQuote ? `Highlighted student excerpt:\n"${selectedQuote.slice(0, 1200)}"` : '',
    prompt ? `Student question:\n${prompt}` : `Explain this textbook content (${mode}).`,
  ]
    .filter(Boolean)
    .join('\n\n');

  contents.push({ role: 'user', parts: [{ text: userContent }] });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 18000);

  try {
    const res = await postToProxy(
      {
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: {
          temperature: 0.5,
          responseMimeType: 'application/json',
        },
      },
      controller.signal
    );

    if (!res.ok) {
      throw new Error(`AI proxy HTTP ${res.status}`);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!rawText) return null;

    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    const parsed = JSON.parse(cleaned);

    let verifiedSources = [];
    if (hasPassages) {
      const pickedIndices = Array.isArray(parsed.usedSources)
        ? parsed.usedSources.filter(
            (n) => Number.isInteger(n) && n >= 1 && n <= retrievedPassages.length
          )
        : [];
      const chosen =
        pickedIndices.length > 0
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
        ? `Source: ${verifiedSources
            .map((s) => (s.printedPage ? `${s.chapterTitle} (p${s.printedPage})` : `${s.chapterTitle}`))
            .join(' • ')}`
        : printedPage
        ? `General guidance (no exact excerpt found on p${printedPage})`
        : 'General AI guidance';

    return {
      heading: parsed.heading || 'Here’s your explanation:',
      text: parsed.text || '',
      bullets: Array.isArray(parsed.bullets) ? parsed.bullets.slice(0, 5) : [],
      citation,
      sources: verifiedSources,
      isGrounded: verifiedSources.length > 0,
      live: true,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
