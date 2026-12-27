import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  OFFICIAL_CATALOGUE,
  printedToPdfPage,
  pdfToPrintedPage,
  getChapterForPdfPage,
  formatPageBadge,
} from '../src/data/catalogue.js';

const science = OFFICIAL_CATALOGUE.find((b) => b.id === 'sci-8');
const maths = OFFICIAL_CATALOGUE.find((b) => b.id === 'math-8');

test('Verified Science and Maths textbooks exist with exact PDF counts and +10 offsets', () => {
  assert.ok(science, 'sci-8 missing');
  assert.ok(maths, 'math-8 missing');
  assert.equal(science.pdfPageCount, 148);
  assert.equal(science.printedPageOffset, 10);
  assert.equal(science.chapters.length, 19);
  assert.equal(maths.pdfPageCount, 132);
  assert.equal(maths.printedPageOffset, 10);
  assert.equal(maths.chapters.filter((c) => c.kind === 'chapter').length, 17);
  assert.equal(maths.chapters.filter((c) => c.kind === 'exercise').length, 2);
});

test('Chapter ranges are contiguous, non-overlapping, and obey pdfPage = printedPage + offset', () => {
  for (const book of OFFICIAL_CATALOGUE.filter((b) => b.verificationStatus === 'verified-local')) {
    let expectedPrintedStart = 1;
    for (const ch of book.chapters) {
      assert.equal(ch.printedStart, expectedPrintedStart, `${book.id} gap/overlap before ${ch.title}`);
      assert.ok(ch.printedEnd >= ch.printedStart, `${book.id} invalid range in ${ch.title}`);
      assert.equal(ch.pdfStart, ch.printedStart + book.printedPageOffset);
      assert.equal(ch.pdfEnd, ch.printedEnd + book.printedPageOffset);
      assert.ok(ch.pdfEnd <= book.pdfPageCount, `${book.id} ${ch.title} exceeds pdfPageCount`);
      expectedPrintedStart = ch.printedEnd + 1;
    }
  }
});

test('Offset helpers correctly distinguish front matter from printed pages', () => {
  assert.equal(pdfToPrintedPage(science, 1), null);
  assert.equal(pdfToPrintedPage(science, 10), null);
  assert.equal(pdfToPrintedPage(science, 11), 1);
  assert.equal(printedToPdfPage(science, 28), 38);
  assert.equal(formatPageBadge(science, 5), 'Front Matter • PDF p5');
  assert.equal(formatPageBadge(science, 33), 'Printed p23 • PDF p33');
});

test('Chapter lookup fixes all prior audit mismatches', () => {
  assert.equal(getChapterForPdfPage(science, 33)?.title, 'Current Electricity and Magnetism');
  assert.equal(getChapterForPdfPage(science, 38)?.title, 'Inside the Atom');
  assert.equal(getChapterForPdfPage(science, 24)?.title, 'Force and Pressure');
  assert.equal(getChapterForPdfPage(maths, 29)?.title, 'Altitudes and Medians of a triangle');
  assert.equal(getChapterForPdfPage(maths, 85)?.title, 'Equations in one variable');
  assert.equal(getChapterForPdfPage(maths, 5), null); // front matter
});

test('All 8 catalogue textbooks are verified local PDFs existing on disk', () => {
  assert.equal(OFFICIAL_CATALOGUE.length, 8);
  for (const b of OFFICIAL_CATALOGUE) {
    assert.equal(b.verificationStatus, 'verified-local', `${b.id} should be verified-local`);
    assert.ok(b.pdfUrl?.startsWith('/textbooks/class-8/'), `${b.id} missing local pdfUrl`);
    assert.ok(fs.existsSync(`public${b.pdfUrl}`), `Missing file public${b.pdfUrl}`);
    assert.ok(b.chapters.length > 0, `${b.id} missing chapter mapping`);
  }
  const cbse = OFFICIAL_CATALOGUE.filter((b) => b.boardId === 'cbse');
  assert.ok(cbse.some((b) => b.subject === 'Science'));
  assert.ok(cbse.some((b) => b.subject === 'Mathematics'));
  assert.ok(cbse.some((b) => b.subject === 'English'));
});

test('Real bundled Balbharati PDF files match mapped page headings', async () => {
  const sciDoc = await pdfjsLib.getDocument({
    data: new Uint8Array(fs.readFileSync('public/textbooks/class-8/science.pdf')),
  }).promise;
  assert.equal(sciDoc.numPages, science.pdfPageCount);

  const checksSci = [
    [11, 'Living World'],
    [24, 'Force and Pressure'],
    [33, 'Current Electricity'],
    [38, 'Inside the Atom'],
    [139, 'Life Cycle of Stars'],
  ];
  for (const [pdfPage, keyword] of checksSci) {
    const p = await sciDoc.getPage(pdfPage);
    const tc = await p.getTextContent();
    const txt = tc.items.map((i) => i.str).join(' ');
    assert.ok(
      txt.toLowerCase().includes(keyword.toLowerCase()),
      `science.pdf p${pdfPage} did not contain "${keyword}"`
    );
  }

  const mathDoc = await pdfjsLib.getDocument({
    data: new Uint8Array(fs.readFileSync('public/textbooks/class-8/maths.pdf')),
  }).promise;
  assert.equal(mathDoc.numPages, maths.pdfPageCount);

  const checksMath = [
    [11, 'Rational numbers'],
    [29, 'altitude'],
    [85, 'equations in one variable'],
  ];
  for (const [pdfPage, keyword] of checksMath) {
    const p = await mathDoc.getPage(pdfPage);
    const tc = await p.getTextContent();
    const txt = tc.items.map((i) => i.str).join(' ');
    assert.ok(
      txt.toLowerCase().includes(keyword.toLowerCase()),
      `maths.pdf p${pdfPage} did not contain "${keyword}"`
    );
  }
});
