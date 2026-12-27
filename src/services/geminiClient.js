// Client-side AI service calling our secure server-side proxy (/api/gemini).
// ZERO API keys are ever read, stored, or sent from the browser!

const DEFAULT_MODEL = (import.meta.env.VITE_AI_MODEL || 'gemini-3.5-flash-lite').trim();

export function isUsingServerProxy() {
  return true;
}

export function isGeminiConfigured() {
  return true;
}

export function getActiveModelName() {
  return DEFAULT_MODEL;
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
  pdfPage = null,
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

  const languageRule =
    language === 'Marathi'
      ? 'CRITICAL: Write EVERY word of "heading", "text", and all "bullets" strictly in natural Marathi using Devanagari script (do NOT reply in English).'
      : language === 'Hindi'
      ? 'CRITICAL: Write EVERY word of "heading", "text", and all "bullets" strictly in natural Hindi using Devanagari script (do NOT reply in English).'
      : 'Write clearly in simple, friendly English.';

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
          temperature: 0.45,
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
