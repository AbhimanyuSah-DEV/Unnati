import React, { useMemo, useRef, useState } from 'react';
import {
  Search,
  BookOpen,
  Clock,
  RotateCcw,
  GraduationCap,
  ExternalLink,
  FileText,
  Upload,
  Trash2,
  ShieldCheck,
  Database,
} from 'lucide-react';
import { BookCover } from '../components/BookCover';
import {
  CATALOGUE_BOARDS,
  OFFICIAL_CATALOGUE,
  getVerificationBadge,
} from '../data/catalogue';

const SUBJECT_TABS = ['All', 'Science', 'Mathematics', 'English'];

export function LibraryPage({
  user,
  customBooks = [],
  onAddCustomBook,
  onDeleteCustomBook,
  storageInfo,
  readingProgress = {},
  initialSubject = 'All',
  globalSearch = '',
  onOpenReader,
}) {
  const [activeBoard, setActiveBoard] = useState('All');
  const [activeSubject, setActiveSubject] = useState(initialSubject);
  const [mediumFilter, setMediumFilter] = useState('All');
  const [localSearch, setLocalSearch] = useState(globalSearch);
  const fileInputRef = useRef(null);

  const allBooks = useMemo(() => [...customBooks, ...OFFICIAL_CATALOGUE], [customBooks]);
  const query = (localSearch || globalSearch).trim().toLowerCase();

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const cleanTitle = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
    const subjectGuess = /math/i.test(cleanTitle)
      ? 'Mathematics'
      : /eng/i.test(cleanTitle)
      ? 'English'
      : 'Science';
    const boardGuess = /ncert|cbse/i.test(cleanTitle) ? 'cbse' : 'maharashtra';
    const meta = {
      id: `imported-${Date.now()}`,
      boardId: boardGuess,
      board: boardGuess === 'cbse' ? 'CBSE' : user.board,
      standard: user.standard,
      medium: 'English',
      subject: subjectGuess,
      title: cleanTitle || 'Imported Textbook',
      subtitle: `${cleanTitle} — Saved in browser IndexedDB`,
      edition: 'Student Imported PDF',
      publisher: 'Local Import',
      sourceUrl: null,
      fileSize: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      verificationStatus: 'imported-local',
      printedPageOffset: 0,
      pdfPageCount: null,
      totalPages: 100,
      chaptersCount: null,
      lastVisitedPage: 1,
      activeChapterId: null,
      coverColor:
        subjectGuess === 'Mathematics' ? '#1E4E8C' : subjectGuess === 'English' ? '#5B3A8C' : '#176B50',
      recentlyOpened: true,
      isCustom: true,
      chapters: [],
    };
    onAddCustomBook?.(meta, file);
    e.target.value = '';
  };

  const filteredBooks = useMemo(() => {
    return allBooks.filter((book) => {
      const matchBoard = activeBoard === 'All' || book.boardId === activeBoard;
      const matchSubject = activeSubject === 'All' || book.subject === activeSubject;
      const matchMedium = mediumFilter === 'All' || book.medium === mediumFilter;
      const matchQuery =
        !query ||
        book.title.toLowerCase().includes(query) ||
        book.subject.toLowerCase().includes(query) ||
        (book.board || '').toLowerCase().includes(query) ||
        (book.subtitle || '').toLowerCase().includes(query);
      return matchBoard && matchSubject && matchMedium && matchQuery;
    });
  }, [allBooks, activeBoard, activeSubject, mediumFilter, query]);

  const verifiedLocalBooks = allBooks.filter((b) => b.pdfUrl);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Educational Context + Persistent Import Banner */}
      <div className="unnati-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-light-green/60 to-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11.5px] font-bold uppercase tracking-wider text-primary">
              Official Textbook Catalogue
            </p>
            <p className="text-[15px] font-bold text-text-primary">
              {user.board} | {user.standard} <span className="text-text-secondary font-medium">• + CBSE / NCERT</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {storageInfo?.available && (
            <span className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-full bg-background border border-border text-[11.5px] font-semibold text-text-secondary">
              <Database className="w-3.5 h-3.5 text-primary" />
              <span>
                {storageInfo.importedCount > 0
                  ? `${storageInfo.importedCount} saved in IndexedDB`
                  : 'IndexedDB Ready'}
              </span>
            </span>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-primary text-white text-[12.5px] font-bold hover:bg-primary-hover transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import Textbook PDF</span>
          </button>
          <a
            href="https://ebooks.ebalbharati.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-full bg-surface border border-primary/30 text-primary text-[12px] font-bold hover:bg-light-green transition-colors"
          >
            <span>eBalbharati</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://ncert.nic.in/textbook.php"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-full bg-surface border border-border text-text-primary text-[12px] font-bold hover:border-primary hover:text-primary transition-colors"
          >
            <span>NCERT</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Hierarchy Filters: Board -> Subject -> Medium -> Search */}
      <div className="space-y-3">
        {/* Board Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-bold uppercase tracking-wider text-text-secondary mr-1">
            Board:
          </span>
          <button
            type="button"
            onClick={() => setActiveBoard('All')}
            className={`px-3.5 h-8 rounded-full text-[12.5px] font-bold transition-colors ${
              activeBoard === 'All'
                ? 'bg-text-primary text-white'
                : 'bg-surface border border-border text-text-secondary hover:text-primary'
            }`}
          >
            All Boards
          </button>
          {CATALOGUE_BOARDS.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setActiveBoard(b.id)}
              className={`px-3.5 h-8 rounded-full text-[12.5px] font-bold transition-colors ${
                activeBoard === b.id
                  ? 'bg-text-primary text-white'
                  : 'bg-surface border border-border text-text-secondary hover:text-primary'
              }`}
            >
              {b.shortName}
            </button>
          ))}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Subject Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {SUBJECT_TABS.map((tab) => {
              const active = activeSubject === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveSubject(tab)}
                  className={`px-4 h-10 rounded-[12px] text-[13.5px] font-semibold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-primary text-white shadow-sm'
                      : 'bg-surface border border-border text-text-secondary hover:text-primary hover:border-primary/40'
                  }`}
                >
                  {tab === 'All' ? 'All Subjects' : tab}
                </button>
              );
            })}
          </div>

          {/* Search & Medium Filter */}
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-text-secondary absolute left-3 top-3 pointer-events-none" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search title, board..."
                className="unnati-input pl-9 h-10 text-[13px]"
              />
            </div>
            <select
              aria-label="Filter by medium"
              value={mediumFilter}
              onChange={(e) => setMediumFilter(e.target.value)}
              className="h-10 py-0 leading-10 px-3 rounded-[12px] border border-border bg-surface text-[13px] font-semibold text-text-primary focus:outline-none focus:border-primary"
            >
              <option value="All">All Mediums</option>
              <option value="English">English</option>
              <option value="Marathi">Marathi</option>
            </select>
          </div>
        </div>
      </div>

      {/* Ready-to-Read Local PDFs Strip */}
      {!query && activeBoard === 'All' && activeSubject === 'All' && mediumFilter === 'All' && (
        <section>
          <h2 className="text-[16px] font-bold text-text-primary mb-3 inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary" />
            <span>Ready to Read Offline ({verifiedLocalBooks.length})</span>
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {verifiedLocalBooks.map((book) => {
              const live = readingProgress[book.id];
              const shownPage = live?.page ?? book.lastVisitedPage ?? 1;
              const total = book.pdfPageCount || live?.totalPages || book.totalPages || 100;
              const badge = getVerificationBadge(book.verificationStatus);
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => onOpenReader(book.id, shownPage)}
                  className="unnati-card unnati-card-hover p-3.5 flex items-center gap-3.5 text-left"
                >
                  <BookCover
                    subject={book.subject}
                    title={book.title}
                    standard={book.standard}
                    medium={book.medium}
                    board={book.board}
                    coverColor={book.coverColor}
                    compact
                  />
                  <div className="min-w-0 flex-1">
                    <span
                      className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: badge.bg, color: badge.color }}
                    >
                      {badge.label}
                    </span>
                    <h3 className="text-[15px] font-bold text-text-primary truncate mt-1">
                      {book.title}
                    </h3>
                    <p className="text-[11.5px] text-text-secondary truncate">
                      {book.board} • {book.chaptersCount ? `${book.chaptersCount} Ch.` : book.fileSize}
                    </p>
                    <p className="text-[11.5px] font-semibold text-primary mt-1 inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3" /> PDF p{shownPage} of {total}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Full Catalogue Grid */}
      <section>
        <h2 className="text-[16px] font-bold text-text-primary mb-3">
          Catalogue Results ({filteredBooks.length})
        </h2>

        {filteredBooks.length === 0 ? (
          <div className="unnati-card p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-light-green text-primary flex items-center justify-center mx-auto mb-3">
              <BookOpen className="w-7 h-7" />
            </div>
            <h3 className="text-[18px] font-bold text-text-primary">No textbooks match these filters</h3>
            <p className="text-[14px] text-text-secondary mt-1 max-w-sm mx-auto">
              Reset filters or import your own downloaded PDF textbook into IndexedDB.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveBoard('All');
                setActiveSubject('All');
                setMediumFilter('All');
                setLocalSearch('');
              }}
              className="unnati-btn-secondary mt-5 h-10 px-5 text-[13.5px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Filters</span>
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredBooks.map((book) => {
              const badge = getVerificationBadge(book.verificationStatus);
              const hasPdf = Boolean(book.pdfUrl);
              const livePage = readingProgress[book.id]?.page ?? book.lastVisitedPage ?? 1;

              return (
                <div
                  key={book.id}
                  className="unnati-card unnati-card-hover p-3.5 flex flex-col justify-between"
                >
                  <div>
                    <BookCover
                      subject={book.subject}
                      title={book.title}
                      standard={book.standard}
                      medium={book.medium}
                      board={book.board}
                      coverColor={book.coverColor}
                    />
                    <div className="mt-3.5 px-1 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                        <span className="text-primary truncate">{book.board}</span>
                        <span className="text-text-secondary shrink-0">{book.standard}</span>
                      </div>
                      <h3 className="text-[16px] font-bold text-text-primary leading-snug">
                        {book.title}
                      </h3>
                      <p className="text-[12px] text-text-secondary line-clamp-1">
                        {book.medium} Medium • {book.edition}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border border-border/60"
                          style={{ backgroundColor: badge.bg, color: badge.color }}
                        >
                          <FileText className="w-3 h-3" />
                          <span>{badge.label}</span>
                        </span>
                        {book.pdfPageCount && (
                          <span className="text-[10.5px] font-semibold text-text-secondary tabular-nums">
                            {book.pdfPageCount} PDF pages
                          </span>
                        )}
                        {!book.pdfPageCount && book.chaptersCount && (
                          <span className="text-[10.5px] font-semibold text-text-secondary tabular-nums">
                            {book.chaptersCount} Ch.
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    {hasPdf ? (
                      <button
                        type="button"
                        onClick={() => onOpenReader(book.id, livePage)}
                        className="unnati-btn-primary flex-1 h-10 text-[13px]"
                      >
                        <BookOpen className="w-4 h-4" />
                        <span>Open Textbook</span>
                      </button>
                    ) : (
                      <a
                        href={book.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="unnati-btn-secondary flex-1 h-10 text-[13px]"
                      >
                        <span>Official Portal</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {book.isCustom && (
                      <button
                        type="button"
                        onClick={() => onDeleteCustomBook?.(book.id)}
                        aria-label="Delete imported PDF"
                        className="w-10 h-10 rounded-[12px] border border-border bg-surface text-text-secondary hover:bg-red-50 hover:text-red-700 flex items-center justify-center shrink-0 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
