/**
 * SitePreview — the website in an iframe, so it reacts to its own width and
 * keeps its styles to itself. Scripts are not allowed inside. The desktop view
 * is a full-size page that is scaled down to fit.
 */

import { useEffect, useRef, useState } from 'react';
import { Monitor, Smartphone } from 'lucide-react';

const DESKTOP_WIDTH = 1280;
const MOBILE_WIDTH = 390;

const DEVICES = [['desktop', 'Desktop', Monitor], ['mobile', 'Mobile', Smartphone]];

export default function SitePreview({ site }) {
  const frame = useRef(null);
  const box = useRef(null);
  const [ready, setReady] = useState(false);
  const [device, setDevice] = useState('desktop');
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  // Updating the open document instead of reloading keeps the scroll position
  useEffect(() => {
    const doc = frame.current?.contentDocument;
    if (!ready || !doc) return;
    const fonts = doc.getElementById('site-fonts');
    if (fonts.getAttribute('href') !== site.fonts) fonts.href = site.fonts;
    doc.getElementById('site-css').textContent = site.css;
    doc.body.innerHTML = site.body;
  }, [site, ready]);

  const frameWidth = device === 'desktop' ? DESKTOP_WIDTH : MOBILE_WIDTH;
  const scale = Math.min(1, size.width / frameWidth);

  return (
    <div className="bg-surface-card">
      <div className="flex gap-2 p-3 border-b border-surface-border" role="group" aria-label="Preview size">
        {DEVICES.map(([key, label, Icon]) => (
          <button
            key={key} onClick={() => setDevice(key)} aria-pressed={device === key}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm ${device === key ? 'bg-surface-hover text-white' : 'text-slate-400 hover:text-white'}`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>
      <div ref={box} className="h-[70vh] overflow-hidden">
        <iframe
          ref={frame}
          title="Website preview"
          sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          srcDoc='<!DOCTYPE html><meta name="viewport" content="width=device-width"><link rel="stylesheet" id="site-fonts"><style id="site-css"></style><body></body>'
          onLoad={() => setReady(true)}
          className="block origin-top-left"
          style={{
            width: frameWidth,
            height: scale ? size.height / scale : 0,
            transform: `scale(${scale})`,
            marginLeft: Math.max(0, (size.width - frameWidth * scale) / 2),
          }}
        />
      </div>
    </div>
  );
}
