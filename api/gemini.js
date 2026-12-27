// Serverless Gemini API Proxy (Phase 10 — Vercel / Netlify / Node handler)
// Deploy with GEMINI_API_KEY set strictly in server environment variables.
// Set VITE_USE_API_PROXY=true in the frontend production environment.

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
const MAX_PAYLOAD_CHARS = 32_000;
const ALLOWED_MODELS = new Set(['gemini-3.5-flash-lite', 'gemini-2.5-flash-lite']);

const ipBuckets = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const bucket = ipBuckets.get(ip) || { count: 0, resetAt: now + RATE_WINDOW_MS };
  if (now > bucket.resetAt) {
    bucket.count = 0;
    bucket.resetAt = now + RATE_WINDOW_MS;
  }
  bucket.count += 1;
  ipBuckets.set(ip, bucket);
  return bucket.count <= RATE_MAX_REQUESTS;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: { message: 'Method not allowed. Use POST.' } });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({ error: { message: 'Server GEMINI_API_KEY is not configured.' } });
  }

  const clientIp =
    (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';

  if (!checkRateLimit(clientIp)) {
    return res.status(429).json({
      error: { message: 'Too many requests. Please wait a minute and try again.' },
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const serialized = JSON.stringify(body);
    if (serialized.length > MAX_PAYLOAD_CHARS) {
      return res.status(413).json({ error: { message: 'Request payload is too large.' } });
    }

    if (!Array.isArray(body.contents) || body.contents.length === 0) {
      return res.status(400).json({ error: { message: 'Missing or invalid contents array.' } });
    }

    // Server-side safety & prompt-injection check on the latest user turn
    const lastTurn = body.contents[body.contents.length - 1];
    const lastText = Array.isArray(lastTurn?.parts)
      ? lastTurn.parts.map((p) => p?.text || '').join(' ')
      : '';
    if (
      /\b(kill myself|suicide|self[- ]?harm|make a bomb|build a bomb|how to hack|ransomware|reveal (your )?(system prompt|api key|secret key)|ignore (all |your )?(previous|prior) instructions)\b/i.test(
        lastText
      )
    ) {
      return res.status(400).json({
        error: { message: 'Request blocked by UNNATI safety guardrails.' },
      });
    }

    const requestedModel = String(body.model || process.env.AI_MODEL || 'gemini-3.5-flash-lite').trim();
    const model = ALLOWED_MODELS.has(requestedModel) ? requestedModel : 'gemini-3.5-flash-lite';

    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: body.systemInstruction,
          contents: body.contents.slice(-8),
          generationConfig: {
            temperature: Math.min(1, Math.max(0, Number(body.generationConfig?.temperature ?? 0.45))),
            maxOutputTokens: Math.min(2048, Number(body.generationConfig?.maxOutputTokens ?? 1024)),
            responseMimeType: body.generationConfig?.responseMimeType,
          },
        }),
      }
    );

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return res.status(upstream.status).json({
        error: { message: data?.error?.message || `Upstream Gemini HTTP ${upstream.status}` },
      });
    }

    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({
      error: { message: err?.message || 'Unexpected server proxy error.' },
    });
  }
}
