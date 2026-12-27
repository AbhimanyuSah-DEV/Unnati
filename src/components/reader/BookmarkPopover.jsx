import React, { useState } from 'react';
import { Bookmark, Trash2, Edit3, Check, X, ArrowRight } from 'lucide-react';
import { DEFAULT_BOOKMARK_LABELS, sortBookmarks } from '../../services/annotationService';
import { formatPageBadge } from '../../data/catalogue';

export function BookmarkPopover({
  book,
  currentPage,
  currentChapter,
  bookmarks = [],
  onSaveBookmark,
  onDeleteBookmark,
  onJumpToPage,
  onClose,
}) {
  const existing = bookmarks.find((b) => b.pageNumber === currentPage);
  const [label, setLabel] = useState(existing?.label || '');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  const sorted = sortBookmarks(bookmarks, book.chapters || []);

  const handleToggleCurrent = (chosenLabel = label.trim()) => {
    onSaveBookmark({
      id: existing?.id,
      pageNumber: currentPage,
      label: chosenLabel,
    });
  };

  const handleCommitRename = (bm) => {
    onSaveBookmark({
      ...bm,
      label: editText.trim(),
    });
    setEditingId(null);
    setEditText('');
  };

  return (
    <div
      data-reader-popover="bookmark"
      className="absolute right-0 top-[calc(100%+8px)] w-[320px] sm:w-[348px] max-h-[75vh] overflow-y-auto bg-surface border border-border rounded-[16px] shadow-elevated p-4 z-40 animate-fade-up space-y-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bookmark
            className="w-4 h-4 text-primary"
            fill={existing ? 'currentColor' : 'none'}
          />
          <h3 className="text-[14.5px] font-bold text-text-primary">
            {existing ? 'Edit Page Bookmark' : 'Bookmark This Page'}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close bookmarks"
          className="p-1 rounded-lg text-text-secondary hover:bg-background"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Current Page Controls */}
      <div className="p-3 rounded-[12px] bg-background border border-border space-y-2.5">
        <p className="text-[12px] font-semibold text-text-secondary truncate">
          {formatPageBadge(book, currentPage)}
          {currentChapter ? ` • ${currentChapter.title}` : ''}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {DEFAULT_BOOKMARK_LABELS.map((preset) => {
            const active = label.trim().toLowerCase() === preset.toLowerCase();
            return (
              <button
                key={preset}
                type="button"
                onClick={() => setLabel(active ? '' : preset)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                  active
                    ? 'bg-primary text-white'
                    : 'bg-surface border border-border text-text-secondary hover:border-primary hover:text-primary'
                }`}
              >
                {preset}
              </button>
            );
          })}
        </div>

        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Optional custom label..."
          className="w-full h-9 px-3 rounded-[10px] border border-border bg-surface text-[12.5px] focus:outline-none focus:border-primary"
        />

        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => handleToggleCurrent()}
            className="unnati-btn-primary h-9 px-3.5 text-[12.5px] flex-1"
          >
            <Bookmark className="w-3.5 h-3.5" fill="currentColor" />
            <span>{existing ? 'Update Label' : 'Save Bookmark'}</span>
          </button>

          {existing && (
            <button
              type="button"
              onClick={() => {
                onDeleteBookmark(existing.id);
                setLabel('');
              }}
              className="h-9 px-3 rounded-[10px] border border-red-200 bg-red-50 text-red-700 text-[12px] font-semibold hover:bg-red-100 transition-colors"
            >
              Remove
            </button>
          )}
        </div>
      </div>

      {/* Saved Bookmarks List */}
      <div className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">
          Saved Bookmarks ({sorted.length})
        </p>

        {sorted.length === 0 ? (
          <p className="text-[12.5px] text-text-secondary py-3 text-center">
            No bookmarks yet. Press Ctrl/Cmd + B to save a page.
          </p>
        ) : (
          <ul className="space-y-1.5 max-h-[220px] overflow-y-auto pr-0.5">
            {sorted.map((bm) => {
              const isEditing = editingId === bm.id;
              const isCurrent = bm.pageNumber === currentPage;
              return (
                <li
                  key={bm.id}
                  className={`p-2.5 rounded-[10px] border transition-colors ${
                    isCurrent
                      ? 'bg-light-green/55 border-primary/35'
                      : 'bg-surface border-border hover:border-primary/40'
                  }`}
                >
                  {isEditing ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        autoFocus
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCommitRename(bm);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        className="flex-1 h-8 px-2 rounded-lg border border-primary text-[12px] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleCommitRename(bm)}
                        aria-label="Save label"
                        className="p-1.5 rounded-lg bg-primary text-white"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="Cancel rename"
                        className="p-1.5 rounded-lg bg-background text-text-secondary"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onJumpToPage(bm.pageNumber);
                          onClose();
                        }}
                        className="min-w-0 flex-1 text-left group"
                      >
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[12px] font-bold text-primary tabular-nums">
                            {bm.printedPage ? `p${bm.printedPage}` : `PDF p${bm.pageNumber}`}
                          </span>
                          {bm.printedPage && (
                            <span className="text-[10.5px] text-text-secondary tabular-nums">
                              (PDF {bm.pageNumber})
                            </span>
                          )}
                          {bm.label && (
                            <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-amber-soft text-amber-dark">
                              {bm.label}
                            </span>
                          )}
                        </div>
                        <p className="text-[12px] text-text-primary truncate mt-0.5 group-hover:text-primary inline-flex items-center gap-1">
                          <span className="truncate">{bm.chapterName || book.title}</span>
                          <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 shrink-0" />
                        </p>
                      </button>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(bm.id);
                            setEditText(bm.label || '');
                          }}
                          title="Rename label"
                          aria-label="Rename bookmark label"
                          className="p-1 rounded hover:bg-background text-text-secondary hover:text-primary"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteBookmark(bm.id)}
                          title="Delete bookmark"
                          aria-label="Delete bookmark"
                          className="p-1 rounded hover:bg-red-50 text-text-secondary hover:text-red-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
