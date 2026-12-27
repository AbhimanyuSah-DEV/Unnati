// PDF Text Extraction & Persistent IndexedDB Indexing Service (Phase 9)
import * as pdfjsLib from 'pdfjs-dist/build/pdf.min.mjs';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { getChapterForPdfPage, pdfToPrintedPage } from '../data/catalogue';
import {
  getChunksByBook,
  getTextbookPage,
  saveTextbookPage,
  saveTextbookChunksBatch,
} from './indexedDbService';
import { chunkPageText, retrievePassages } from './ragService';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

const memoryDocCache = new Map();
const memoryChunksCache = new Map();
const inFlightIndex = new Map();

async function loadPdfDoc(pdfUrl) {
  if (memoryDocCache.has(pdfUrl)) return memoryDocCache.get(pdfUrl);
  const doc = await pdfjsLib.getDocument({
    url: pdfUrl,
    cMapUrl: '/pdfjs/cmaps/',
    cMapPacked: true,
    standardFontDataUrl: '/pdfjs/standard_fonts/',
    wasmUrl: '/pdfjs/wasm/',
    iccUrl: '/pdfjs/iccs/',
  }).promise;
  memoryDocCache.set(pdfUrl, doc);
  return doc;
}

/**
 * Fast single-page text extraction (Mode A: Selected Page Assistance).
 * Checks IndexedDB cache first, otherwise extracts directly via pdf.js.
 */
export async function extractSinglePageText(book, pdfPage) {
  if (!book?.pdfUrl) return '';
  const cached = await getTextbookPage(book.id, pdfPage);
  if (cached?.text) return cached.text;

  try {
    const doc = await loadPdfDoc(book.pdfUrl);
    const safePage = Math.max(1, Math.min(doc.numPages, Number(pdfPage) || 1));
    const page = await doc.getPage(safePage);
    const tc = await page.getTextContent();
    const text = tc.items.map((it) => it.str).join(' ').replace(/\s+/g, ' ').trim();
    const printedPage = pdfToPrintedPage(book, safePage);
    if (text) {
      await saveTextbookPage(book.id, safePage, printedPage, text);
    }
    return text;
  } catch (err) {
    console.warn('Single-page extraction failed:', err?.message || err);
    return '';
  }
}

/**
 * Extracts, chunks, and indexes the entire textbook once into IndexedDB (Mode B: Full-Book RAG).
 */
export async function ensureBookIndexed(book, onProgress) {
  if (!book?.pdfUrl) return [];

  if (memoryChunksCache.has(book.id)) {
    const cached = memoryChunksCache.get(book.id);
    onProgress?.({ done: book.pdfPageCount || cached.length, total: book.pdfPageCount || cached.length, ready: true });
    return cached;
  }

  const persisted = await getChunksByBook(book.id);
  if (persisted.length > 0) {
    memoryChunksCache.set(book.id, persisted);
    onProgress?.({ done: book.pdfPageCount || persisted.length, total: book.pdfPageCount || persisted.length, ready: true });
    return persisted;
  }

  if (inFlightIndex.has(book.id)) {
    return inFlightIndex.get(book.id);
  }

  const task = (async () => {
    const doc = await loadPdfDoc(book.pdfUrl);
    const total = doc.numPages;
    const allChunks = [];

    for (let p = 1; p <= total; p++) {
      try {
        const page = await doc.getPage(p);
        const tc = await page.getTextContent();
        const text = tc.items.map((it) => it.str).join(' ').replace(/\s+/g, ' ').trim();
        const printedPage = pdfToPrintedPage(book, p);
        const chapter = getChapterForPdfPage(book, p);

        if (text) {
          await saveTextbookPage(book.id, p, printedPage, text);
          const pageChunks = chunkPageText(text, {
            bookId: book.id,
            chapterId: chapter?.id || null,
            chapterNumber: chapter?.number ?? null,
            chapterTitle: chapter?.title || (printedPage === null ? 'Front Matter' : book.title),
            printedPage,
            pdfPage: p,
          });
          allChunks.push(...pageChunks);
        }
      } catch {
        // skip unreadable page and continue indexing
      }

      if (p % 6 === 0 || p === total) {
        onProgress?.({ done: p, total, ready: p === total });
      }
    }

    if (allChunks.length > 0) {
      await saveTextbookChunksBatch(allChunks);
    }
    memoryChunksCache.set(book.id, allChunks);
    inFlightIndex.delete(book.id);
    return allChunks;
  })();

  inFlightIndex.set(book.id, task);
  return task;
}

export async function searchTextbookRag(book, query, { topK = 4, preferPdfPage = null, onProgress } = {}) {
  const chunks = await ensureBookIndexed(book, onProgress);
  return retrievePassages(query, chunks, { topK, preferPdfPage });
}
