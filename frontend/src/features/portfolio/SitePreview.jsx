/**
 * SitePreview — the website in an iframe, so it reacts to its own width and
 * keeps its styles to itself. Its content policy blocks every script inside, so
 * the motion is run from here. (A sandbox without allow-scripts would block them
 * too, but browsers show no canvas in such a frame.) The desktop view is a full-size page, scaled down to fit.
 */

import { useEffect, useRef, useState } from 'react';
import { Monitor, Smartphone } from 'lucide-react';
import { startMotion } from './motion';

const DESKTOP_WIDTH = 1280;
const MOBILE_WIDTH = 390;
const TYPING_PAUSE_MS = 250;

const DEVICES = [['desktop', 'Desktop', Monitor], ['mobile', 'Mobile', Smartphone]];

export default function SitePreview({ site }) {
  const frame = useRef(null);
  const box = useRef(null);
  const stop = useRef(() => {}); // ends the motion of the website on show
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
    if (!ready) return undefined;
    const show = () => {
      const doc = frame.current.contentDocument;
      const fonts = doc.getElementById('site-fonts');
      const newTheme = fonts.getAttribute('href') !== site.fonts;
      stop.current();
      if (newTheme) fonts.href = site.fonts;
      doc.getElementById('site-css').textContent = site.css;
      doc.body.innerHTML = site.body;
      if (newTheme) doc.defaultView.scrollTo(0, 0);
      stop.current = startMotion(doc.body.firstElementChild, { replay: newTheme });
    };
    const timer = setTimeout(show, TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [site, ready]);

  useEffect(() => () => stop.current(), []);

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
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          srcDoc='<!DOCTYPE html><meta http-equiv="Content-Security-Policy" content="script-src &#39;none&#39;; object-src &#39;none&#39;"><meta name="viewport" content="width=device-width"><link rel="stylesheet" id="site-fonts"><style id="site-css"></style><body></body>'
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
