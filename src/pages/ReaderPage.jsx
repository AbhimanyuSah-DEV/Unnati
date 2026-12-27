import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Maximize2,
  Minimize2,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ZoomIn,
  ZoomOut,
  FlaskConical,
  PanelRightClose,
  Lightbulb,
  BookOpen,
  Compass,
  ListChecks,
  MessageCircleQuestion,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Mic,
  Send,
  X,
  FileText,
  ExternalLink,
  Trophy,
  Search,
  Loader2,
  Quote,
  NotebookPen,
} from 'lucide-react';
import { TEXTBOOKS, READER_PAGES, LANGUAGES } from '../data/unnatiData';
import {
  getChapterForPdfPage,
  pdfToPrintedPage,
  formatPageBadge,
} from '../data/catalogue';
import { PdfViewer } from '../components/PdfViewer';
import { BookmarkPopover } from '../components/reader/BookmarkPopover';
import { NoteModal } from '../components/reader/NoteModal';
import { StudyNotesDrawer } from '../components/reader/StudyNotesDrawer';
import { loadBookmarks, saveBookmarks } from '../services/storageService';
import {
  isIndexedDbAvailable,
  recordReadingEvent,
  listHighlightsByBook,
  saveHighlight,
  deleteHighlight as idbDeleteHighlight,
  listBookmarksByBook,
  saveBookmark as idbSaveBookmark,
  deleteBookmark as idbDeleteBookmark,
  listNotesByBook,
  savePersonalNote,
  deletePersonalNote as idbDeletePersonalNote,
  saveReadingPosition,
  getReadingPosition,
} from '../services/indexedDbService';
import {
  createAnnotationId,
  sortBookmarks,
} from '../services/annotationService';
import { toLocalDateKey } from '../services/metricsService';
import { extractSinglePageText, searchTextbookRag } from '../services/textbookIndexService';
import { getPageExplanation, generateDoubtAnswer } from '../services/aiService';
import { callGeminiTutor, isGeminiConfigured } from '../services/geminiClient';
import { evaluateQueryGuardrail } from '../services/guardrails';
import { speakText, stopSpeaking } from '../services/voiceService';
import { t } from '../i18n/translations';

