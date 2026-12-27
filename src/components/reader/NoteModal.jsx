import React, { useState, useEffect } from 'react';
import { X, StickyNote, Quote, Save } from 'lucide-react';

export function NoteModal({
  open,
  mode = 'create', // 'create' | 'edit'
  initialNote = '',
  selectedText = '',
  chapterName = '',
  pageBadge = '',
  onSave,
  onClose,
}) {
  const [content, setContent] = useState(initialNote);

  useEffect(() => {
    if (open) setContent(initialNote || '');
  }, [open, initialNote]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    onSave(content.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-text-primary/35 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        data-reader-popover="note-modal"
        className="w-full max-w-md bg-surface border border-border rounded-[18px] shadow-elevated p-5 space-y-4 animate-fade-up"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-light-green text-primary flex items-center justify-center shrink-0">
              <StickyNote className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-[16px] font-bold text-text-primary leading-tight">
                {mode === 'edit' ? 'Edit Study Note' : selectedText ? 'Add Note to Selection' : 'Add Page Note'}
              </h3>
              <p className="text-[12px] text-text-secondary">
                {pageBadge}
                {chapterName ? ` • ${chapterName}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close note modal"
            className="p-1.5 rounded-lg text-text-secondary hover:bg-background"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {selectedText && (
          <div className="p-3 rounded-[12px] bg-amber-soft/65 border border-amber-accent/40 flex items-start gap-2">
            <Quote className="w-3.5 h-3.5 text-amber-dark shrink-0 mt-0.5" />
            <p className="text-[12.5px] text-amber-dark leading-relaxed line-clamp-4">
              {selectedText}
            </p>
          </div>
        )}

        <div>
          <label
            htmlFor="unnati-note-textarea"
            className="block text-[12.5px] font-semibold text-text-primary mb-1.5"
          >
            Your note
          </label>
          <textarea
            id="unnati-note-textarea"
            autoFocus
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a key point, reminder, or exam tip..."
            className="w-full rounded-[12px] border border-border bg-background p-3 text-[13.5px] text-text-primary focus:outline-none focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15 resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="unnati-btn-secondary h-9 px-4 text-[13px]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!content.trim()}
            className="unnati-btn-primary h-9 px-4 text-[13px] disabled:opacity-45"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{mode === 'edit' ? 'Save Changes' : 'Save Note'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
