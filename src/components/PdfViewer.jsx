import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Loader2, Sparkles, AlertCircle, ExternalLink } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist/build/pdf.min.mjs';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export function PdfViewer({
  pdfUrl,
  pageNumber = 1,
  zoom = 100,
  onDocLoaded,
  onTextSelected,
  onSearchResults,
  searchQuery = '',
  searchTrigger = 0,
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const textLayerRef = useRef(null);
  const pdfDocRef = useRef(null);
  const renderTaskRef = useRef(null);

  const [loadingDoc, setLoadingDoc] = useState(true);
  const [renderingPage, setRenderingPage] = useState(false);
  const [error, setError] = useState('');
  const [selectedSnippet, setSelectedSnippet] = useState('');
  const [pillPos, setPillPos] = useState(null);

  const onDocLoadedRef = useRef(onDocLoaded);
  const onSearchResultsRef = useRef(onSearchResults);
  useEffect(() => {
    onDocLoadedRef.current = onDocLoaded;
  }, [onDocLoaded]);
  useEffect(() => {
    onSearchResultsRef.current = onSearchResults;
  }, [onSearchResults]);

  // Load PDF document once per URL
  useEffect(() => {
    let cancelled = false;
    setLoadingDoc(true);
    setError('');
    setSelectedSnippet('');
    setPillPos(null);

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
        onDocLoadedRef.current?.(doc.numPages);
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
  }, [pdfUrl]);

  // Render active page + text layer whenever page or zoom changes
  useEffect(() => {
    const doc = pdfDocRef.current;
    if (!doc || loadingDoc) return;

    let cancelled = false;
    const safePage = Math.max(1, Math.min(doc.numPages, pageNumber));
    setRenderingPage(true);
    setSelectedSnippet('');
    setPillPos(null);

    doc
      .getPage(safePage)
      .then(async (pdfPage) => {
        if (cancelled) return;
        const canvas = canvasRef.current;
        const textDiv = textLayerRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        // Cancel any previous in-flight render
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

        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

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

        // Build clean selectable text layer overlay
        textDiv.innerHTML = '';
        textDiv.style.width = `${Math.floor(viewport.width)}px`;
        textDiv.style.height = `${Math.floor(viewport.height)}px`;

        try {
          const textContent = await pdfPage.getTextContent();
          if (cancelled) return;

          const frag = document.createDocumentFragment();
          for (const item of textContent.items) {
            if (!item.str) continue;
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
        } catch {
          // text layer is optional enhancement; ignore errors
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
  }, [pageNumber, zoom, loadingDoc]);

  // Full-text search across the PDF (scans up to 140 pages quickly)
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
      if (!cancelled) onSearchResults?.(matches);
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTrigger]);

  const handleMouseUp = useCallback(() => {
    const sel = window.getSelection();
    const text = (sel?.toString() || '').replace(/\s+/g, ' ').trim();
    if (text.length >= 4 && containerRef.current && sel.rangeCount > 0) {
      const rect = sel.getRangeAt(0).getBoundingClientRect();
      const parentRect = containerRef.current.getBoundingClientRect();
      setSelectedSnippet(text.slice(0, 600));
      setPillPos({
        top: Math.max(12, rect.top - parentRect.top - 44),
        left: Math.min(
          Math.max(16, rect.left - parentRect.left + rect.width / 2 - 96),
          Math.max(16, parentRect.width - 210)
        ),
      });
    } else {
      setSelectedSnippet('');
      setPillPos(null);
    }
  }, []);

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
        <div className="relative shadow-sm border border-border/80 rounded-[6px] overflow-hidden bg-white">
          <canvas ref={canvasRef} className="block" />
          <div ref={textLayerRef} className="pdf-text-layer" aria-label="Selectable textbook text" />
          {renderingPage && (
            <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-surface/90 border border-border shadow-sm flex items-center gap-1.5 text-[11.5px] font-semibold text-primary">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Rendering...</span>
            </div>
          )}
        </div>
      )}

      {/* Floating Highlight-to-Ask Action Pill */}
      {selectedSnippet && pillPos && (
        <button
          type="button"
          onClick={() => {
            onTextSelected?.(selectedSnippet);
            setSelectedSnippet('');
            setPillPos(null);
            window.getSelection()?.removeAllRanges?.();
          }}
          style={{ top: `${pillPos.top}px`, left: `${pillPos.left}px` }}
          className="absolute z-20 inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-primary text-white text-[12px] font-bold shadow-elevated hover:bg-primary-hover transition-all animate-fade-up whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-accent" />
          <span>Ask Unnati AI about this</span>
        </button>
      )}
    </div>
  );
}
