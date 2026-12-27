// Pure helpers for PDF highlights, bookmarks, and personal study notes.
// Zero DOM/IndexedDB dependencies so every helper can be unit-tested in Node.

export const HIGHLIGHT_COLOURS = [
  {
    id: 'yellow',
    label: 'General',
    swatch: '#F8D45C',
    fill: 'rgba(255, 224, 102, 0.38)',
    border: 'rgba(217, 169, 0, 0.55)',
    chipBg: '#FFF4CC',
    chipText: '#6E5200',
  },
  {
    id: 'green',
    label: 'Concept',
    swatch: '#46B383',
    fill: 'rgba(70, 179, 131, 0.30)',
    border: 'rgba(23, 107, 80, 0.45)',
    chipBg: '#DDF2E7',
    chipText: '#14533E',
  },
  {
    id: 'pink',
    label: 'Definition',
    swatch: '#E57FB4',
    fill: 'rgba(235, 132, 187, 0.34)',
    border: 'rgba(186, 62, 128, 0.45)',
    chipBg: '#FDE6F2',
    chipText: '#7D2253',
  },
];

export const DEFAULT_BOOKMARK_LABELS = [
  'Important',
  'Revision',
  'Exam Preparation',
  'Read Again',
];

export function getHighlightStyle(colourId) {
  return HIGHLIGHT_COLOURS.find((c) => c.id === colourId) || HIGHLIGHT_COLOURS[0];
}

