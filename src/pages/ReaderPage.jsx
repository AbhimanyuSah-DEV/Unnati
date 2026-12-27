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
} from 'lucide-react';
import { TEXTBOOKS, READER_PAGES, LANGUAGES } from '../data/unnatiData';
import { loadBookmarks, saveBookmarks } from '../services/storageService';
import { getPageExplanation, generateDoubtAnswer } from '../services/aiService';
import { speakText, stopSpeaking } from '../services/voiceService';

export function ReaderPage({
  bookId = 'sci-8',
  initialPage = 28,
  user,
  onLanguageChange,
  onProgressUpdate,
  onBackToLibrary,
  onOpenVoice,
  onOpenTutor,
  onOpenQuiz,
}) {
  const book = TEXTBOOKS.find((b) => b.id === bookId) || TEXTBOOKS[0];
  const [page, setPage] = useState(initialPage || book.lastVisitedPage || 28);
  const [pdfPage, setPdfPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [bookmarkedPages, setBookmarkedPages] = useState(() => loadBookmarks(book.id, [28, 24]));
  const [aiOpen, setAiOpen] = useState(true);
  const [mobileAiOpen, setMobileAiOpen] = useState(false);
  const [expandedChapter, setExpandedChapter] = useState(book.activeChapterId || 'ch-4');
  const [aiMode, setAiMode] = useState('simple');
  const [selectedText, setSelectedText] = useState(true);
  const [doubtInput, setDoubtInput] = useState('');
  const [customAnswer, setCustomAnswer] = useState(null);
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewMode, setViewMode] = useState(book.pdfUrl ? 'pdf' : 'notes');

  useEffect(() => {
    setViewMode(book.pdfUrl ? 'pdf' : 'notes');
    setBookmarkedPages(loadBookmarks(book.id, [28, 24]));
    setExpandedChapter(book.activeChapterId || book.chapters[0]?.id || '');
    setCustomAnswer(null);
    stopSpeaking();
    setSpeaking(false);
  }, [book.id, book.pdfUrl, book.activeChapterId]);

  useEffect(() => {
    saveBookmarks(book.id, bookmarkedPages);
  }, [book.id, bookmarkedPages]);

  // Persist reading progress whenever page changes
  useEffect(() => {
    onProgressUpdate?.(book.id, page, book.totalPages || 45);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book.id, page]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const pageData = READER_PAGES[page] || READER_PAGES[28];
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

  const handleModeClick = (mode) => {
    stopSpeaking();
    setSpeaking(false);
    setCustomAnswer(null);
    setAiMode(mode);
    setAiOpen(true);
  };

  const handleAskDoubt = (e) => {
    e?.preventDefault();
    const q = doubtInput.trim();
    stopSpeaking();
    setSpeaking(false);
    if (!q) {
      setCustomAnswer(null);
      setAiMode('simple');
      setAiOpen(true);
      setMobileAiOpen(true);
      return;
    }
    const ans = generateDoubtAnswer({
      question: q,
      language: user.language,
      subject: book.subject,
      page,
    });
    setCustomAnswer({
      title: ans.heading,
      body: ans.text,
      bullets: ans.bullets,
    });
    setDoubtInput('');
    setAiOpen(true);
    setMobileAiOpen(true);
  };

  const handleListen = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const spoken = `${activeResponse.title}. ${activeResponse.body} ${activeResponse.bullets.join('. ')}`;
    const started = speakText(spoken, user.language, {
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
    if (!started) onOpenVoice();
  };

  const handleCopy = () => {
    const text = `${activeResponse.title}\n${activeResponse.body}\n${activeResponse.bullets.map((b) => `• ${b}`).join('\n')}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const jumpToPage = (target) => {
    const clamped = Math.max(1, Math.min(book.totalPages || 45, target));
    setPage(clamped);
    setPdfPage(clamped);
  };

  const renderAiPanelContent = (isMobile = false) => (
    <div className="flex flex-col h-full justify-between gap-4">
      <div className="space-y-3.5 overflow-y-auto pr-0.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-[15.5px] font-bold text-text-primary">Your AI Learning Companion</h2>
            <p className="text-[12.5px] text-text-secondary">Need help understanding this page?</p>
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
        <div className="px-3 py-2 rounded-[10px] bg-light-green text-on-light-green text-[12px] font-bold">
          {user.standard} → {book.subject} → Page {page}
        </div>

        {/* 5 Quick Action Buttons */}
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
                onClick={() => handleModeClick(btn.id)}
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
          <p className="text-[13.5px] font-bold text-primary leading-snug">{activeResponse.title}</p>
          <p className="text-[13px] text-text-primary leading-relaxed">{activeResponse.body}</p>
          <ul className="list-disc pl-4 space-y-1 text-[12.5px] text-text-secondary leading-relaxed">
            {activeResponse.bullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
          <p className="text-[11.5px] font-semibold text-text-secondary pt-2 border-t border-border">
            Source: {book.subject} Balbharati, Page {page}.
          </p>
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
              {book.title} — {book.standard} • Page {page}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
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
              <h2 className="text-[14px] font-bold text-text-primary mb-2.5">Contents</h2>
              <ul className="space-y-1">
                {book.chapters.map((ch) => {
                  const isActive = ch.id === expandedChapter;
                  return (
                    <li key={ch.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedChapter(isActive ? '' : ch.id);
                          if (ch.pages?.[0]) jumpToPage(ch.pages[0]);
                        }}
                        className={`w-full flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-[10px] text-left text-[13px] transition-colors ${
                          isActive
                            ? 'bg-light-green text-primary font-bold'
                            : 'text-text-secondary hover:bg-background hover:text-text-primary font-medium'
                        }`}
                      >
                        <span className="truncate">
                          {ch.number}. {ch.title}
                        </span>
                        {ch.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                        ) : isActive ? (
                          <ChevronDown className="w-4 h-4 shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 shrink-0 opacity-60" />
                        )}
                      </button>

                      {isActive && ch.subtopics && (
                        <ul className="pl-3 mt-1 space-y-1 border-l border-border ml-3">
                          {ch.subtopics.map((sub, i) => (
                            <li
                              key={sub}
                              onClick={() => jumpToPage((ch.pages?.[0] || 1) + i)}
                              className="px-2 py-1 text-[12px] rounded cursor-pointer text-text-secondary hover:text-primary transition-colors"
                            >
                              {sub}
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="pt-4 border-t border-border">
              <h3 className="text-[12px] font-bold uppercase tracking-wider text-text-secondary mb-2">
                Bookmarks
              </h3>
              {bookmarkedPages.length === 0 ? (
                <p className="text-[12px] text-text-secondary px-2">No bookmarks yet.</p>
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
                        <span className="truncate tabular-nums">
                          Page {p} {p === 28 ? '— Resistance' : p === 24 ? '— Dry Cell' : ''}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            <p className="text-[11.5px] font-bold text-text-secondary uppercase tracking-wider">
              Reading Progress
            </p>
            <p className="text-[12.5px] text-primary font-bold mt-1 tabular-nums">
              Page {page} of {book.totalPages || 45}
            </p>
          </div>
        </aside>

        {/* CENTRE: Real Balbharati PDF or Interactive Notes Sheet */}
        <main className="flex-1 min-w-0 flex flex-col items-center p-4 sm:p-6 lg:p-8 gap-4 overflow-y-auto">
          {/* Controls Bar */}
          <div className="w-full max-w-4xl bg-surface border border-border rounded-[14px] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 shadow-sm">
            <div className="flex items-center gap-2">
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

              {viewMode === 'notes' ? (
                <>
                  <button
                    type="button"
                    onClick={() => jumpToPage(Math.max(26, page - 1))}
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
                      max={book.totalPages || 45}
                      onChange={(e) => jumpToPage(Number(e.target.value) || 28)}
                      className="w-12 h-8 px-1.5 rounded-lg border border-border text-center font-bold text-[12.5px]"
                    />
                    <span className="text-text-secondary">of {book.totalPages || 45}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => jumpToPage(Math.min(book.totalPages || 45, page + 1))}
                    aria-label="Next page"
                    className="w-8 h-8 rounded-lg border border-border flex items-center justify-center hover:bg-light-green hover:text-primary transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-text-secondary">
                  <span>{book.title}</span>
                  <span>•</span>
                  <span className="text-primary">{book.fileSize}</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {viewMode === 'pdf' && book.pdfUrl ? (
                <a
                  href={`${book.pdfUrl}#page=${pdfPage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg border border-border bg-surface text-[12px] font-semibold text-primary hover:bg-light-green transition-colors"
                >
                  <span>Open PDF Tab</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(85, z - 10))}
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
                    onClick={() => setZoom((z) => Math.min(125, z + 10))}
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
                </>
              )}
            </div>
          </div>

          {viewMode === 'pdf' && book.pdfUrl ? (
            <div className="w-full max-w-4xl flex-1 min-h-[70vh] bg-surface border border-border rounded-[16px] shadow-card overflow-hidden flex flex-col">
              <iframe
                key={`${book.pdfUrl}-${pdfPage}`}
                src={`${book.pdfUrl}#page=${pdfPage}&toolbar=1&navpanes=0`}
                title={`${book.title} — ${book.standard} Balbharati PDF`}
                className="w-full flex-1 min-h-[680px] border-0 bg-white"
              />
            </div>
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

                <div
                  onClick={() => setSelectedText(true)}
                  className={`rounded-[14px] p-4 sm:p-5 border transition-all cursor-pointer ${
                    selectedText
                      ? 'bg-light-green/65 border-primary/35'
                      : 'bg-background border-border hover:border-primary/30'
                  }`}
                >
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
                      onClick={() => {
                        setCustomAnswer(null);
                        setAiMode('simple');
                        setAiOpen(true);
                        if (window.innerWidth < 1024) setMobileAiOpen(true);
                      }}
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
