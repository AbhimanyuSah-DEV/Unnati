import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Loader2,
  Sparkles,
  AlertCircle,
  ExternalLink,
  Highlighter,
  MessageSquarePlus,
  Copy,
  Check,
  Trash2,
  X,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist/build/pdf.min.mjs';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  HIGHLIGHT_COLOURS,
  getHighlightStyle,
  normalizeAndMergeRects,
  extractSelectionContext,
  verifyHighlightAnchor,
} from '../services/annotationService';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export function PdfViewer({
  pdfUrl,
  pageNumber = 1,
  zoom = 100,
  highlights = [],
  focusedHighlightId = null,
  onDocLoaded,
  onTextSelected,
  onCreateHighlight,
  onUpdateHighlightColour,
  onDeleteHighlight,
  onAddNoteFromSelection,
  onSearchResults,
  searchQuery = '',
  searchTrigger = 0,
}) {
  const containerRef = useRef(null);
  const pageFrameRef = useRef(null);
  const canvasRef = useRef(null);
  const textLayerRef = useRef(null);
  const pdfDocRef = useRef(null);
  const renderTaskRef = useRef(null);
  const pageTextRef = useRef('');

  const [loadingDoc, setLoadingDoc] = useState(true);
  const [renderingPage, setRenderingPage] = useState(false);
  const [error, setError] = useState('');
  const [pageSize, setPageSize] = useState({ width: 0, height: 0 });
  const [pageTextVersion, setPageTextVersion] = useState(0);

  // Floating Moonlight-style selection toolbar state
  const [selection, setSelection] = useState(null); // { text, rects, prefixText, suffixText, occurrenceIndex, pos }
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Active existing highlight popover state
  const [activeHighlight, setActiveHighlight] = useState(null); // { item, pos }
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const onDocLoadedRef = useRef(onDocLoaded);
  const onSearchResultsRef = useRef(onSearchResults);
  useEffect(() => {
    onDocLoadedRef.current = onDocLoaded;
  }, [onDocLoaded]);
  useEffect(() => {
    onSearchResultsRef.current = onSearchResults;
  }, [onSearchResults]);

  const clearSelectionToolbar = useCallback(() => {
    setSelection(null);
    setPaletteOpen(false);
    setCopied(false);
  }, []);

  // Escape clears selection toolbar & highlight popover
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        clearSelectionToolbar();
        setActiveHighlight(null);
        setConfirmDeleteId(null);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && activeHighlight) {
        const tag = e.target?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        setConfirmDeleteId(activeHighlight.item.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeHighlight, clearSelectionToolbar]);

  // Dismiss popovers when clicking outside the container
  useEffect(() => {
    const onOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        clearSelectionToolbar();
        setActiveHighlight(null);
        setConfirmDeleteId(null);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, [clearSelectionToolbar]);

  // Load PDF document once per URL
  useEffect(() => {
    let cancelled = false;
    setLoadingDoc(true);
    setError('');
    clearSelectionToolbar();
    setActiveHighlight(null);
    pageTextRef.current = '';

    const loadingTask = pdfjsLib.getDocument({
      url: pdfUrl,
      cMapUrl: '/pdfjs/cmaps/',
      cMapPacked: true,
      standardFontDataUrl: '/pdfjs/standard_fonts/',
      wasmUrl: '/pdfjs/wasm/',
      iccUrl: '/pdfjs/iccs/',
    });
    loadingTask.promise
      .then((doc) => {
        if (cancelled) {
          doc.destroy?.();
          return;
        }
        pdfDocRef.current = doc;
        const fp = doc.fingerprints?.[0] || doc.fingerprint || null;
        onDocLoadedRef.current?.(doc.numPages, fp);
        setLoadingDoc(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('PDF load failed:', err);
        setError('Could not render PDF inline. You can still open it in a new tab.');
        setLoadingDoc(false);
      });

    return () => {
      cancelled = true;
      renderTaskRef.current?.cancel?.();
      loadingTask.destroy?.();
    };
  }, [pdfUrl, clearSelectionToolbar]);

  // Render active page + text layer whenever page or zoom changes
  useEffect(() => {
    const doc = pdfDocRef.current;
    if (!doc || loadingDoc) return;

    let cancelled = false;
    const safePage = Math.max(1, Math.min(doc.numPages, pageNumber));
    setRenderingPage(true);
    clearSelectionToolbar();
    setActiveHighlight(null);
    setConfirmDeleteId(null);
    pageTextRef.current = '';

    doc
      .getPage(safePage)
      .then(async (pdfPage) => {
        if (cancelled) return;
        const canvas = canvasRef.current;
        const textDiv = textLayerRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        try {
          renderTaskRef.current?.cancel?.();
        } catch {
          // ignore
        }

        const baseViewport = pdfPage.getViewport({ scale: 1 });
        const availWidth = Math.max(300, container.clientWidth - 32);
        const fitScale = Math.min(availWidth / baseViewport.width, 1.8);
        const finalScale = fitScale * (zoom / 100);
        const viewport = pdfPage.getViewport({ scale: finalScale });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const cssWidth = Math.floor(viewport.width);
        const cssHeight = Math.floor(viewport.height);

        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${cssWidth}px`;
        canvas.style.height = `${cssHeight}px`;

        const ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const renderTask = pdfPage.render({ canvasContext: ctx, viewport });
        renderTaskRef.current = renderTask;

        try {
          await renderTask.promise;
        } catch (err) {
          if (err?.name === 'RenderingCancelledException') return;
          throw err;
        }

        if (cancelled || !textDiv) return;

        textDiv.innerHTML = '';
        textDiv.style.width = `${cssWidth}px`;
        textDiv.style.height = `${cssHeight}px`;
        setPageSize({ width: cssWidth, height: cssHeight });

        try {
          const textContent = await pdfPage.getTextContent();
          if (cancelled) return;

          const joinedParts = [];
          const frag = document.createDocumentFragment();
          for (const item of textContent.items) {
            if (!item.str) continue;
            joinedParts.push(item.str);
            const tx = pdfjsLib.Util.transform(viewport.transform, item.transform);
            const fontHeight = Math.hypot(tx[2], tx[3]);
            const span = document.createElement('span');
            span.textContent = item.str;
            span.style.left = `${tx[4]}px`;
            span.style.top = `${tx[5] - fontHeight}px`;
            span.style.fontSize = `${Math.max(6, fontHeight)}px`;
            span.style.fontFamily = item.fontName || 'sans-serif';
            const angle = Math.atan2(tx[1], tx[0]);
            if (Math.abs(angle) > 0.01) {
              span.style.transform = `rotate(${angle}rad)`;
            }
            frag.appendChild(span);
          }
          textDiv.appendChild(frag);
          pageTextRef.current = joinedParts.join(' ');
          setPageTextVersion((v) => v + 1);
        } catch {
          // text layer is optional enhancement
        }

        setRenderingPage(false);
      })
      .catch((err) => {
        if (cancelled || err?.name === 'RenderingCancelledException') return;
        console.error('Page render error:', err);
        setRenderingPage(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pageNumber, zoom, loadingDoc, clearSelectionToolbar]);

  // Scroll focused highlight into view when jumped from Study Notes drawer
  useEffect(() => {
    if (!focusedHighlightId || !pageFrameRef.current || renderingPage) return;
    const match = highlights.find((h) => h.id === focusedHighlightId);
    const firstRect = match?.positionData?.rects?.[0];
    if (!firstRect) return;
    const el = pageFrameRef.current.querySelector(`[data-highlight-id="${focusedHighlightId}"]`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [focusedHighlightId, highlights, renderingPage, pageSize]);

  // Full-text search across the PDF
  useEffect(() => {
    const q = searchQuery.trim().toLowerCase();
    const doc = pdfDocRef.current;
    if (!q || !doc || searchTrigger === 0) return;

    let cancelled = false;
    (async () => {
      const matches = [];
      const limit = Math.min(doc.numPages, 140);
      for (let i = 1; i <= limit; i++) {
        if (cancelled) return;
        try {
          const p = await doc.getPage(i);
          const tc = await p.getTextContent();
          const joined = tc.items.map((it) => it.str).join(' ');
          const idx = joined.toLowerCase().indexOf(q);
          if (idx !== -1) {
            const start = Math.max(0, idx - 28);
            const snippet = joined.slice(start, idx + q.length + 52).trim();
            matches.push({ page: i, snippet });
            if (matches.length >= 8) break;
          }
        } catch {
          // skip unreadable page
        }
      }
      if (!cancelled) onSearchResultsRef.current?.(matches);
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTrigger]);

  // Compute toolbar position anchored cleanly below (or above if near bottom) the selection
  const computeToolbarPos = useCallback((clientRect, toolbarWidth = 310) => {
    if (!containerRef.current) return { top: 12, left: 16 };
    const parentRect = containerRef.current.getBoundingClientRect();
    const spaceBelow = parentRect.bottom - clientRect.bottom;
    const rawTop =
      spaceBelow >= 64
        ? clientRect.bottom - parentRect.top + 10
        : Math.max(10, clientRect.top - parentRect.top - 56);
    const maxTop = Math.max(10, parentRect.height - 56);
    const rawLeft = clientRect.left - parentRect.left + clientRect.width / 2 - toolbarWidth / 2;
    const maxLeft = Math.max(12, parentRect.width - toolbarWidth - 12);
    return {
      top: Math.min(maxTop, Math.max(10, rawTop)),
      left: Math.min(maxLeft, Math.max(12, rawLeft)),
    };
  }, []);

  const handleMouseUp = useCallback(
    (e) => {
      // Ignore clicks inside floating toolbars or popovers
      if (e.target?.closest?.('[data-reader-popover]')) return;

      const sel = window.getSelection();
      const rawText = (sel?.toString() || '').replace(/\s+/g, ' ').trim();

      if (rawText.length >= 3 && pageFrameRef.current && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        // Only handle selections that originate inside the PDF text layer
        if (textLayerRef.current && !textLayerRef.current.contains(range.commonAncestorContainer)) {
          return;
        }
        const frameRect = pageFrameRef.current.getBoundingClientRect();
        const clientRects = Array.from(range.getClientRects()).map((r) => ({
          x: r.left - frameRect.left,
          y: r.top - frameRect.top,
          width: r.width,
          height: r.height,
        }));
        const normRects = normalizeAndMergeRects(clientRects, frameRect.width, frameRect.height);
        const context = extractSelectionContext(pageTextRef.current, rawText);
        const bound = range.getBoundingClientRect();

        setActiveHighlight(null);
        setConfirmDeleteId(null);
        setPaletteOpen(false);
        setCopied(false);
        setSelection({
          text: rawText.slice(0, 800),
          rects: normRects,
          ...context,
          pos: computeToolbarPos(bound, 316),
        });
        return;
      }

      // No text selected — check if user clicked directly on an existing highlight!
      clearSelectionToolbar();
      if (pageFrameRef.current && highlights.length > 0 && pageSize.width > 0 && pageSize.height > 0) {
        const frameRect = pageFrameRef.current.getBoundingClientRect();
        const nx = (e.clientX - frameRect.left) / frameRect.width;
        const ny = (e.clientY - frameRect.top) / frameRect.height;

        if (nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1) {
          const hit = highlights.find((h) =>
            (h.positionData?.rects || []).some(
              (r) => nx >= r.x - 0.004 && nx <= r.x + r.w + 0.004 && ny >= r.y - 0.004 && ny <= r.y + r.h + 0.004
            )
          );
          if (hit) {
            const firstR = hit.positionData.rects[0];
            const pseudoClientRect = {
              top: frameRect.top + firstR.y * frameRect.height,
              bottom: frameRect.top + (firstR.y + firstR.h) * frameRect.height,
              left: frameRect.left + firstR.x * frameRect.width,
              width: firstR.w * frameRect.width,
            };
            setConfirmDeleteId(null);
            setActiveHighlight({ item: hit, pos: computeToolbarPos(pseudoClientRect, 260) });
            return;
          }
        }
      }
      setActiveHighlight(null);
      setConfirmDeleteId(null);
    },
    [clearSelectionToolbar, computeToolbarPos, highlights, pageSize]
  );

  const handleApplyHighlight = (colourId) => {
    if (!selection) return;
    onCreateHighlight?.({
      selectedText: selection.text,
      prefixText: selection.prefixText,
      suffixText: selection.suffixText,
      colour: colourId,
      positionData: {
        rects: selection.rects,
        occurrenceIndex: selection.occurrenceIndex,
        anchorType: 'normalized-rects-v1',
      },
    });
    window.getSelection()?.removeAllRanges?.();
    clearSelectionToolbar();
  };

  const handleCopySelection = () => {
    if (!selection?.text) return;
    navigator.clipboard?.writeText(selection.text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const handleAskAiSelection = () => {
    if (!selection?.text) return;
    onTextSelected?.(selection.text);
    window.getSelection()?.removeAllRanges?.();
    clearSelectionToolbar();
  };

  const handleAddNoteSelection = () => {
    if (!selection?.text) return;
    onAddNoteFromSelection?.(selection.text);
    window.getSelection()?.removeAllRanges?.();
    clearSelectionToolbar();
  };

  // Validate highlights on the current page (memoized via pageTextVersion)
  const renderedHighlights = React.useMemo(() => {
    return highlights.map((h) => ({
      item: h,
      anchor: verifyHighlightAnchor(h, pageTextRef.current),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [highlights, pageTextVersion]);

  if (error) {
    return (
      <div className="w-full max-w-3xl unnati-card p-10 text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-amber-soft text-amber-dark flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-[17px] font-bold text-text-primary">Inline preview unavailable</h3>
        <p className="text-[13.5px] text-text-secondary max-w-sm mx-auto">{error}</p>
        <a
          href={pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="unnati-btn-primary h-10 px-5 text-[13.5px] mt-2 inline-flex"
        >
          <span>Open PDF in New Tab</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onMouseUp={handleMouseUp}
      className="relative w-full max-w-4xl flex flex-col items-center justify-center bg-surface border border-border rounded-[16px] shadow-card p-4 min-h-[620px] overflow-x-auto"
    >
      {loadingDoc && (
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-text-secondary">
          <Loader2 className="w-7 h-7 animate-spin text-primary" />
          <p className="text-[14px] font-semibold">Loading official Balbharati textbook...</p>
        </div>
      )}

      {!loadingDoc && (
        <div
          ref={pageFrameRef}
          className="relative z-0 shadow-sm border border-border/80 rounded-[6px] overflow-hidden bg-white"
        >
          <canvas ref={canvasRef} className="block" />

          {/* Persistent Normalized Highlight Layer (sits between canvas and selectable text) */}
          <div className="pdf-highlight-layer" aria-hidden="true">
            {renderedHighlights.map(({ item, anchor }) => {
              if (anchor.status !== 'anchored') return null;
              const style = getHighlightStyle(item.colour);
              const isFocused = focusedHighlightId === item.id;
              return (item.positionData?.rects || []).map((r, idx) => (
                <div
                  key={`${item.id}-${idx}`}
                  data-highlight-id={idx === 0 ? item.id : undefined}
                  className={`pdf-highlight-rect ${isFocused ? 'pdf-highlight-pulse' : ''}`}
                  style={{
                    left: `${r.x * 100}%`,
                    top: `${r.y * 100}%`,
                    width: `${r.w * 100}%`,
                    height: `${r.h * 100}%`,
                    backgroundColor: style.fill,
                    borderBottom: `1.5px solid ${style.border}`,
                  }}
                />
              ));
            })}
          </div>

          <div ref={textLayerRef} className="pdf-text-layer" aria-label="Selectable textbook text" />

          {renderingPage && (
            <div className="absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full bg-surface/90 border border-border shadow-sm flex items-center gap-1.5 text-[11.5px] font-semibold text-primary">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Rendering...</span>
            </div>
          )}
        </div>
      )}

      {/* Recoverable highlight indicator (only if a saved highlight couldn't re-anchor strictly) */}
      {!loadingDoc && renderedHighlights.some((h) => h.anchor.status === 'recoverable') && (
        <div className="mt-2.5 px-3 py-1 rounded-full bg-amber-soft border border-amber-accent/40 text-amber-dark text-[11.5px] font-semibold">
          Some saved highlights on this page are stored safely in Study Notes.
        </div>
      )}

      {/* Floating Moonlight-Inspired Selection Pill Toolbar */}
      {selection && selection.pos && (
        <div
          data-reader-popover="selection"
          style={{ top: `${selection.pos.top}px`, left: `${selection.pos.left}px` }}
          className="absolute z-40 flex items-center gap-1 p-1.5 rounded-full bg-white border border-border shadow-elevated animate-fade-up"
        >
          {/* Highlight toggle / inline 3-colour picker */}
          {paletteOpen ? (
            <div className="flex items-center gap-1.5 px-2 h-8 rounded-full bg-background border border-border">
              {HIGHLIGHT_COLOURS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleApplyHighlight(c.id)}
                  title={`Highlight ${c.label}`}
                  aria-label={`Highlight ${c.label}`}
                  className="w-5 h-5 rounded-full border border-black/15 hover:scale-110 transition-transform"
                  style={{ backgroundColor: c.swatch }}
                />
              ))}
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                aria-label="Close colours"
                className="ml-0.5 text-text-secondary hover:text-text-primary"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              title="Highlight (Yellow, Green, Pink)"
              aria-label="Highlight text"
              className="w-8 h-8 rounded-full flex items-center justify-center text-text-primary hover:bg-amber-soft/75 transition-colors"
            >
              <Highlighter className="w-4 h-4" />
            </button>
          )}

          {/* Add Note */}
          <button
            type="button"
            onClick={handleAddNoteSelection}
            title="Add Note"
            aria-label="Add Note"
            className="w-8 h-8 rounded-full flex items-center justify-center text-text-primary hover:bg-light-green/70 hover:text-primary transition-colors"
          >
            <MessageSquarePlus className="w-4 h-4" />
          </button>

          {/* Copy */}
          <button
            type="button"
            onClick={handleCopySelection}
            title={copied ? 'Copied!' : 'Copy'}
            aria-label="Copy selected text"
            className="w-8 h-8 rounded-full flex items-center justify-center text-text-primary hover:bg-background transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
          </button>

          {/* Ask UNNATI AI pill */}
          <button
            type="button"
            onClick={handleAskAiSelection}
            className="inline-flex items-center gap-1.5 pl-3 pr-3.5 h-8 rounded-full bg-primary text-white text-[12px] font-bold hover:bg-primary-hover transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-accent" />
            <span>Ask AI</span>
          </button>
        </div>
      )}

      {/* Active Existing Highlight Popover (Colour switch, Note, Ask AI, Delete) */}
      {activeHighlight && (
        <div
          data-reader-popover="highlight"
          style={{ top: `${activeHighlight.pos.top}px`, left: `${activeHighlight.pos.left}px` }}
          className="absolute z-40 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white border border-border shadow-elevated animate-fade-up"
        >
          {confirmDeleteId === activeHighlight.item.id ? (
            <>
              <span className="text-[11.5px] font-semibold text-red-700 pl-1">Delete highlight?</span>
              <button
                type="button"
                onClick={() => {
                  onDeleteHighlight?.(activeHighlight.item.id);
                  setActiveHighlight(null);
                  setConfirmDeleteId(null);
                }}
                className="px-2.5 h-7 rounded-full bg-red-600 text-white text-[11px] font-bold hover:bg-red-700"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-2 h-7 rounded-full bg-background text-text-secondary text-[11px] font-semibold"
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-1 pr-1.5 border-r border-border">
                {HIGHLIGHT_COLOURS.map((c) => {
                  const isCurrent = activeHighlight.item.colour === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        onUpdateHighlightColour?.(activeHighlight.item.id, c.id);
                        setActiveHighlight((prev) =>
                          prev ? { ...prev, item: { ...prev.item, colour: c.id } } : null
                        );
                      }}
                      title={`Switch to ${c.label}`}
                      aria-label={`Switch highlight colour to ${c.label}`}
                      className={`w-5 h-5 rounded-full transition-transform hover:scale-110 ${
                        isCurrent ? 'ring-2 ring-primary ring-offset-1' : 'border border-black/15'
                      }`}
                      style={{ backgroundColor: c.swatch }}
                    />
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  onAddNoteFromSelection?.(activeHighlight.item.selectedText);
                  setActiveHighlight(null);
                }}
                title="Add note for this highlight"
                className="w-7 h-7 rounded-full flex items-center justify-center text-text-primary hover:bg-light-green hover:text-primary"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onTextSelected?.(activeHighlight.item.selectedText);
                  setActiveHighlight(null);
                }}
                title="Ask UNNATI AI"
                className="w-7 h-7 rounded-full flex items-center justify-center text-primary hover:bg-light-green"
              >
                <Sparkles className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteId(activeHighlight.item.id)}
                title="Delete highlight"
                aria-label="Delete highlight"
                className="w-7 h-7 rounded-full flex items-center justify-center text-text-secondary hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