export function createAnnotationId(prefix = 'ann') {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${rand}`;
}

/**
 * Converts DOMRects relative to a page viewport into normalised [0..1] coordinates
 * and merges adjacent rects on the same line for clean highlighter strokes.
 */
export function normalizeAndMergeRects(rawRects, pageWidth, pageHeight) {
  if (!pageWidth || !pageHeight || !Array.isArray(rawRects)) return [];

  const clean = rawRects
    .filter((r) => r && r.width > 1 && r.height > 1)
    .map((r) => ({
      x: Math.max(0, Math.min(1, r.x / pageWidth)),
      y: Math.max(0, Math.min(1, r.y / pageHeight)),
      w: Math.max(0, Math.min(1, r.width / pageWidth)),
      h: Math.max(0, Math.min(1, r.height / pageHeight)),
    }))
    .filter((r) => r.w > 0.001 && r.h > 0.001)
    .sort((a, b) => (Math.abs(a.y - b.y) > 0.008 ? a.y - b.y : a.x - b.x));

  const merged = [];
  for (const rect of clean) {
    const prev = merged[merged.length - 1];
    const sameLine =
      prev &&
      Math.abs(prev.y - rect.y) < Math.max(prev.h, rect.h) * 0.5 &&
      rect.x <= prev.x + prev.w + 0.015;

    if (sameLine) {
      const right = Math.max(prev.x + prev.w, rect.x + rect.w);
      const bottom = Math.max(prev.y + prev.h, rect.y + rect.h);
      prev.x = Math.min(prev.x, rect.x);
      prev.y = Math.min(prev.y, rect.y);
      prev.w = Math.min(1 - prev.x, right - prev.x);
      prev.h = Math.min(1 - prev.y, bottom - prev.y);
    } else {
      merged.push({ ...rect });
    }
  }
  return merged;
}

/**
 * Extracts surrounding context (prefix, suffix, occurrence index) for robust
 * re-anchoring and duplicate-text disambiguation.
 */
export function extractSelectionContext(pageText = '', selectedText = '', charOffset = -1) {
  const full = String(pageText || '').replace(/\s+/g, ' ');
  const needle = String(selectedText || '').replace(/\s+/g, ' ').trim();
  if (!full || !needle) {
    return { prefixText: '', suffixText: '', occurrenceIndex: 0 };
  }

  let idx = charOffset >= 0 ? charOffset : full.indexOf(needle);
  if (idx < 0) idx = full.toLowerCase().indexOf(needle.toLowerCase());
  if (idx < 0) return { prefixText: '', suffixText: '', occurrenceIndex: -1 };

  // Count how many times the exact substring occurred before idx
  let occurrenceIndex = 0;
  let searchFrom = 0;
  const lowerFull = full.toLowerCase();
  const lowerNeedle = needle.toLowerCase();
  while (searchFrom < idx) {
    const found = lowerFull.indexOf(lowerNeedle, searchFrom);
    if (found < 0 || found >= idx) break;
    occurrenceIndex += 1;
    searchFrom = found + lowerNeedle.length;
  }

  return {
    prefixText: full.slice(Math.max(0, idx - 32), idx).trim(),
    suffixText: full.slice(idx + needle.length, idx + needle.length + 32).trim(),
    occurrenceIndex,
  };
}

/**
 * Validates whether a highlight anchor still matches the current page text.
 * If duplicate sentences exist, uses prefix/suffix context to disambiguate.
 * Returns { status: 'anchored' | 'recoverable', matchIndex: number }.
 */
export function verifyHighlightAnchor(highlight, pageText = '') {
  // Always trust stored normalized rects if they exist and page text isn't loaded yet
  const hasRects = Array.isArray(highlight?.positionData?.rects) && highlight.positionData.rects.length > 0;
  const needle = String(highlight?.selectedText || '').replace(/\s+/g, ' ').trim();
  const full = String(pageText || '').replace(/\s+/g, ' ');

  if (!full || !needle) {
    return { status: hasRects ? 'anchored' : 'recoverable', matchIndex: -1 };
  }

  const lowerFull = full.toLowerCase();
  const lowerNeedle = needle.toLowerCase();
  const matches = [];
  let pos = 0;
  while (pos < lowerFull.length) {
    const hit = lowerFull.indexOf(lowerNeedle, pos);
    if (hit < 0) break;
    matches.push(hit);
    pos = hit + lowerNeedle.length;
  }

  if (matches.length === 0) {
    // Text layer couldn't match exact string — avoid misplacing silently
    return { status: 'recoverable', matchIndex: -1 };
  }

  if (matches.length === 1) {
    return { status: 'anchored', matchIndex: matches[0] };
  }

  // Duplicate text on same page: score by prefix/suffix context
  const pref = String(highlight?.prefixText || '').toLowerCase().trim();
  const suff = String(highlight?.suffixText || '').toLowerCase().trim();
  let bestIdx = matches[0];
  let bestScore = -1;

  for (const m of matches) {
    const aroundBefore = lowerFull.slice(Math.max(0, m - 40), m);
    const aroundAfter = lowerFull.slice(m + lowerNeedle.length, m + lowerNeedle.length + 40);
    let score = 0;
    if (pref && aroundBefore.includes(pref.slice(-16))) score += 2;
    if (suff && aroundAfter.includes(suff.slice(0, 16))) score += 2;
    if (score > bestScore) {
      bestScore = score;
      bestIdx = m;
    }
  }

  if (bestScore > 0) return { status: 'anchored', matchIndex: bestIdx };

  const occ = highlight?.positionData?.occurrenceIndex;
  if (Number.isInteger(occ) && occ >= 0 && occ < matches.length) {
    return { status: 'anchored', matchIndex: matches[occ] };
  }

  return { status: hasRects ? 'anchored' : 'recoverable', matchIndex: matches[0] };
}

/**
 * Sort bookmarks by chapter number first, then PDF page number.
 */
export function sortBookmarks(bookmarks = [], chapters = []) {
  const chOrder = new Map();
  (chapters || []).forEach((ch, idx) => {
    chOrder.set(ch.id, typeof ch.number === 'number' ? ch.number : idx + 1);
    if (ch.title) chOrder.set(ch.title, typeof ch.number === 'number' ? ch.number : idx + 1);
  });

  return [...bookmarks].sort((a, b) => {
    const ca = chOrder.get(a.chapterId) ?? chOrder.get(a.chapterName) ?? 999;
    const cb = chOrder.get(b.chapterId) ?? chOrder.get(b.chapterName) ?? 999;
    if (ca !== cb) return ca - cb;
    return (a.pageNumber || 0) - (b.pageNumber || 0);
  });
}

export function formatShortDate(timestamp) {
  if (!timestamp) return '';
  try {
    return new Date(timestamp).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}
