/**
 * buildSite — turns resume content into a complete website: index.html and
 * style.css, which motion.js brings to life. The preview, the public page and the download all use its output,
 * so visitors see exactly the code the owner can copy.
 */

import { joinText } from '../../utils/resumeText.js';
import { palette } from './colors.js';
import { block, el, escape, prepare } from './html.js';
import atelier from './layouts/atelier.js';
import aura from './layouts/aura.js';
import desktop from './layouts/desktop.js';
import journey from './layouts/journey.js';
import nova from './layouts/nova.js';
import orbit from './layouts/orbit.js';
import pop from './layouts/pop.js';
import prism from './layouts/prism.js';
import pulse from './layouts/pulse.js';
import retro from './layouts/retro.js';
import spotlight from './layouts/spotlight.js';
import velvet from './layouts/velvet.js';
import { resolveTheme } from './themes.js';

const LAYOUTS = { atelier, aura, desktop, journey, nova, orbit, pop, prism, pulse, retro, spotlight, velvet };

const BASE = `body { margin: 0; }
.site { --ease: cubic-bezier(0.16, 1, 0.3, 1); position: relative; min-height: 100vh; overflow-x: clip; overflow-wrap: break-word; -webkit-font-smoothing: antialiased; }
.site, .site * { box-sizing: border-box; }
h1, h2, h3, h4, p, ul, ol { margin: 0; }
h2, h3, h4 { text-wrap: balance; }
i { font-style: normal; }
a { color: inherit; text-decoration: none; }
a:focus-visible { outline: 3px solid currentColor; outline-offset: 4px; }
.icon { width: 1em; height: 1em; flex: none; font-size: 1.15em; vertical-align: -0.14em; }
h1 > span > span { display: inline-block; }
h1 .close { margin-left: -0.085em; }

/* The class "motion" is set by the script, so nothing is hidden without it */
.motion [data-reveal] { opacity: 0; translate: 0 56px; transition: opacity 1s, translate 1.1s var(--ease); transition-delay: calc(var(--i, 0) * 75ms); }
.motion [data-reveal].in { opacity: 1; translate: none; }
.motion [data-reveal="letters"] { opacity: 1; translate: none; }
.motion h1 > span > span { overflow: clip; margin: -0.2em -0.08em; padding: 0.2em 0.08em; }
.motion h1 i { display: inline-block; transform: translateY(135%) rotate(9deg); transform-origin: 0 100%; transition: transform 1.25s var(--ease); transition-delay: calc(var(--i) * 38ms + 120ms); }
.motion h1.in i { transform: none; }
.motion .reading span { opacity: clamp(0.16, calc(var(--p, 0) * (var(--n) + 5) - var(--i)), 1); }
.still, .still * { transition: none !important; }
@media (prefers-reduced-motion: reduce) { .site, .site * { animation: none !important; transition: none !important; } }

`;

/**
 * @returns {{ body: string, css: string, html: string, fonts: string }} `html` is
 *   the complete index.html, which loads style.css and script.js; `body` is the part inside
 *   <body>; `fonts` is the stylesheet with the theme's fonts.
 */
export const buildSite = ({ content, theme, accentColor, photo }) => {
  const layout = LAYOUTS[resolveTheme(theme)];
  const colors = palette(accentColor);
  const c = prepare(content, photo);
  const fonts = `https://fonts.googleapis.com/css2?family=${layout.fonts}&display=swap`;

  const body = el('div class="site"', layout.body(c, colors));
  const title = [escape(c.name), c.headline].filter(Boolean).join(' – ');
  const summary = joinText([content.headline, content.summary], ' – ').replace(/\s+/g, ' ').slice(0, 160);

  const html = `<!DOCTYPE html>\n${el('html lang="en"',
    el('head',
      '<meta charset="UTF-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      `<title>${title}</title>`,
      summary && `<meta name="description" content="${escape(summary)}">`,
      `<link rel="stylesheet" href="${escape(fonts)}">`,
      '<link rel="stylesheet" href="style.css">',
    ),
    el('body', body, '<script src="script.js"></script>'),
  )}\n`;

  return { body, html, fonts, css: block(BASE, layout.css(colors, c)) };
};