export function ReaderPage({
  bookId = 'sci-8',
  books = TEXTBOOKS,
  initialPage = 1,
  user,
  onLanguageChange,
  onProgressUpdate,
  onBackToLibrary,
  onOpenVoice,
  onOpenTutor,
  onOpenQuiz,
}) {
  const book = books.find((b) => b.id === bookId) || books[0] || TEXTBOOKS[0];
  const [totalPages, setTotalPages] = useState(book.totalPages || 45);
  const [page, setPage] = useState(() => (book.pdfUrl ? Math.max(1, initialPage || 1) : initialPage || 28));
  const [zoom, setZoom] = useState(100);
  const [pdfFingerprint, setPdfFingerprint] = useState(null);
  const [highlights, setHighlights] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [bookmarkOpen, setBookmarkOpen] = useState(false);
  const [studyNotesOpen, setStudyNotesOpen] = useState(false);
  const [noteModal, setNoteModal] = useState({ open: false, mode: 'create', note: null, selectedText: '' });
  const [focusedHighlightId, setFocusedHighlightId] = useState(null);
  const [readerToast, setReaderToast] = useState('');
  const [aiOpen, setAiOpen] = useState(true);
  const [mobileAiOpen, setMobileAiOpen] = useState(false);
  const [expandedChapter, setExpandedChapter] = useState(book.activeChapterId || 'ch-4');
  const [aiMode, setAiMode] = useState('simple');
  const [ragMode, setRagMode] = useState('page'); // 'page' (Mode A) | 'rag' (Mode B: whole textbook)
  const [indexStatus, setIndexStatus] = useState('');
  const [selectedQuote, setSelectedQuote] = useState('');
  const [doubtInput, setDoubtInput] = useState('');
  const [customAnswer, setCustomAnswer] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewMode, setViewMode] = useState(book.pdfUrl ? 'pdf' : 'notes');

  // In-book PDF full-text search
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchTrigger, setSearchTrigger] = useState(0);
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const lang = user.language;
  const geminiLive = isGeminiConfigured();

  const showToast = (msg) => {
    setReaderToast(msg);
    setTimeout(() => {
      setReaderToast((cur) => (cur === msg ? '' : cur));
    }, 2400);
  };

  // Load persisted highlights, bookmarks, notes & resume position from IndexedDB
  useEffect(() => {
    let cancelled = false;
    setViewMode(book.pdfUrl ? 'pdf' : 'notes');
    setTotalPages(book.totalPages || 45);
    setPage(book.pdfUrl ? Math.max(1, initialPage || 1) : initialPage || 28);
    setPdfFingerprint(null);
    setSearchOpen(false);
    setSearchQuery('');
    setBookmarkOpen(false);
    setStudyNotesOpen(false);
    setNoteModal({ open: false, mode: 'create', note: null, selectedText: '' });
    setFocusedHighlightId(null);
    setExpandedChapter(book.activeChapterId || book.chapters[0]?.id || '');
    setCustomAnswer(null);
    setSelectedQuote('');
    setSearchResults([]);
    stopSpeaking();
    setSpeaking(false);

    (async () => {
      if (!isIndexedDbAvailable()) {
        showToast('Local storage unavailable — annotations will not persist.');
        return;
      }
      try {
        const [hl, bm, nt, pos] = await Promise.all([
          listHighlightsByBook(book.id),
          listBookmarksByBook(book.id),
          listNotesByBook(book.id),
          getReadingPosition(book.id),
        ]);
        if (cancelled) return;

        // One-time migration from legacy numeric localStorage bookmarks array if IDB is empty
        let finalBookmarks = bm;
        if (finalBookmarks.length === 0) {
          const legacy = loadBookmarks(book.id, []);
          if (Array.isArray(legacy) && legacy.length > 0) {
            const migrated = [];
            for (const p of legacy) {
              const pNum = Number(p);
              if (pNum > 0) {
                const ch = getChapterForPdfPage(book, pNum);
                const rec = {
                  id: createAnnotationId('bm'),
                  textbookId: book.id,
                  pageNumber: pNum,
                  printedPage: pdfToPrintedPage(book, pNum),
                  chapterId: ch?.id || null,
                  chapterName: ch?.title || book.title,
                  label: '',
                };
                const saved = await idbSaveBookmark(rec);
                migrated.push(saved);
              }
            }
            finalBookmarks = migrated;
          }
        }

        if (cancelled) return;
        setHighlights(hl);
        setBookmarks(finalBookmarks);
        setNotes(nt);

        // Restore last saved reading position only if hash/initial wasn't explicitly overridden
        if (!initialPage && pos?.pdfPage > 0) {
          setPage(pos.pdfPage);
        }
      } catch (err) {
        console.warn('Could not load annotations from IndexedDB:', err);
        if (!cancelled) showToast('Could not load saved study notes.');
      }
    })();

    return () => {
      cancelled = true;
    };
    // Only reset reader state when switching textbooks (not when jumping pages via RAG citations)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book.id]);

  // Keep legacy numeric bookmark array synced for backward compatibility
  useEffect(() => {
    saveBookmarks(book.id, bookmarks.map((b) => b.pageNumber));
  }, [book.id, bookmarks]);

  // Save reading position to both IndexedDB (Resume Reading) & Dashboard state
  useEffect(() => {
    onProgressUpdate?.(book.id, page, totalPages);
    const ch = getChapterForPdfPage(book, page);
    saveReadingPosition({
      textbookId: book.id,
      pdfPage: page,
      printedPage: pdfToPrintedPage(book, page),
      chapterId: ch?.id || null,
      totalPages,
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book.id, page, totalPages]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  // Idle-aware active reading telemetry (Phase 11): records only while tab is visible & user interacted within 60s
  useEffect(() => {
    let lastInteraction = Date.now();
    const markActive = () => {
      lastInteraction = Date.now();
    };
    const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, markActive, { passive: true }));

    const timer = setInterval(() => {
      const visible = document.visibilityState === 'visible';
      const recentlyActive = Date.now() - lastInteraction < 60_000;
      if (visible && recentlyActive) {
        recordReadingEvent({
          bookId: book.id,
          pdfPage: page,
          printedPage: pdfToPrintedPage(book, page),
          chapterId: getChapterForPdfPage(book, page)?.id || null,
          activeSeconds: 10,
          dateKey: toLocalDateKey(),
          timestamp: Date.now(),
        });
      }
    }, 10_000);

    return () => {
      clearInterval(timer);
      events.forEach((ev) => window.removeEventListener(ev, markActive));
    };
  }, [book, page]);

  const jumpToPage = (target) => {
    const clamped = Math.max(1, Math.min(totalPages || 45, Number(target) || 1));
    setPage(clamped);
  };

  const handleDocLoaded = (n, fingerprint = null) => {
    setTotalPages((prev) => (prev === n ? prev : n));
    setPage((prev) => (prev > n ? 1 : prev));
    if (fingerprint) setPdfFingerprint(fingerprint);
  };

  const handleSearchDone = (results) => {
    setSearching(false);
    setSearchResults(results);
    if (results[0]) jumpToPage(results[0].page);
  };

  // --- Bookmark CRUD ---
  const handleSaveBookmark = async ({ id, pageNumber = page, label = '' }) => {
    const ch = getChapterForPdfPage(book, pageNumber);
    const existing =
      (id && bookmarks.find((b) => b.id === id)) ||
      bookmarks.find((b) => b.pageNumber === pageNumber);
    const record = {
      id: existing?.id || createAnnotationId('bm'),
      textbookId: book.id,
      pdfFingerprint,
      pageNumber,
      printedPage: pdfToPrintedPage(book, pageNumber),
      chapterId: ch?.id || null,
      chapterName: ch?.title || book.title,
      label,
      createdAt: existing?.createdAt || Date.now(),
    };
    try {
      const saved = await idbSaveBookmark(record);
      setBookmarks((prev) => {
        const idx = prev.findIndex((b) => b.id === saved.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = saved;
          return next;
        }
        return [...prev, saved];
      });
      showToast(existing ? 'Bookmark updated!' : `Bookmarked ${formatPageBadge(book, pageNumber)}`);
    } catch {
      showToast('Could not save bookmark. Check browser storage.');
    }
  };

  const handleDeleteBookmark = async (id) => {
    try {
      await idbDeleteBookmark(id);
      setBookmarks((prev) => prev.filter((b) => b.id !== id));
      showToast('Bookmark removed');
    } catch {
      showToast('Could not remove bookmark.');
    }
  };

  // --- Highlight CRUD ---
  const handleCreateHighlight = async ({ selectedText, prefixText, suffixText, colour, positionData }) => {
    const ch = getChapterForPdfPage(book, page);
    const record = {
      id: createAnnotationId('hl'),
      textbookId: book.id,
      pdfFingerprint,
      pageNumber: page,
      printedPage: pdfToPrintedPage(book, page),
      chapterId: ch?.id || null,
      chapterName: ch?.title || book.title,
      selectedText,
      prefixText,
      suffixText,
      colour,
      positionData,
    };
    try {
      const saved = await saveHighlight(record);
      setHighlights((prev) => [...prev, saved]);
      showToast('Highlight saved');
    } catch {
      showToast('Could not save highlight. Check browser storage.');
    }
  };

  const handleUpdateHighlightColour = async (id, colour) => {
    const target = highlights.find((h) => h.id === id);
    if (!target) return;
    try {
      const updated = await saveHighlight({ ...target, colour });
      setHighlights((prev) => prev.map((h) => (h.id === id ? updated : h)));
    } catch {
      showToast('Could not update highlight colour.');
    }
  };

  const handleDeleteHighlight = async (id) => {
    try {
      await idbDeleteHighlight(id);
      setHighlights((prev) => prev.filter((h) => h.id !== id));
      showToast('Highlight deleted');
    } catch {
      showToast('Could not delete highlight.');
    }
  };

  const handleJumpToHighlight = (hl) => {
    jumpToPage(hl.pageNumber);
    setFocusedHighlightId(hl.id);
    setTimeout(() => {
      setFocusedHighlightId((cur) => (cur === hl.id ? null : cur));
    }, 2400);
  };

  // --- Personal Note CRUD ---
  const handleOpenAddNote = (quoteText = '') => {
    setNoteModal({ open: true, mode: 'create', note: null, selectedText: quoteText });
  };

  const handleOpenEditNote = (note) => {
    setNoteModal({ open: true, mode: 'edit', note, selectedText: note.selectedText || '' });
  };

  const handleSaveNote = async (content) => {
    const isEdit = noteModal.mode === 'edit' && noteModal.note;
    const ch = getChapterForPdfPage(book, isEdit ? noteModal.note.pageNumber : page);
    const record = {
      id: isEdit ? noteModal.note.id : createAnnotationId('note'),
      textbookId: book.id,
      pdfFingerprint,
      pageNumber: isEdit ? noteModal.note.pageNumber : page,
      printedPage: isEdit ? noteModal.note.printedPage : pdfToPrintedPage(book, page),
      chapterId: isEdit ? noteModal.note.chapterId : ch?.id || null,
      chapterName: isEdit ? noteModal.note.chapterName : ch?.title || book.title,
      selectedText: isEdit ? noteModal.note.selectedText || '' : noteModal.selectedText || '',
      content,
      createdAt: isEdit ? noteModal.note.createdAt : Date.now(),
    };
    try {
      const saved = await savePersonalNote(record);
      setNotes((prev) => {
        const idx = prev.findIndex((n) => n.id === saved.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = saved;
          return next;
        }
        return [saved, ...prev];
      });
      setNoteModal({ open: false, mode: 'create', note: null, selectedText: '' });
      showToast(isEdit ? 'Note updated' : 'Note saved');
    } catch {
      showToast('Could not save note. Check browser storage.');
    }
  };

  const handleDeleteNote = async (id) => {
    try {
      await idbDeletePersonalNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
      showToast('Note deleted');
    } catch {
      showToast('Could not delete note.');
    }
  };

  // Keyboard shortcuts: Left/Right page turn, +/- zoom, Ctrl/Cmd+B bookmark, Esc close overlays
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setBookmarkOpen(false);
        setStudyNotesOpen(false);
        setNoteModal({ open: false, mode: 'create', note: null, selectedText: '' });
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        const existing = bookmarks.find((b) => b.pageNumber === page);
        if (existing) setBookmarkOpen(true);
        else handleSaveBookmark({ pageNumber: page, label: '' });
        return;
      }
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') jumpToPage(page + 1);
      else if (e.key === 'ArrowLeft') jumpToPage(page - 1);
      else if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(160, z + 10));
      else if (e.key === '-') setZoom((z) => Math.max(70, z - 10));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, totalPages, bookmarks]);

  const pageData = READER_PAGES[page] || READER_PAGES[28];
  const currentChapter = getChapterForPdfPage(book, page);
  const printedPage = pdfToPrintedPage(book, page);
  const pageBadge = formatPageBadge(book, page);
  const currentBookmark = bookmarks.find((b) => b.pageNumber === page);
  const isBookmarked = Boolean(currentBookmark);
  const totalAnnotations = highlights.length + bookmarks.length + notes.length;
  const pageHighlights = highlights.filter((h) => h.pageNumber === page);
  const sortedSidebarBookmarks = sortBookmarks(bookmarks, book.chapters || []);

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const activeResponse =
    customAnswer ||
    getPageExplanation({
      mode: aiMode,
      language: user.language,
      subject: book.subject,
      page: printedPage ?? page,
      chapterTitle: currentChapter?.title || '',
    });

  const runAiRequest = async ({ mode, prompt = '', quote = '' }) => {
    stopSpeaking();
    setSpeaking(false);
    setAiOpen(true);
    setMobileAiOpen(window.innerWidth < 1024);

    // Layer 1 Guardrail: refuse off-topic / unsafe / jailbreak before RAG or Gemini
    if (prompt && !quote) {
      const guard = evaluateQueryGuardrail(prompt, {
        subject: book.subject,
        language: user.language,
      });
      if (!guard.allowed && guard.reply) {
        setCustomAnswer({
          title: guard.reply.heading,
          body: guard.reply.text,
          bullets: guard.reply.bullets,
          citation: guard.reply.citation,
          sources: [],
          isGrounded: false,
          isGuardrail: true,
          live: false,
        });
        return;
      }
    }

    // Retrieve real textbook context (Mode A: current page | Mode B: whole-book RAG)
    let retrievedPassages = [];
    if (book.pdfUrl) {
      setAiLoading(true);
      if (ragMode === 'rag' && (prompt || quote)) {
        const query = prompt || quote;
        const result = await searchTextbookRag(book, query, {
          topK: 4,
          preferPdfPage: page,
          onProgress: ({ done, total, ready }) => {
            setIndexStatus(ready ? 'Ready ✓' : `Reading ${done}/${total}...`);
          },
        });
        retrievedPassages = result.passages || [];
        // Always keep the student's exact selected excerpt as Source 1 when present
        if (quote) {
          retrievedPassages = [
            {
              bookId: book.id,
              chapterId: currentChapter?.id || null,
              chapterTitle: currentChapter?.title || book.title,
              printedPage,
              pdfPage: page,
              text: quote,
              excerpt: quote.slice(0, 200),
            },
            ...retrievedPassages.filter((p) => p.pdfPage !== page).slice(0, 3),
          ];
        }
      } else {
        const pageText = await extractSinglePageText(book, page);
        if (pageText || quote) {
          retrievedPassages = [
            {
              bookId: book.id,
              chapterId: currentChapter?.id || null,
              chapterTitle: currentChapter?.title || book.title,
              printedPage,
              pdfPage: page,
              text: quote ? `${quote}\n\n${pageText.slice(0, 700)}` : pageText.slice(0, 1200),
              excerpt: (quote || pageText).slice(0, 200),
            },
          ];
        }
      }
    }

    if (geminiLive) {
      setAiLoading(true);
      const live = await callGeminiTutor({
        prompt,
        language: user.language,
        subject: book.subject,
        standard: user.standard,
        chapterTitle: currentChapter?.title
          ? `${book.title} — ${currentChapter.title}`
          : book.title,
        printedPage,
        pdfPage: page,
        selectedQuote: quote,
        retrievedPassages,
        ragMode,
        mode,
      });
      setAiLoading(false);
      if (live) {
        setCustomAnswer({
          title: live.heading,
          body: live.text,
          bullets: live.bullets,
          citation: live.citation,
          sources: live.sources || [],
          isGrounded: live.isGrounded,
          live: true,
        });
        return;
      }
    }

    setAiLoading(false);

    if (retrievedPassages.length > 0 && ragMode === 'rag') {
      const top = retrievedPassages[0];
      setCustomAnswer({
        title: `Found in ${top.chapterTitle}`,
        body: top.excerpt,
        bullets: retrievedPassages.slice(1, 4).map((p) =>
          `${p.chapterTitle} (${p.printedPage ? `p${p.printedPage}` : `PDF p${p.pdfPage}`}): ${p.excerpt.slice(0, 90)}`
        ),
        citation: `Verified offline match • ${retrievedPassages.length} passage(s)`,
        sources: retrievedPassages.map((s) => ({
          chapterTitle: s.chapterTitle,
          printedPage: s.printedPage,
          pdfPage: s.pdfPage,
          excerpt: s.excerpt,
        })),
        isGrounded: true,
        live: false,
      });
      return;
    }

    if (prompt || quote) {
      const ans = generateDoubtAnswer({
        question: prompt || quote.slice(0, 90),
        language: user.language,
        subject: book.subject,
        page: printedPage ?? page,
      });
      setCustomAnswer({
        title: ans.heading,
        body: ans.text,
        bullets: ans.bullets,
        citation: retrievedPassages.length > 0
          ? `Offline explanation • ${currentChapter?.title || book.subject} (${pageBadge})`
          : 'Offline guidance (no exact excerpt retrieved)',
        sources: retrievedPassages.slice(0, 1).map((s) => ({
          chapterTitle: s.chapterTitle,
          printedPage: s.printedPage,
          pdfPage: s.pdfPage,
        })),
        isGrounded: retrievedPassages.length > 0,
        live: false,
      });
    } else {
      setCustomAnswer(null);
      setAiMode(mode);
    }
  };

  const handleTextSelected = (snippet) => {
    setSelectedQuote(snippet);
    runAiRequest({ mode: 'simple', prompt: `Explain this textbook excerpt simply.`, quote: snippet });
  };

  const handleAskDoubt = (e) => {
    e?.preventDefault();
    const q = doubtInput.trim();
    if (!q && !selectedQuote) {
      runAiRequest({ mode: 'simple' });
      return;
    }
    setDoubtInput('');
    runAiRequest({ mode: 'doubt', prompt: q, quote: selectedQuote });
  };

  const handlePdfSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchResults([]);
    setSearchTrigger((n) => n + 1);
  };

  const handleListen = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const spoken = `${activeResponse.title}. ${activeResponse.body} ${(activeResponse.bullets || []).join('. ')}`;
    const started = speakText(spoken, user.language, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
    if (!started) onOpenVoice();
  };

  const handleCopy = () => {
    const text = `${activeResponse.title}\n${activeResponse.body}\n${(activeResponse.bullets || []).map((b) => `• ${b}`).join('\n')}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const renderAiPanelContent = (isMobile = false) => (
    <div className="flex flex-col h-full justify-between gap-4">
      <div className="space-y-3.5 overflow-y-auto pr-0.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[15.5px] font-bold text-text-primary">{t(lang, 'reader.aiTitle')}</h2>
            </div>
            <p className="text-[12px] text-text-secondary">
              {t(lang, 'reader.aiSub')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => (isMobile ? setMobileAiOpen(false) : setAiOpen(false))}
            aria-label="Collapse AI panel"
            className="p-1.5 rounded-lg border border-border text-text-secondary hover:text-text-primary hover:bg-background"
          >
            {isMobile ? <X className="w-4 h-4" /> : <PanelRightClose className="w-4 h-4" />}
          </button>
        </div>

        {/* Context Badge */}
        <div className="px-3 py-2 rounded-[10px] bg-light-green text-on-light-green text-[12px] font-bold flex items-center justify-between gap-2">
          <span className="truncate">
            {currentChapter
              ? `${currentChapter.kind === 'exercise' ? '' : `Ch. ${currentChapter.number}: `}${currentChapter.title} • ${pageBadge}`
              : `${user.standard} → ${book.subject} • ${pageBadge}`}
          </span>
          {geminiLive && (
            <span className="px-1.5 py-0.5 rounded bg-primary text-white text-[9.5px] font-extrabold uppercase shrink-0">
              Live
            </span>
          )}
        </div>

        {/* Mode A (This Page) vs Mode B (Whole Book) Toggle */}
        {book.pdfUrl && (
          <div className="flex items-center justify-between gap-1.5">
            <div className="inline-flex p-0.5 rounded-[10px] bg-background border border-border flex-1">
              <button
                type="button"
                onClick={() => setRagMode('page')}
                className={`flex-1 h-7 rounded-[8px] text-[11px] font-bold transition-colors ${
                  ragMode === 'page' ? 'bg-primary text-white' : 'text-text-secondary hover:text-primary'
                }`}
              >
                {t(lang, 'reader.thisPage')}
              </button>
              <button
                type="button"
                onClick={() => setRagMode('rag')}
                className={`flex-1 h-7 rounded-[8px] text-[11px] font-bold transition-colors ${
                  ragMode === 'rag' ? 'bg-primary text-white' : 'text-text-secondary hover:text-primary'
                }`}
              >
                {t(lang, 'reader.wholeBook')}
              </button>
            </div>
            {indexStatus && (
              <span className="text-[10px] font-bold text-primary shrink-0">{indexStatus}</span>
            )}
          </div>
        )}

        {/* Selected Quote Chip */}
        {selectedQuote && (
          <div className="p-2.5 rounded-[10px] bg-amber-soft/75 border border-amber-accent/50 flex items-start gap-2">
            <Quote className="w-3.5 h-3.5 text-amber-dark shrink-0 mt-0.5" />
            <p className="text-[11.5px] text-amber-dark line-clamp-2 flex-1">{selectedQuote}</p>
            <button
              type="button"
              onClick={() => setSelectedQuote('')}
              aria-label="Clear selected excerpt"
              className="text-amber-dark/70 hover:text-amber-dark"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Quick Action Buttons */}
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: 'simple', label: t(lang, 'reader.explainSimply'), icon: Lightbulb },
            { id: 'story', label: t(lang, 'reader.explainStory'), icon: BookOpen },
            { id: 'example', label: t(lang, 'reader.realExamples'), icon: Compass },
            { id: 'summary', label: t(lang, 'reader.summarisePage'), icon: ListChecks },
          ].map((btn) => {
            const Icon = btn.icon;
            const active = !customAnswer && aiMode === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => runAiRequest({ mode: btn.id, quote: selectedQuote })}
                className={`flex items-center gap-1.5 px-2.5 py-2 rounded-[10px] border text-[12px] font-semibold text-left transition-all ${
                  active
                    ? 'border-primary bg-light-green text-primary'
                    : 'border-border bg-surface text-text-primary hover:border-primary/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="leading-tight">{btn.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => document.getElementById('reader-doubt-input')?.focus()}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-[10px] border border-border bg-background text-text-primary hover:border-primary text-[12px] font-semibold transition-colors"
          >
            <MessageCircleQuestion className="w-3.5 h-3.5 text-primary" />
            <span>{t(lang, 'reader.askDoubt')}</span>
          </button>
          <button
            type="button"
            onClick={onOpenQuiz}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-[10px] border border-amber-accent/60 bg-amber-soft text-amber-dark hover:bg-amber-accent/30 text-[12px] font-bold transition-colors"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>{t(lang, 'reader.quickQuiz')}</span>
          </button>
        </div>

        {/* AI Response Card */}
        <div className="bg-background border border-border rounded-[14px] p-3.5 space-y-2.5">
          {aiLoading ? (
            <div className="py-6 flex flex-col items-center justify-center gap-2 text-primary">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-[12.5px] font-semibold">Thinking with Gemini AI...</span>
            </div>
          ) : (
            <>
              <p className="text-[13.5px] font-bold text-primary leading-snug">
                {activeResponse.title}
              </p>
              <p className="text-[13px] text-text-primary leading-relaxed">{activeResponse.body}</p>
              <ul className="list-disc pl-4 space-y-1 text-[12.5px] text-text-secondary leading-relaxed">
                {(activeResponse.bullets || []).map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
              <p className="text-[11px] font-semibold text-text-secondary pt-2 border-t border-border">
                {activeResponse.citation ||
                  `General guidance • ${currentChapter ? currentChapter.title : book.subject}`}
              </p>
              {Array.isArray(activeResponse.sources) && activeResponse.sources.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {activeResponse.sources.map((src, idx) => (
                    <button
                      key={`${src.pdfPage}-${idx}`}
                      type="button"
                      onClick={() => jumpToPage(src.pdfPage)}
                      className="px-2 py-0.5 rounded-full bg-light-green text-primary hover:bg-primary hover:text-white text-[10.5px] font-bold transition-colors tabular-nums"
                      title={src.excerpt || src.chapterTitle}
                    >
                      {src.printedPage ? `Jump to p${src.printedPage}` : `PDF p${src.pdfPage}`}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={handleListen}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11.5px] font-semibold transition-colors ${
                    speaking
                      ? 'bg-primary text-white border-primary'
                      : 'bg-surface border-border text-text-primary hover:border-primary'
                  }`}
                >
                  {speaking ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      <span>{t(lang, 'reader.stop')}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-primary" />
                      <span>{t(lang, 'reader.listen')}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface border border-border text-text-primary hover:border-primary text-[11.5px] font-semibold transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? t(lang, 'reader.copied') : t(lang, 'reader.copy')}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenTutor}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface border border-border text-primary hover:bg-light-green text-[11.5px] font-semibold transition-colors"
                >
                  <span>{t(lang, 'reader.followUp')}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Conversational Input */}
      <form onSubmit={handleAskDoubt} className="flex items-center gap-1.5 pt-3 border-t border-border">
        <input
          id="reader-doubt-input"
          type="text"
          value={doubtInput}
          onChange={(e) => setDoubtInput(e.target.value)}
          placeholder={t(lang, 'reader.inputPlaceholder')}
          className="flex-1 h-10 px-3 rounded-[10px] bg-background border border-border text-[13px] focus:outline-none focus:border-primary focus:bg-white"
        />
        <button
          type="button"
          onClick={onOpenVoice}
          aria-label="Use voice tutor"
          className="w-10 h-10 rounded-[10px] border border-border bg-surface text-primary hover:bg-light-green flex items-center justify-center shrink-0 transition-colors"
        >
          <Mic className="w-4 h-4" />
        </button>
        <button
          type="submit"
          aria-label="Send doubt"
          className="w-10 h-10 rounded-[10px] bg-primary text-white hover:bg-primary-hover flex items-center justify-center shrink-0 transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Reader Toolbar */}
      <header className="sticky top-0 z-30 bg-surface border-b border-border px-3 sm:px-5 lg:px-6 h-[68px] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToLibrary}
            aria-label="Back to My Library"
            className="inline-flex items-center justify-center w-9 h-9 rounded-[10px] border border-border bg-surface text-text-primary hover:bg-light-green hover:text-primary transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-[12px] text-text-secondary">
              <button type="button" onClick={onBackToLibrary} className="hover:text-primary font-medium">
                {t(lang, 'nav.library')}
              </button>
              <span>/</span>
              <span>{book.subject}</span>
              <span>/</span>
              <span className="text-primary font-semibold">{book.title}</span>
            </nav>
            <p className="text-[13.5px] sm:text-[15.5px] font-bold text-text-primary truncate leading-tight">
              <span className="sm:hidden">{book.title}</span>
              <span className="hidden sm:inline">
                {book.title} — {pageBadge} of {totalPages}
                {currentChapter ? ` • ${currentChapter.title}` : ''}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {book.pdfUrl && viewMode === 'pdf' && (
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search inside textbook"
              className={`inline-flex items-center justify-center w-9 h-9 rounded-[10px] border transition-colors ${
                searchOpen
                  ? 'bg-light-green border-primary/40 text-primary'
                  : 'bg-surface border-border text-text-secondary hover:bg-light-green hover:text-primary'
              }`}
            >
              <Search className="w-4 h-4" />
            </button>
          )}

          <select
            aria-label="Reader AI language"
            value={user.language}
            onChange={(e) => {
              stopSpeaking();
              setSpeaking(false);
              onLanguageChange(e.target.value);
            }}
            className="hidden sm:block h-9 py-0 leading-9 pl-2.5 pr-6 rounded-[10px] bg-background border border-border text-[12.5px] font-semibold text-text-primary focus:outline-none focus:border-primary"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.native}
              </option>
            ))}
          </select>

          {/* Existing Bookmark Icon with Integrated Popover Manager */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setStudyNotesOpen(false);
                setBookmarkOpen((v) => !v);
              }}
              aria-label="Bookmarks (Ctrl/Cmd + B)"
              title={isBookmarked ? 'Page bookmarked — click to manage (Ctrl/Cmd + B)' : 'Bookmark this page (Ctrl/Cmd + B)'}
              className={`inline-flex items-center justify-center w-9 h-9 rounded-[10px] border transition-colors ${
                isBookmarked || bookmarkOpen
                  ? 'bg-amber-soft border-amber-accent text-amber-dark'
                  : 'bg-surface border-border text-text-secondary hover:bg-light-green hover:text-primary'
              }`}
            >
              <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
            </button>
            {bookmarkOpen && (
              <BookmarkPopover
                book={book}
                currentPage={page}
                currentChapter={currentChapter}
                bookmarks={bookmarks}
                onSaveBookmark={handleSaveBookmark}
                onDeleteBookmark={handleDeleteBookmark}
                onJumpToPage={jumpToPage}
                onClose={() => setBookmarkOpen(false)}
              />
            )}
          </div>

          {/* Single Compact Study Notes Trigger */}
          <button
            type="button"
            onClick={() => {
              setBookmarkOpen(false);
              setStudyNotesOpen(true);
            }}
            title="My Study Notes (Highlights, Bookmarks & Notes)"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-9 rounded-[10px] border border-border bg-surface text-text-primary hover:bg-light-green hover:text-primary hover:border-primary/40 text-[12.5px] font-semibold transition-colors"
          >
            <NotebookPen className="w-4 h-4 text-primary" />
            <span className="hidden md:inline">Study Notes</span>
            {totalAnnotations > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-light-green text-primary text-[10.5px] font-bold flex items-center justify-center tabular-nums">
                {totalAnnotations}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label="Toggle fullscreen"
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-[10px] border border-border bg-surface text-text-secondary hover:bg-light-green hover:text-primary transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              if (window.innerWidth < 1024) setMobileAiOpen(true);
              else setAiOpen((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-[10px] text-[12.5px] font-bold transition-colors ${
              aiOpen
                ? 'bg-light-green text-primary hover:bg-primary hover:text-white'
                : 'bg-primary text-white hover:bg-primary-hover'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span className="hidden sm:inline">Unnati AI</span>
          </button>
        </div>
      </header>

      {/* 3-Column Reading Workspace */}
      <div className="flex-1 flex min-h-0">
        {/* LEFT SIDEBAR: Chapter Navigation (228px) */}
        <aside className="hidden lg:flex lg:w-[228px] lg:shrink-0 bg-surface border-r border-border flex-col justify-between p-4 sticky top-[68px] h-[calc(100vh-68px)] overflow-y-auto">
          <div className="space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-[14px] font-bold text-text-primary">{t(lang, 'reader.contents')}</h2>
              </div>
              {book.chapters.length === 0 ? (
                <p className="text-[12px] text-text-secondary px-1">
                  Chapter map not indexed yet for this PDF. Use page controls or search.
                </p>
              ) : (
                <ul className="space-y-1">
                  {book.chapters.map((ch) => {
                    const isActive = currentChapter?.id === ch.id;
                    const targetPdfPage = ch.pdfStart ?? ch.pages?.[0] ?? 1;
                    return (
                      <li key={ch.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setExpandedChapter(ch.id);
                            jumpToPage(targetPdfPage);
                          }}
                          className={`w-full flex flex-col items-start gap-0.5 px-2.5 py-2 rounded-[10px] text-left transition-colors ${
                            isActive
                              ? 'bg-light-green text-primary font-bold'
                              : 'text-text-secondary hover:bg-background hover:text-text-primary font-medium'
                          }`}
                        >
                          <span className="text-[12.5px] leading-snug line-clamp-2">
                            {ch.kind === 'exercise' ? ch.title : `${ch.number}. ${ch.title}`}
                          </span>
                          {ch.printedStart && (
                            <span className="text-[10.5px] opacity-75 tabular-nums font-semibold">
                              Pages {ch.printedStart}–{ch.printedEnd}
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="pt-4 border-t border-border">
              <h3 className="text-[12px] font-bold uppercase tracking-wider text-text-secondary mb-2">
                {t(lang, 'reader.bookmarks')}
              </h3>
              {sortedSidebarBookmarks.length === 0 ? (
                <p className="text-[12px] text-text-secondary px-2">Ctrl/Cmd + B to bookmark a page.</p>
              ) : (
                <ul className="space-y-1">
                  {sortedSidebarBookmarks.map((bm) => (
                    <li key={bm.id}>
                      <button
                        type="button"
                        onClick={() => jumpToPage(bm.pageNumber)}
                        className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[12px] text-left transition-colors ${
                          bm.pageNumber === page
                            ? 'bg-light-green/70 text-primary font-bold'
                            : 'text-text-secondary hover:bg-background hover:text-primary'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5 text-amber-dark shrink-0" fill="currentColor" />
                        <span className="truncate tabular-nums">
                          {bm.printedPage ? `p${bm.printedPage}` : `PDF ${bm.pageNumber}`}
                          {bm.label ? ` • ${bm.label}` : ''}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-border space-y-1">
            <p className="text-[11px] font-bold text-text-secondary uppercase tracking-wider">
              {t(lang, 'reader.shortcuts')}
            </p>
            <p className="text-[11.5px] text-text-secondary">
              ← / → Turn • +/- Zoom • Ctrl+B Bookmark • Esc Close
            </p>
          </div>
        </aside>

        {/* CENTRE: Canvas PDF Reader (pdf.js) or AI Notes Sheet */}
        <main className="flex-1 min-w-0 flex flex-col items-center p-4 sm:p-6 lg:p-8 gap-4 overflow-y-auto">
          {/* In-book PDF Full-Text Search Bar */}
          {searchOpen && viewMode === 'pdf' && book.pdfUrl && (
            <div className="w-full max-w-4xl bg-surface border border-border rounded-[14px] px-3.5 py-2.5 shadow-sm animate-fade-up space-y-2">
              <form onSubmit={handlePdfSearch} className="flex items-center gap-2">
                <Search className="w-4 h-4 text-text-secondary shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search words inside ${book.title}...`}
                  className="flex-1 h-9 px-3 rounded-[10px] border border-border bg-background text-[13px] focus:outline-none focus:border-primary focus:bg-white"
                />
                <button type="submit" className="unnati-btn-primary h-9 px-4 text-[12.5px]">
                  {searching ? 'Searching...' : 'Find'}
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="p-2 rounded-lg text-text-secondary hover:bg-background"
                  aria-label="Close search"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
              {searchResults.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {searchResults.map((res, idx) => (
                    <button
                      key={`${res.page}-${idx}`}
                      type="button"
                      onClick={() => {
                        jumpToPage(res.page);
                        setSearchOpen(false);
                      }}
                      className="px-2.5 py-1 rounded-full bg-light-green/75 hover:bg-primary hover:text-white text-primary text-[11.5px] font-bold transition-colors"
                      title={res.snippet}
                    >
                      Page {res.page}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Controls Bar */}
          <div className="w-full max-w-4xl bg-surface border border-border rounded-[14px] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 shadow-sm">
            <div className="flex items-center gap-2 flex-wrap">
              {book.pdfUrl && (
                <div className="inline-flex items-center p-0.5 rounded-[10px] bg-background border border-border mr-1">
                  <button
                    type="button"
                    onClick={() => setViewMode('pdf')}
                    className={`inline-flex items-center gap-1 px-2.5 h-7 rounded-[8px] text-[12px] font-bold transition-colors ${
                      viewMode === 'pdf'
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-text-secondary hover:text-primary'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{t(lang, 'reader.officialPdf')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('notes')}
                    className={`inline-flex items-center gap-1 px-2.5 h-7 rounded-[8px] text-[12px] font-bold transition-colors ${
                      viewMode === 'notes'
                        ? 'bg-primary text-white shadow-sm'
                        : 'text-text-secondary hover:text-primary'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t(lang, 'reader.aiNotes')}</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => jumpToPage(page - 1)}
                aria-label="Previous page"
                className="w-8 h-8 rounded-lg border border-border flex items-center justify-center hover:bg-light-green hover:text-primary transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5 text-[13px] text-text-primary tabular-nums">
                <span>Page</span>
                <input
                  type="number"
                  value={page}
                  min={1}
                  max={totalPages}
                  onChange={(e) => jumpToPage(Number(e.target.value) || 1)}
                  className="w-14 h-8 px-1.5 rounded-lg border border-border text-center font-bold text-[12.5px]"
                />
                <span className="text-text-secondary">of {totalPages}</span>
              </div>
              <button
                type="button"
                onClick={() => jumpToPage(page + 1)}
                aria-label="Next page"
                className="w-8 h-8 rounded-lg border border-border flex items-center justify-center hover:bg-light-green hover:text-primary transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(70, z - 10))}
                aria-label="Zoom out"
                className="w-8 h-8 rounded-lg border border-border flex items-center justify-center hover:bg-light-green hover:text-primary transition-colors"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-[12.5px] font-bold text-text-primary tabular-nums w-11 text-center">
                {zoom}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(160, z + 10))}
                aria-label="Zoom in"
                className="w-8 h-8 rounded-lg border border-border flex items-center justify-center hover:bg-light-green hover:text-primary transition-colors"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(100)}
                className="px-2.5 h-8 rounded-lg border border-border text-[12px] font-semibold text-text-secondary hover:bg-light-green hover:text-primary transition-colors"
              >
                {t(lang, 'reader.fitWidth')}
              </button>
              {book.pdfUrl && (
                <a
                  href={`${book.pdfUrl}#page=${page}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open PDF in new tab"
                  className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-lg border border-border bg-surface text-primary hover:bg-light-green transition-colors"
                  title="Open PDF in new tab"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          {viewMode === 'pdf' && book.pdfUrl ? (
            <PdfViewer
              pdfUrl={book.pdfUrl}
              pageNumber={page}
              zoom={zoom}
              highlights={pageHighlights}
              focusedHighlightId={focusedHighlightId}
              searchQuery={searchQuery}
              searchTrigger={searchTrigger}
              onDocLoaded={handleDocLoaded}
              onTextSelected={handleTextSelected}
              onCreateHighlight={handleCreateHighlight}
              onUpdateHighlightColour={handleUpdateHighlightColour}
              onDeleteHighlight={handleDeleteHighlight}
              onAddNoteFromSelection={(snippet) => handleOpenAddNote(snippet)}
              onSearchResults={handleSearchDone}
            />
          ) : (
            <article
              className="w-full max-w-3xl bg-surface border border-border rounded-[16px] shadow-card p-6 sm:p-10 lg:p-12 flex flex-col gap-6 transition-transform origin-top"
              style={{ fontSize: `${zoom}%` }}
            >
              <div className="flex items-center justify-between border-b border-border pb-3">
                <span className="text-[12.5px] font-bold text-primary">{pageData.header}</span>
                <span className="text-[12.5px] font-semibold text-text-secondary tabular-nums">
                  Page {page}
                </span>
              </div>

              <div className="space-y-5">
                <h2 className="text-[21px] sm:text-[23px] font-bold text-text-primary tracking-tight">
                  {pageData.section}
                </h2>

                <p className="text-[15.5px] leading-[1.78] text-text-primary">{pageData.intro}</p>

                <div className="rounded-[14px] p-4 sm:p-5 border bg-light-green/65 border-primary/35">
                  <p className="text-[15.5px] leading-[1.78] text-text-primary">
                    <mark className="bg-amber-soft text-amber-dark px-1 py-0.5 rounded font-medium">
                      {pageData.highlight}
                    </mark>
                    {pageData.afterHighlight && <span>{pageData.afterHighlight}</span>}
                  </p>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[12px] font-semibold text-on-light-green">
                      Selected paragraph • Tap to explain with AI
                    </span>
                    <button
                      type="button"
                      onClick={() => handleTextSelected(pageData.highlight)}
                      className="inline-flex items-center gap-1.5 px-3.5 h-8 rounded-full bg-primary text-white hover:bg-primary-hover text-[12px] font-bold shadow-sm transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ask Unnati AI about this</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-[14px] bg-background border border-border p-4 sm:p-5 space-y-2">
                  <div className="flex items-center gap-2 text-primary text-[15px] font-bold">
                    <FlaskConical className="w-4 h-4" />
                    <span>{pageData.activityTitle}</span>
                  </div>
                  <p className="text-[13.5px] leading-relaxed text-text-secondary">
                    {pageData.activityText}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-border flex items-center justify-between text-[12px] text-text-secondary font-medium">
                <span>Maharashtra State Bureau of Textbook Production (Balbharati)</span>
                <span className="tabular-nums font-bold">{page}</span>
              </div>
            </article>
          )}
        </main>

        {/* RIGHT SIDEBAR: AI Learning Companion (324px desktop) */}
        {aiOpen && (
          <aside className="hidden lg:flex lg:w-[324px] lg:shrink-0 bg-surface border-l border-border p-4 sticky top-[68px] h-[calc(100vh-68px)] flex-col">
            {renderAiPanelContent(false)}
          </aside>
        )}
      </div>

      {/* Mobile Floating AI Button */}
      <button
        type="button"
        onClick={() => setMobileAiOpen(true)}
        className="lg:hidden fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 h-12 rounded-full bg-primary text-white font-bold text-[13.5px] shadow-elevated hover:bg-primary-hover transition-all"
      >
        <Sparkles className="w-4 h-4" />
        <span>{t(lang, 'reader.askUnnatiBtn')}</span>
      </button>

      {/* Mobile AI Drawer */}
      {mobileAiOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end">
          <div
            className="fixed inset-0 bg-text-primary/35 backdrop-blur-[2px]"
            onClick={() => setMobileAiOpen(false)}
          />
          <div className="relative bg-surface rounded-t-[24px] p-5 h-[82vh] shadow-elevated animate-fade-up">
            {renderAiPanelContent(true)}
          </div>
        </div>
      )}

      {/* Study Notes Slide-Over Overlay (Highlights, Bookmarks, Notes) */}
      <StudyNotesDrawer
        open={studyNotesOpen}
        book={book}
        highlights={highlights}
        bookmarks={bookmarks}
        notes={notes}
        onClose={() => setStudyNotesOpen(false)}
        onJumpToPage={jumpToPage}
        onJumpToHighlight={handleJumpToHighlight}
        onUpdateHighlightColour={handleUpdateHighlightColour}
        onDeleteHighlight={handleDeleteHighlight}
        onSaveBookmark={handleSaveBookmark}
        onDeleteBookmark={handleDeleteBookmark}
        onAddPageNote={() => handleOpenAddNote('')}
        onEditNote={handleOpenEditNote}
        onDeleteNote={handleDeleteNote}
      />

      {/* Simple Text Note Modal (Selected-text or Page-level) */}
      <NoteModal
        open={noteModal.open}
        mode={noteModal.mode}
        initialNote={noteModal.note?.content || ''}
        selectedText={noteModal.selectedText}
        chapterName={
          noteModal.mode === 'edit' && noteModal.note
            ? noteModal.note.chapterName
            : currentChapter?.title || book.title
        }
        pageBadge={
          noteModal.mode === 'edit' && noteModal.note
            ? formatPageBadge(book, noteModal.note.pageNumber)
            : pageBadge
        }
        onSave={handleSaveNote}
        onClose={() => setNoteModal({ open: false, mode: 'create', note: null, selectedText: '' })}
      />

      {/* Transient Confirmation Toast */}
      {readerToast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-text-primary text-white text-[12.5px] font-semibold shadow-elevated animate-fade-up pointer-events-none">
          {readerToast}
        </div>
      )}
    </div>
  );
}
