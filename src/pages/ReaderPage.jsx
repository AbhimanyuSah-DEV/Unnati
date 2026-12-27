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
} from 'lucide-react';
import { TEXTBOOKS, READER_PAGES, LANGUAGES } from '../data/unnatiData';
import {
  getChapterForPdfPage,
  pdfToPrintedPage,
  formatPageBadge,
} from '../data/catalogue';
import { PdfViewer } from '../components/PdfViewer';
import { loadBookmarks, saveBookmarks } from '../services/storageService';
import { recordReadingEvent } from '../services/indexedDbService';
import { toLocalDateKey } from '../services/metricsService';
import { extractSinglePageText, searchTextbookRag } from '../services/textbookIndexService';
import { getPageExplanation, generateDoubtAnswer } from '../services/aiService';
import { callGeminiTutor, isGeminiConfigured } from '../services/geminiClient';
import { speakText, stopSpeaking } from '../services/voiceService';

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
  const [bookmarkedPages, setBookmarkedPages] = useState(() => loadBookmarks(book.id, [1, 28]));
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

  const geminiLive = isGeminiConfigured();

  useEffect(() => {
    setViewMode(book.pdfUrl ? 'pdf' : 'notes');
    setTotalPages(book.totalPages || 45);
    setPage(book.pdfUrl ? Math.max(1, initialPage || 1) : initialPage || 28);
    setSearchOpen(false);
    setSearchQuery('');
    setBookmarkedPages(loadBookmarks(book.id, [1, 28]));
    setExpandedChapter(book.activeChapterId || book.chapters[0]?.id || '');
    setCustomAnswer(null);
    setSelectedQuote('');
    setSearchResults([]);
    stopSpeaking();
    setSpeaking(false);
    // Only reset reader state when switching textbooks (not when jumping pages via RAG citations)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book.id]);

  useEffect(() => {
    saveBookmarks(book.id, bookmarkedPages);
  }, [book.id, bookmarkedPages]);

  useEffect(() => {
    onProgressUpdate?.(book.id, page, totalPages);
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

  const handleDocLoaded = (n) => {
    setTotalPages((prev) => (prev === n ? prev : n));
    setPage((prev) => (prev > n ? 1 : prev));
  };

  const handleSearchDone = (results) => {
    setSearching(false);
    setSearchResults(results);
    if (results[0]) jumpToPage(results[0].page);
  };

  // Keyboard shortcuts: Left/Right page turn, +/- zoom, B bookmark, Esc clear search
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') jumpToPage(page + 1);
      else if (e.key === 'ArrowLeft') jumpToPage(page - 1);
      else if (e.key === '+' || e.key === '=') setZoom((z) => Math.min(160, z + 10));
      else if (e.key === '-') setZoom((z) => Math.max(70, z - 10));
      else if (e.key.toLowerCase() === 'b') {
        setBookmarkedPages((prev) =>
          prev.includes(page) ? prev.filter((p) => p !== page) : [...prev, page]
        );
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, totalPages]);

  const pageData = READER_PAGES[page] || READER_PAGES[28];
  const currentChapter = getChapterForPdfPage(book, page);
  const printedPage = pdfToPrintedPage(book, page);
  const pageBadge = formatPageBadge(book, page);
  const isBookmarked = bookmarkedPages.includes(page);

  const toggleBookmark = () => {
    setBookmarkedPages((prev) =>
      prev.includes(page) ? prev.filter((p) => p !== page) : [...prev, page]
    );
  };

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
      page,
    });

  const runAiRequest = async ({ mode, prompt = '', quote = '' }) => {
    stopSpeaking();
    setSpeaking(false);
    setAiOpen(true);
    setMobileAiOpen(window.innerWidth < 1024);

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
            setIndexStatus(ready ? `Indexed ${total}p` : `Indexing ${done}/${total}...`);
          },
        });
        retrievedPassages = result.passages || [];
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
        chapterTitle: currentChapter?.title || '',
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
              <h2 className="text-[15.5px] font-bold text-text-primary">AI Learning Companion</h2>
            </div>
            <p className="text-[12px] text-text-secondary">
              {geminiLive ? 'Connected to live Gemini AI' : 'Smart offline tutor • Add API key in Profile'}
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

        {/* Mode A (This Page) vs Mode B (Whole-Book RAG) Toggle */}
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
                This Page
              </button>
              <button
                type="button"
                onClick={() => setRagMode('rag')}
                className={`flex-1 h-7 rounded-[8px] text-[11px] font-bold transition-colors ${
                  ragMode === 'rag' ? 'bg-primary text-white' : 'text-text-secondary hover:text-primary'
                }`}
              >
                Whole Book RAG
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
            { id: 'simple', label: 'Explain Simply', icon: Lightbulb },
            { id: 'story', label: 'Explain as a Story', icon: BookOpen },
            { id: 'example', label: 'Real-Life Examples', icon: Compass },
            { id: 'summary', label: 'Summarise Page', icon: ListChecks },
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
            <span>Ask a Doubt</span>
          </button>
          <button
            type="button"
            onClick={onOpenQuiz}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-[10px] border border-amber-accent/60 bg-amber-soft text-amber-dark hover:bg-amber-accent/30 text-[12px] font-bold transition-colors"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Quick Quiz</span>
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
                      <span>Stop</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-primary" />
                      <span>Listen</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface border border-border text-text-primary hover:border-primary text-[11.5px] font-semibold transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenTutor}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface border border-border text-primary hover:bg-light-green text-[11.5px] font-semibold transition-colors"
                >
                  <span>Follow-up</span>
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
          placeholder="Ask about this page..."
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
                My Library
              </button>
              <span>/</span>
              <span>{book.subject}</span>
              <span>/</span>
              <span className="text-primary font-semibold">{book.title}</span>
            </nav>
            <p className="text-[14.5px] sm:text-[15.5px] font-bold text-text-primary truncate leading-tight">
              {book.title} — {pageBadge} of {totalPages}
              {currentChapter ? ` • ${currentChapter.title}` : ''}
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
            className="h-9 py-0 leading-9 pl-2.5 pr-6 rounded-[10px] bg-background border border-border text-[12.5px] font-semibold text-text-primary focus:outline-none focus:border-primary"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.native}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={toggleBookmark}
            aria-label="Toggle bookmark"
            className={`inline-flex items-center justify-center w-9 h-9 rounded-[10px] border transition-colors ${
              isBookmarked
                ? 'bg-light-green border-primary/40 text-primary'
                : 'bg-surface border-border text-text-secondary hover:bg-light-green hover:text-primary'
            }`}
          >
            <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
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
                <h2 className="text-[14px] font-bold text-text-primary">Contents</h2>
                {book.printedPageOffset > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-light-green text-primary">
                    +{book.printedPageOffset} offset
                  </span>
                )}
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
                              p{ch.printedStart}–{ch.printedEnd} (PDF {ch.pdfStart})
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
                Bookmarks
              </h3>
              {bookmarkedPages.length === 0 ? (
                <p className="text-[12px] text-text-secondary px-2">Press B to bookmark any page.</p>
              ) : (
                <ul className="space-y-1">
                  {bookmarkedPages.map((p) => (
                    <li key={p}>
                      <button
                        type="button"
                        onClick={() => jumpToPage(p)}
                        className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[12.5px] text-text-secondary hover:bg-background hover:text-primary text-left"
                      >
                        <Bookmark className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span className="truncate tabular-nums">{formatPageBadge(book, p)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-border space-y-1">
            <p className="text-[11px] font-bold text-text-secondary uppercase tracking-wider">
              Shortcuts
            </p>
            <p className="text-[11.5px] text-text-secondary">
              ← / → Turn page • +/- Zoom • B Bookmark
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
                    <span>Official PDF</span>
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
                    <span>AI Notes</span>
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
                Fit Width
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
              searchQuery={searchQuery}
              searchTrigger={searchTrigger}
              onDocLoaded={handleDocLoaded}
              onTextSelected={handleTextSelected}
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
        <span>Ask Unnati AI</span>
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
    </div>
  );
}
