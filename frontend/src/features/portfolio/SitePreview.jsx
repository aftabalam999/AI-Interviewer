/**
 * SitePreview — the website in an iframe, so it reacts to the preview's own
 * width and keeps its styles to itself. Scripts are not allowed inside.
 */

import { useEffect, useRef, useState } from 'react';

export default function SitePreview({ site }) {
  const frame = useRef(null);
  const [ready, setReady] = useState(false);

  // Updating the open document instead of reloading keeps the scroll position
  useEffect(() => {
    const doc = frame.current?.contentDocument;
    if (!ready || !doc) return;
    doc.getElementById('site-css').textContent = site.css;
    doc.body.innerHTML = site.body;
  }, [site, ready]);

  return (
    <iframe
      ref={frame}
      title="Website preview"
      sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      srcDoc='<!DOCTYPE html><meta name="viewport" content="width=device-width"><style id="site-css"></style><body></body>'
      onLoad={() => setReady(true)}
      className="block w-full h-[75vh] bg-white"
    />
  );
}
