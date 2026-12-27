// Pure-JS Textbook RAG Chunking & Hybrid BM25-lite Retrieval Engine
// Zero browser dependencies so it is fully unit-testable in Node.

const STOP_WORDS = new Set([
  'the', 'is', 'in', 'of', 'and', 'to', 'a', 'an', 'for', 'on', 'with', 'that', 'this',
  'it', 'as', 'are', 'be', 'by', 'or', 'at', 'from', 'was', 'were', 'has', 'have', 'had',
  'what', 'which', 'who', 'whom', 'why', 'how', 'when', 'where', 'can', 'could', 'would',
  'should', 'will', 'do', 'does', 'did', 'tell', 'me', 'about', 'explain', 'please', 'give',
  'simple', 'words', 'language', 'example', 'examples', 'story', 'summary', 'summarise',
  'summarize', 'page', 'chapter', 'into', 'like', 'very', 'some', 'more', 'all', 'also',
  'their', 'there', 'they', 'we', 'you', 'your', 'our', 'not', 'but', 'if', 'then', 'than',
]);

export function tokenize(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .split(/\s+/)
    .filter((tok) => tok.length >= 2 && !STOP_WORDS.has(tok));
}

export function chunkPageText(text, meta, { maxWords = 240, overlapWords = 35 } = {}) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length < 25) return [];

  const words = clean.split(' ');
  const chunks = [];
  let start = 0;
  let part = 0;

  while (start < words.length) {
    const end = Math.min(words.length, start + maxWords);
    const slice = words.slice(start, end).join(' ').trim();
    if (slice.length >= 25) {
      chunks.push({
        id: `${meta.bookId}:p${meta.pdfPage}:c${part}`,
        bookId: meta.bookId,
        chapterId: meta.chapterId || null,
        chapterNumber: meta.chapterNumber ?? null,
        chapterTitle: meta.chapterTitle || 'Front Matter',
        printedPage: meta.printedPage ?? null,
        pdfPage: meta.pdfPage,
        text: slice,
        wordCount: end - start,
      });
      part += 1;
    }
    if (end >= words.length) break;
    start = Math.max(start + 1, end - overlapWords);
  }

  return chunks;
}

/**
 * Ranks textbook chunks against a query using BM25-lite + exact phrase & title boosts.
 * Returns { passages, isGrounded, maxScore }.
 * Never fabricates citations: returns empty passages & isGrounded=false when confidence is low.
 */
export function retrievePassages(
  query,
  chunks = [],
  { topK = 4, minScore = 1.6, filterChapterId = null, preferPdfPage = null } = {}
) {
  const qTokens = tokenize(query);
  const cleanQuery = String(query || '').toLowerCase().trim();
  if (chunks.length === 0 || (qTokens.length === 0 && cleanQuery.length < 3)) {
    return { passages: [], isGrounded: false, maxScore: 0 };
  }

  const pool = filterChapterId ? chunks.filter((c) => c.chapterId === filterChapterId) : chunks;
  if (pool.length === 0) return { passages: [], isGrounded: false, maxScore: 0 };

  const N = pool.length;
  const docFreq = new Map();
  let totalLen = 0;
  const prepared = pool.map((chunk) => {
    const tokens = tokenize(`${chunk.chapterTitle} ${chunk.text}`);
    totalLen += tokens.length;
    const tf = new Map();
    for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
    for (const t of tf.keys()) docFreq.set(t, (docFreq.get(t) || 0) + 1);
    return { chunk, tf, len: tokens.length };
  });

  const avgdl = Math.max(1, totalLen / N);
  const k1 = 1.3;
  const b = 0.7;

  const scored = [];
  for (const item of prepared) {
    let score = 0;
    let matchedTerms = 0;
    const titleLower = (item.chunk.chapterTitle || '').toLowerCase();
    const textLower = (item.chunk.text || '').toLowerCase();

    for (const qt of new Set(qTokens)) {
      const freq = item.tf.get(qt) || 0;
      if (freq > 0) {
        matchedTerms += 1;
        const df = docFreq.get(qt) || 1;
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        const denom = freq + k1 * (1 - b + (b * item.len) / avgdl);
        score += idf * ((freq * (k1 + 1)) / denom);
      }
      if (titleLower.includes(qt)) score += 1.25;
    }

    // Exact multi-word phrase boost
    if (qTokens.length >= 2) {
      const phrase = qTokens.slice(0, 3).join(' ');
      if (phrase.length >= 6 && textLower.includes(phrase)) score += 2.2;
    }

    // Small proximity boost for the page currently open in the Reader
    if (preferPdfPage && item.chunk.pdfPage === preferPdfPage && score > 0) {
      score += 0.6;
    }

    // Require meaningful term overlap
    if (matchedTerms >= 1 && score >= minScore) {
      scored.push({
        ...item.chunk,
        score: Number(score.toFixed(3)),
        excerpt: item.chunk.text.slice(0, 320).trim() + (item.chunk.text.length > 320 ? '…' : ''),
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const passages = scored.slice(0, topK);
  const maxScore = passages[0]?.score || 0;

  return {
    passages,
    isGrounded: passages.length > 0 && maxScore >= minScore,
    maxScore,
  };
}
