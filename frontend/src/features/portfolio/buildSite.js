/**
 * buildSite — turns resume content into a complete website: index.html and
 * style.css. The preview, the public page and the download all use its output,
 * so visitors see exactly the code the owner can copy.
 */

import { joinText } from '../../utils/resumeText.js';
import { palette } from './colors.js';
import { block, el, escape, prepare } from './html.js';
import gazette from './layouts/gazette.js';
import manual from './layouts/manual.js';
import poster from './layouts/poster.js';
import split from './layouts/split.js';
import studio from './layouts/studio.js';
import swiss from './layouts/swiss.js';
import { resolveTheme } from './themes.js';

const LAYOUTS = { gazette, manual, poster, split, studio, swiss };

const RESET = `body { margin: 0; }
.site { min-height: 100vh; overflow-wrap: break-word; -webkit-font-smoothing: antialiased; }
.site, .site * { box-sizing: border-box; }
h1, h2, h3, h4, p, ul, dl { margin: 0; }
h1, h2, h3, h4 { text-wrap: balance; }
a { color: inherit; text-decoration: none; }
a:focus-visible, summary:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
`;

/**
 * @returns {{ body: string, css: string, html: string, fonts: string }} `html` is
 *   the complete index.html, which loads style.css; `body` is the part inside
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
    el('body', body),
  )}\n`;

  return { body, html, fonts, css: block(RESET, layout.css(colors, c)) };
};
