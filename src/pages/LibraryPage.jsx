import React, { useMemo, useRef, useState } from 'react';
import { Search, BookOpen, Clock, RotateCcw, GraduationCap, ExternalLink, FileText, Upload } from 'lucide-react';
import { BookCover } from '../components/BookCover';
import { TEXTBOOKS } from '../data/unnatiData';

const SUBJECT_TABS = ['All', 'Science', 'Mathematics', 'English'];

export function LibraryPage({
  user,
  customBooks = [],
  onAddCustomBook,
  readingProgress = {},
  initialSubject = 'All',
  globalSearch = '',
  onOpenReader,
}) {
  const [activeSubject, setActiveSubject] = useState(initialSubject);
  const [mediumFilter, setMediumFilter] = useState('All');
  const [localSearch, setLocalSearch] = useState(globalSearch);
  const fileInputRef = useRef(null);

  const allBooks = useMemo(() => [...customBooks, ...TEXTBOOKS], [customBooks]);
  const query = (localSearch || globalSearch).trim().toLowerCase();

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const cleanTitle = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
    const subjectGuess = /math/i.test(cleanTitle)
      ? 'Mathematics'
      : /eng/i.test(cleanTitle)
      ? 'English'
      : 'Science';
    const newBook = {
      id: `custom-${Date.now()}`,
      title: cleanTitle || 'Uploaded Textbook',
      subtitle: `${cleanTitle} — Uploaded PDF`,
      subject: subjectGuess,
      medium: 'English',
      standard: user.standard,
      chaptersCount: 1,
      completedChapters: 0,
      totalPages: 100,
      lastVisitedPage: 1,
      progress: 5,
      coverColor: subjectGuess === 'Mathematics' ? '#1E4E8C' : subjectGuess === 'English' ? '#5B3A8C' : '#176B50',
      pdfUrl: url,
      fileSize: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      recentlyOpened: true,
      activeChapterId: 'custom-ch-1',
      isCustom: true,
      chapters: [{ id: 'custom-ch-1', number: 1, title: cleanTitle || 'Full Textbook', completed: false, pages: [1], subtopics: [] }],
    };
    onAddCustomBook?.(newBook);
    e.target.value = '';
    onOpenReader(newBook.id, 1);
  };

  const filteredBooks = useMemo(() => {
    return allBooks.filter((book) => {
      const matchSubject = activeSubject === 'All' || book.subject === activeSubject;
      const matchMedium = mediumFilter === 'All' || book.medium === mediumFilter;
      const matchQuery =
        !query ||
        book.title.toLowerCase().includes(query) ||
        book.subject.toLowerCase().includes(query) ||
        book.subtitle.toLowerCase().includes(query);
      return matchSubject && matchMedium && matchQuery;
    });
  }, [allBooks, activeSubject, mediumFilter, query]);

  const recentBooks = allBooks.filter((b) => b.recentlyOpened).slice(0, 3);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Saved Educational Context Banner */}
      <div className="unnati-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-light-green/60 to-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[12px] font-bold uppercase tracking-wider text-primary">
              Saved Educational Profile
            </p>
            <p className="text-[15px] font-bold text-text-primary">
              {user.board} | {user.standard}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
            <span>Add Textbook PDF</span>
          </button>
          <a
            href="https://ebooks.ebalbharati.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-full bg-surface border border-primary/30 text-primary text-[12px] font-bold hover:bg-light-green transition-colors"
          >
            <span>More on eBalbharati</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Filters Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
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
              placeholder="Search textbooks..."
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

      {/* Recently Opened Strip */}
      {!query && activeSubject === 'All' && mediumFilter === 'All' && (
        <section>
          <h2 className="text-[16px] font-bold text-text-primary mb-3 inline-flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            <span>Recently Opened</span>
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {recentBooks.map((book) => {
              const live = readingProgress[book.id];
              const shownPage = live?.page ?? book.lastVisitedPage;
              const shownPct = live?.progress ?? book.progress;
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
                  coverColor={book.coverColor}
                  compact
                />
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-bold text-primary">{book.subject}</span>
                  <h3 className="text-[15px] font-bold text-text-primary truncate">{book.title}</h3>
                  <p className="text-[12px] text-text-secondary">
                    Page {shownPage} of {book.totalPages}
                  </p>
                  <div className="mt-2 h-1.5 rounded-full bg-border overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${shownPct}%` }}
                    />
                  </div>
                </div>
              </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Textbook Cards Grid */}
      <section>
        <h2 className="text-[16px] font-bold text-text-primary mb-3">
          {activeSubject === 'All' ? 'All Textbooks' : `${activeSubject} Textbooks`} ({filteredBooks.length})
        </h2>

        {filteredBooks.length === 0 ? (
          <div className="unnati-card p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-light-green text-primary flex items-center justify-center mx-auto mb-3">
              <BookOpen className="w-7 h-7" />
            </div>
            <h3 className="text-[18px] font-bold text-text-primary">No textbooks found</h3>
            <p className="text-[14px] text-text-secondary mt-1 max-w-sm mx-auto">
              Try changing your subject filter, medium, or search keywords.
            </p>
            <button
              type="button"
              onClick={() => {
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
              const livePct = readingProgress[book.id]?.progress ?? book.progress;
              const livePage = readingProgress[book.id]?.page ?? book.lastVisitedPage;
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
                    coverColor={book.coverColor}
                  />
                  <div className="mt-3.5 px-1">
                    <div className="flex items-center justify-between gap-2 text-[11.5px] font-bold">
                      <span className="text-primary">{book.subject}</span>
                      <span className="text-text-secondary">{book.chaptersCount} Chapters</span>
                    </div>
                    <h3 className="mt-1 text-[16px] font-bold text-text-primary leading-snug">
                      {book.title}
                    </h3>
                    <p className="text-[12.5px] text-text-secondary mt-0.5 line-clamp-1">
                      {book.medium} Medium • {book.standard}
                    </p>
                    {book.pdfUrl ? (
                      <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-light-green text-primary text-[10.5px] font-bold">
                        <FileText className="w-3 h-3" />
                        <span>PDF Ready • {book.fileSize}</span>
                      </div>
                    ) : (
                      <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-background text-text-secondary text-[10.5px] font-semibold border border-border">
                        <span>Interactive Preview</span>
                      </div>
                    )}

                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[11.5px] font-semibold mb-1">
                        <span className="text-text-secondary">Reading progress</span>
                        <span className="text-primary font-bold tabular-nums">{livePct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-border overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${livePct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenReader(book.id, livePage)}
                  className="unnati-btn-primary w-full h-10 mt-4 text-[13.5px]"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Open Textbook</span>
                </button>
              </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
