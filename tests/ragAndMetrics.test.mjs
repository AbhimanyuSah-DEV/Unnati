import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { chunkPageText, retrievePassages } from '../src/services/ragService.js';
import { computeLearningMetrics, toLocalDateKey } from '../src/services/metricsService.js';
import { OFFICIAL_CATALOGUE, getChapterForPdfPage, pdfToPrintedPage } from '../src/data/catalogue.js';

test('chunkPageText splits long text with overlap and preserves metadata', () => {
  const words = Array.from({ length: 500 }, (_, i) => `word${i}`).join(' ');
  const chunks = chunkPageText(
    words,
    {
      bookId: 'sci-8',
      chapterId: 'ch-3',
      chapterNumber: 3,
      chapterTitle: 'Force and Pressure',
      printedPage: 14,
      pdfPage: 24,
    },
    { maxWords: 200, overlapWords: 40 }
  );
  assert.ok(chunks.length >= 3);
  assert.equal(chunks[0].printedPage, 14);
  assert.equal(chunks[0].pdfPage, 24);
  assert.equal(chunks[0].chapterTitle, 'Force and Pressure');
  // Verify overlap between chunk 0 and chunk 1
  assert.ok(chunks[1].text.includes('word160'));
});

test('RAG retrieves exact real chapter pages from Science PDF and rejects unrelated queries', async () => {
  const sciBook = OFFICIAL_CATALOGUE.find((b) => b.id === 'sci-8');
  const doc = await pdfjsLib.getDocument({
    data: new Uint8Array(fs.readFileSync('public/textbooks/class-8/science.pdf')),
  }).promise;

  // Build real chunks from selected pages across distinct chapters
  const samplePages = [11, 24, 33, 38]; // Living World, Force & Pressure, Current Electricity, Inside the Atom
  const allChunks = [];
  for (const pdfPage of samplePages) {
    const p = await doc.getPage(pdfPage);
    const tc = await p.getTextContent();
    const text = tc.items.map((i) => i.str).join(' ');
    const ch = getChapterForPdfPage(sciBook, pdfPage);
    allChunks.push(
      ...chunkPageText(text, {
        bookId: sciBook.id,
        chapterId: ch?.id,
        chapterNumber: ch?.number,
        chapterTitle: ch?.title,
        printedPage: pdfToPrintedPage(sciBook, pdfPage),
        pdfPage,
      })
    );
  }

  const forceRes = retrievePassages('contact and non contact forces pressure', allChunks, { topK: 2 });
  assert.equal(forceRes.isGrounded, true);
  assert.equal(forceRes.passages[0].chapterTitle, 'Force and Pressure');
  assert.equal(forceRes.passages[0].pdfPage, 24);

  const atomRes = retrievePassages('what is meant by matter atom', allChunks, { topK: 2 });
  assert.equal(atomRes.isGrounded, true);
  assert.equal(atomRes.passages[0].chapterTitle, 'Inside the Atom');
  assert.equal(atomRes.passages[0].pdfPage, 38);

  const unrelated = retrievePassages('medieval french renaissance cuisine recipes', allChunks, { topK: 2 });
  assert.equal(unrelated.isGrounded, false);
  assert.equal(unrelated.passages.length, 0);
});

test('computeLearningMetrics returns honest zeroes on empty student data', () => {
  const m = computeLearningMetrics({
    readingEvents: [],
    quizStats: { totalAnswered: 0, totalCorrect: 0, quizzesCompleted: 0, history: [] },
    focusSessions: { totalMinutes: 0, sessions: [] },
    flashcards: [],
    catalogue: OFFICIAL_CATALOGUE,
  });
  assert.equal(m.pagesStudied, 0);
  assert.equal(m.chaptersCompleted, 0);
  assert.equal(m.quizAccuracy, null);
  assert.equal(m.streak, 0);
  assert.equal(m.totalStudyMinutes, 0);
  assert.equal(m.earnedBadges.length, 0);
  assert.equal(m.weeklyMinutes.length, 7);
});

test('computeLearningMetrics deduplicates pages, checks 80% chapter completion, and computes streak', () => {
  const sciBook = OFFICIAL_CATALOGUE.find((b) => b.id === 'sci-8');
  const ch1 = sciBook.chapters[0]; // PDF p11..p15 (5 pages => 4 pages = 80%)
  const now = new Date('2026-12-27T10:00:00').getTime();
  const yesterday = now - 86_400_000;
  const twoDaysAgo = now - 2 * 86_400_000;

  const events = [
    // 4 unique pages in Ch. 1 (repeated p11 twice — must still count as 4 unique pages!)
    { bookId: 'sci-8', pdfPage: 11, activeSeconds: 30, dateKey: toLocalDateKey(now), timestamp: now },
    { bookId: 'sci-8', pdfPage: 11, activeSeconds: 35, dateKey: toLocalDateKey(now), timestamp: now },
    { bookId: 'sci-8', pdfPage: 12, activeSeconds: 20, dateKey: toLocalDateKey(now), timestamp: now },
    { bookId: 'sci-8', pdfPage: 13, activeSeconds: 60, dateKey: toLocalDateKey(yesterday), timestamp: yesterday },
    { bookId: 'sci-8', pdfPage: 14, activeSeconds: 65, dateKey: toLocalDateKey(twoDaysAgo), timestamp: twoDaysAgo },
    // Short 4-second glance on p15 must NOT count as studied
    { bookId: 'sci-8', pdfPage: 15, activeSeconds: 4, dateKey: toLocalDateKey(now), timestamp: now },
  ];

  const m = computeLearningMetrics({
    readingEvents: events,
    quizStats: { totalAnswered: 10, totalCorrect: 8, quizzesCompleted: 2, history: [] },
    focusSessions: { totalMinutes: 25, sessions: [{ minutes: 25, timestamp: now, dateKey: toLocalDateKey(now) }] },
    flashcards: [],
    catalogue: OFFICIAL_CATALOGUE,
    now,
  });

  assert.equal(ch1.pdfStart, 11);
  assert.equal(m.pagesStudied, 4);
  assert.equal(m.chaptersCompleted, 1);
  assert.equal(m.quizAccuracy, 80);
  assert.equal(m.streak, 3);
  assert.ok(m.earnedBadges.includes('Chapter Finisher'));
  assert.ok(m.earnedBadges.includes('3-Day Streak'));
  assert.ok(m.earnedBadges.includes('Sharp Scholar'));
});
