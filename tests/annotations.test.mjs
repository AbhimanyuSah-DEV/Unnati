import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HIGHLIGHT_COLOURS,
  normalizeAndMergeRects,
  extractSelectionContext,
  verifyHighlightAnchor,
  sortBookmarks,
} from '../src/services/annotationService.js';

test('HIGHLIGHT_COLOURS exposes exact three soft highlight colours (yellow, green, pink)', () => {
  assert.deepEqual(
    HIGHLIGHT_COLOURS.map((c) => c.id),
    ['yellow', 'green', 'pink']
  );
  for (const c of HIGHLIGHT_COLOURS) {
    assert.match(c.fill, /^rgba\(/, 'Highlight fill must be semi-transparent rgba');
  }
});

test('normalizeAndMergeRects normalizes coords to [0..1] and merges same-line rects', () => {
  const merged = normalizeAndMergeRects(
    [
      { x: 100, y: 200, width: 80, height: 20 },
      { x: 184, y: 200, width: 70, height: 20 },
      { x: 100, y: 230, width: 120, height: 20 },
    ],
    1000,
    1000
  );
  assert.equal(merged.length, 2);
  assert.ok(Math.abs(merged[0].x - 0.1) < 0.001);
  assert.ok(Math.abs(merged[0].w - 0.154) < 0.002);
  assert.ok(Math.abs(merged[1].y - 0.23) < 0.001);
});

test('extractSelectionContext & verifyHighlightAnchor disambiguate duplicate text', () => {
  const pageText =
    'In chapter one, force changes motion. Later we note that force changes motion again in friction.';
  const ctx2 = extractSelectionContext(pageText, 'force changes motion', pageText.lastIndexOf('force'));
  assert.equal(ctx2.occurrenceIndex, 1);
  assert.match(ctx2.prefixText, /note that/i);
  assert.match(ctx2.suffixText, /again/i);

  const good = verifyHighlightAnchor(
    {
      selectedText: 'force changes motion',
      prefixText: ctx2.prefixText,
      suffixText: ctx2.suffixText,
      positionData: { rects: [{ x: 0.1, y: 0.5, w: 0.3, h: 0.02 }], occurrenceIndex: 1 },
    },
    pageText
  );
  assert.equal(good.status, 'anchored');
  assert.equal(good.matchIndex, pageText.lastIndexOf('force'));

  // Missing text becomes recoverable instead of placed at wrong location
  const missing = verifyHighlightAnchor(
    {
      selectedText: 'nonexistent textbook quote',
      positionData: { rects: [] },
    },
    pageText
  );
  assert.equal(missing.status, 'recoverable');
});

test('sortBookmarks sorts by chapter order then PDF page number', () => {
  const chapters = [
    { id: 'ch-1', number: 1, title: 'Living World' },
    { id: 'ch-3', number: 3, title: 'Force and Pressure' },
  ];
  const sorted = sortBookmarks(
    [
      { id: 'b1', chapterId: 'ch-3', pageNumber: 30 },
      { id: 'b2', chapterId: 'ch-1', pageNumber: 14 },
      { id: 'b3', chapterId: 'ch-1', pageNumber: 12 },
    ],
    chapters
  );
  assert.deepEqual(
    sorted.map((b) => b.id),
    ['b3', 'b2', 'b1']
  );
});
