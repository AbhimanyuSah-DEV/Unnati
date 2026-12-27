import React, { useState } from 'react';
import {
  X,
  Highlighter,
  Bookmark,
  StickyNote,
  Trash2,
  Edit3,
  Plus,
  Check,
  ArrowRight,
  NotebookPen,
} from 'lucide-react';
import {
  HIGHLIGHT_COLOURS,
  getHighlightStyle,
  sortBookmarks,
  formatShortDate,
} from '../../services/annotationService';

export function StudyNotesDrawer({
  open,
  book,
  highlights = [],
  bookmarks = [],
  notes = [],
  onClose,
  onJumpToPage,
  onJumpToHighlight,
  onUpdateHighlightColour,
  onDeleteHighlight,
  onSaveBookmark,
  onDeleteBookmark,
  onAddPageNote,
  onEditNote,
  onDeleteNote,
}) {
  const [activeTab, setActiveTab] = useState('highlights'); // 'highlights' | 'bookmarks' | 'notes'
  const [editingBmId, setEditingBmId] = useState(null);
  const [editBmText, setEditBmText] = useState('');

  if (!open) return null;

  const sortedBookmarks = sortBookmarks(bookmarks, book.chapters || []);
  const sortedHighlights = [...highlights].sort((a, b) => (a.pageNumber || 0) - (b.pageNumber || 0));
  const sortedNotes = [...notes].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  const tabs = [
    { id: 'highlights', label: 'Highlights', count: highlights.length, icon: Highlighter },
    { id: 'bookmarks', label: 'Bookmarks', count: bookmarks.length, icon: Bookmark },
    { id: 'notes', label: 'Notes', count: notes.length, icon: StickyNote },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-text-primary/30 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <aside
        data-reader-popover="study-notes"
        className="relative w-full max-w-[440px] h-full bg-surface border-l border-border shadow-elevated flex flex-col animate-fade-up"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-light-green text-primary flex items-center justify-center shrink-0">
              <NotebookPen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-[16px] font-bold text-text-primary truncate">My Study Notes</h2>
              <p className="text-[12px] text-text-secondary truncate">{book.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Study Notes"
            className="p-1.5 rounded-lg text-text-secondary hover:bg-background"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Internal 3-Tab Switcher */}
        <div className="px-4 pt-3 pb-2 border-b border-border">
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-[12px] bg-background border border-border">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center gap-1 h-9 px-2 rounded-[9px] text-[12px] font-bold transition-colors whitespace-nowrap ${
                    active ? 'bg-primary text-white shadow-sm' : 'text-text-secondary hover:text-primary'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] px-1.5 rounded-full tabular-nums shrink-0 ${
                      active ? 'bg-white/25 text-white' : 'bg-surface text-text-secondary'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* HIGHLIGHTS TAB */}
          {activeTab === 'highlights' && (
            <>
              {sortedHighlights.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <Highlighter className="w-8 h-8 text-text-secondary/50 mx-auto" />
                  <p className="text-[14px] font-bold text-text-primary">No highlights yet</p>
                  <p className="text-[12.5px] text-text-secondary max-w-[240px] mx-auto">
                    Select any text inside the PDF and pick Yellow, Green, or Pink to save it here.
                  </p>
                </div>
              ) : (
                sortedHighlights.map((h) => {
                  const style = getHighlightStyle(h.colour);
                  return (
                    <div
                      key={h.id}
                      className="p-3.5 rounded-[14px] border border-border bg-surface space-y-2.5 hover:border-primary/40 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onJumpToHighlight(h);
                          onClose();
                        }}
                        className="w-full text-left group"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span
                            className="text-[10.5px] font-bold px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: style.chipBg, color: style.chipText }}
                          >
                            {style.label}
                          </span>
                          <span className="text-[11px] font-semibold text-text-secondary tabular-nums">
                            {h.printedPage ? `p${h.printedPage} (PDF ${h.pageNumber})` : `PDF p${h.pageNumber}`}
                            {h.createdAt ? ` • ${formatShortDate(h.createdAt)}` : ''}
                          </span>
                        </div>
                        <p
                          className="text-[13px] text-text-primary leading-relaxed pl-2.5 border-l-4 rounded-r"
                          style={{ borderColor: style.swatch }}
                        >
                          “{h.selectedText}”
                        </p>
                        <p className="text-[11.5px] font-semibold text-primary mt-1.5 inline-flex items-center gap-1 group-hover:underline">
                          <span>{h.chapterName || book.title}</span>
                          <ArrowRight className="w-3 h-3" />
                        </p>
                      </button>

                      <div className="flex items-center justify-between pt-2 border-t border-border/70">
                        <div className="flex items-center gap-1.5">
                          {HIGHLIGHT_COLOURS.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => onUpdateHighlightColour(h.id, c.id)}
                              title={`Switch to ${c.label}`}
                              aria-label={`Switch colour to ${c.label}`}
                              className={`w-4 h-4 rounded-full ${
                                h.colour === c.id ? 'ring-2 ring-primary ring-offset-1' : 'border border-black/15'
                              }`}
                              style={{ backgroundColor: c.swatch }}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteHighlight(h.id)}
                          aria-label="Delete highlight"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11.5px] font-semibold text-text-secondary hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}

          {/* BOOKMARKS TAB */}
          {activeTab === 'bookmarks' && (
            <>
              {sortedBookmarks.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <Bookmark className="w-8 h-8 text-text-secondary/50 mx-auto" />
                  <p className="text-[14px] font-bold text-text-primary">No bookmarks yet</p>
                  <p className="text-[12.5px] text-text-secondary max-w-[240px] mx-auto">
                    Click the bookmark icon in the toolbar or press Ctrl/Cmd + B to save important pages.
                  </p>
                </div>
              ) : (
                sortedBookmarks.map((bm) => (
                  <div
                    key={bm.id}
                    className="p-3.5 rounded-[14px] border border-border bg-surface space-y-2 hover:border-primary/40 transition-colors"
                  >
                    {editingBmId === bm.id ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          autoFocus
                          value={editBmText}
                          onChange={(e) => setEditBmText(e.target.value)}
                          className="flex-1 h-8 px-2.5 rounded-lg border border-primary text-[12.5px] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            onSaveBookmark({ ...bm, label: editBmText.trim() });
                            setEditingBmId(null);
                          }}
                          className="p-1.5 rounded-lg bg-primary text-white"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingBmId(null)}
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
                          className="text-left flex-1 min-w-0 group"
                        >
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[12.5px] font-bold text-primary tabular-nums">
                              {bm.printedPage ? `Printed p${bm.printedPage}` : `PDF p${bm.pageNumber}`}
                            </span>
                            {bm.printedPage && (
                              <span className="text-[11px] text-text-secondary tabular-nums">
                                (PDF {bm.pageNumber})
                              </span>
                            )}
                            {bm.label && (
                              <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-amber-soft text-amber-dark">
                                {bm.label}
                              </span>
                            )}
                          </div>
                          <p className="text-[13px] font-semibold text-text-primary mt-1 group-hover:text-primary inline-flex items-center gap-1">
                            <span className="truncate">{bm.chapterName || book.title}</span>
                            <ArrowRight className="w-3 h-3 shrink-0" />
                          </p>
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingBmId(bm.id);
                              setEditBmText(bm.label || '');
                            }}
                            aria-label="Edit bookmark label"
                            className="p-1.5 rounded-lg hover:bg-background text-text-secondary hover:text-primary"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteBookmark(bm.id)}
                            aria-label="Delete bookmark"
                            className="p-1.5 rounded-lg hover:bg-red-50 text-text-secondary hover:text-red-700"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </>
          )}

          {/* NOTES TAB */}
          {activeTab === 'notes' && (
            <>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAddPageNote();
                }}
                className="unnati-btn-secondary w-full h-10 text-[13px]"
              >
                <Plus className="w-4 h-4" />
                <span>Add Note for Current Page</span>
              </button>

              {sortedNotes.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <StickyNote className="w-8 h-8 text-text-secondary/50 mx-auto" />
                  <p className="text-[14px] font-bold text-text-primary">No notes yet</p>
                  <p className="text-[12.5px] text-text-secondary max-w-[240px] mx-auto">
                    Select text inside the PDF and click Add Note, or create a page note above.
                  </p>
                </div>
              ) : (
                sortedNotes.map((note) => (
                  <div
                    key={note.id}
                    className="p-3.5 rounded-[14px] border border-border bg-surface space-y-2 hover:border-primary/40 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToPage(note.pageNumber);
                        onClose();
                      }}
                      className="w-full text-left group space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[11px] font-semibold text-text-secondary">
                        <span className="text-primary truncate">{note.chapterName || book.title}</span>
                        <span className="tabular-nums shrink-0 ml-2">
                          {note.printedPage ? `p${note.printedPage} (PDF ${note.pageNumber})` : `PDF p${note.pageNumber}`}
                        </span>
                      </div>
                      {note.selectedText && (
                        <p className="text-[11.5px] text-amber-dark bg-amber-soft/60 px-2.5 py-1.5 rounded-lg line-clamp-2">
                          “{note.selectedText}”
                        </p>
                      )}
                      <p className="text-[13.5px] text-text-primary whitespace-pre-wrap leading-relaxed">
                        {note.content}
                      </p>
                    </button>

                    <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-border/70">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onEditNote(note);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11.5px] font-semibold text-text-secondary hover:bg-background hover:text-primary"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(note.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11.5px] font-semibold text-text-secondary hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
