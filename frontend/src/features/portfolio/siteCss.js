/**
 * siteCss — the style.css of a portfolio. Written for people to read and edit.
 */

// White or black text, whichever is readable on the accent colour
const textOn = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? '#111827' : '#ffffff';
};

export const baseCss = (accentColor) => {
  const accent = /^#[0-9a-f]{6}$/i.test(accentColor) ? accentColor : '#4f46e5';
  return `/* Change these colours to restyle the whole site */
.site {
  --accent: ${accent};
  --accent-text: ${accent};
  --on-accent: ${textOn(accent)};
  --background: #ffffff;
  --card: #ffffff;
  --border: #e5e7eb;
  --text: #1f2937;
  --heading: #111827;
  --muted: #6b7280;
  --radius: 12px;

  min-height: 100vh;
  background: var(--background);
  color: var(--text);
  font: 16px/1.65 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  overflow-wrap: anywhere;
}

body { margin: 0; }
.site *, .site *::before { box-sizing: border-box; }
.site h1, .site h2, .site h3, .site p, .site ul { margin: 0; }
.site h1, .site h2, .site h3 { color: var(--heading); line-height: 1.25; }
.site a { color: inherit; }

.container { max-width: 900px; margin: 0 auto; padding: 0 24px; }
.muted, .dates { color: var(--muted); }
.accent { color: var(--accent-text); }

/* Introduction */
.intro { display: flex; flex-wrap: wrap; align-items: center; gap: 32px; padding-top: 72px; }
.intro > div { flex: 1 1 280px; }
.photo { width: 120px; height: 120px; border-radius: 50%; object-fit: cover; }
.site h1 { font-size: 42px; }
.headline { font-size: 21px; color: var(--accent-text); }
.site .summary { margin-top: 20px; max-width: 640px; white-space: pre-line; }
.site .contacts { display: flex; flex-wrap: wrap; gap: 6px 20px; margin-top: 24px; font-size: 15px; }

/* Sections */
section { margin-top: 64px; }
.site h2 { margin-bottom: 24px; font-size: 26px; }
section > ul { padding-left: 20px; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 20px; }
.card { padding: 24px; background: var(--card); border: 1px solid var(--border); border-radius: var(--radius); }
.card > ul, .site .card > p:not(.accent):not(.muted), .card > a { margin-top: 12px; }
.card > ul, .job > ul { padding-left: 20px; }
.card > a { display: inline-block; font-weight: 600; }

/* Skills */
.site .group { margin: 20px 0 8px; font-size: 15px; font-weight: 500; color: var(--muted); }
.site .tags { display: flex; flex-wrap: wrap; gap: 8px; padding: 0; list-style: none; }
.tags li { padding: 4px 14px; font-size: 15px; background: var(--card); border: 1px solid var(--border); border-radius: 99px; }

/* Experience */
.timeline { display: grid; gap: 32px; padding-left: 24px; border-left: 2px solid var(--accent); }
.dates { font-size: 15px; }
.site .job > ul, .site .job > p:not(.muted):not(.dates) { margin-top: 10px; }

footer { margin-top: 72px; border-top: 1px solid var(--border); }
footer .container { padding-top: 24px; padding-bottom: 24px; font-size: 14px; }
`;
};

const THEME_CSS = {
  minimal: '',
  developer: `/* Theme: Developer */
.site {
  --accent-text: color-mix(in srgb, var(--accent) 55%, white);
  --background: #0d1117;
  --card: #161b22;
  --border: #30363d;
  --text: #c9d1d9;
  --heading: #ffffff;
  --muted: #8b949e;
  --radius: 8px;
}
.site h2, .tags li { font-family: ui-monospace, Menlo, Consolas, monospace; }
.site h2::before { content: "// "; color: var(--accent-text); }
.photo, .tags li { border-radius: var(--radius); }
`,
  creative: `/* Theme: Creative */
.site {
  --background: #fff7ed;
  --border: transparent;
  --radius: 24px;
}
header { background: var(--accent); color: var(--on-accent); padding-bottom: 56px; }
.site h1, .headline { color: var(--on-accent); }
.card, .job { box-shadow: 0 1px 3px rgb(0 0 0 / 0.08); }
.timeline { padding-left: 0; border-left: 0; gap: 20px; }
.job { padding: 28px; background: var(--card); border-radius: var(--radius); }
footer { border-top-color: #fed7aa; }
`,
};

export const themeCss = (theme) => THEME_CSS[theme] ?? '';
