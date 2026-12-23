/**
 * PdfPreview — shows a resume exactly as its PDF will look.
 * The old pages stay visible until the new ones are ready.
 */

import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

const DEBOUNCE_MS = 400;
const RENDER_WIDTH = 720;

export default function PdfPreview({ content, template, accentColor, maxPages, width = RENDER_WIDTH, label = 'Resume preview' }) {
  const containerRef = useRef(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'

  useEffect(() => {
    let cancelled = false;
    const isFirst = !containerRef.current?.childElementCount;

    const timer = setTimeout(async () => {
      try {
        const { createPdf, drawPdf } = await import('./renderPdf');
        const blob = await createPdf({ content, template, accentColor });
        if (cancelled) return;
        const canvases = await drawPdf(blob, { width, maxPages });
        if (cancelled) return;
        canvases.forEach((canvas) => { canvas.className = 'w-full h-auto bg-white rounded shadow-lg'; });
        containerRef.current.replaceChildren(...canvases);
        setStatus('ready');
      } catch (err) {
        console.error('Resume preview failed', err);
        if (!cancelled) setStatus('error');
      }
    }, isFirst ? 0 : DEBOUNCE_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [content, template, accentColor, maxPages, width]);

  return (
    <div role="img" aria-label={label}>
      {status === 'loading' && (
        <div className="aspect-[210/297] bg-white/5 rounded flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-slate-500" />
        </div>
      )}
      {status === 'error' && <p className="text-sm text-red-400 p-3">The preview could not be created. Your text is not lost.</p>}
      <div ref={containerRef} className="space-y-4" />
    </div>
  );
}
