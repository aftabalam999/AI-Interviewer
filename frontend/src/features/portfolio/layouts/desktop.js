/** Desktop: the screen of a computer, where everything opens in a window. */

import { block, description, el, escape, fitName, nameTitle, reveal, wordWidth } from '../html.js';
import { icon, projectIcon, skillIcon } from '../icons.js';
import { contactLinks, extras, job, projectTitle, techList } from '../parts.js';

const win = (title, className, i, ...content) => el(`section class="window ${className}" ${reveal(i)}`,
  `<h2 class="bar"><b aria-hidden="true"></b><b aria-hidden="true"></b><b aria-hidden="true"></b><span>${title}</span></h2>`,
  el('div class="pane"', content));

export default {
  fonts: 'Geist:wght@400;500;600;700',

  body: (c, p) => block(
    `<div class="wall" aria-hidden="true"><canvas class="scene" data-scene="liquid" data-colors="${p.deep},${p.accent},${p.second}"></canvas></div>`,
    el('header',
      el('p class="menu"', `<strong>${escape(c.name)}</strong>`, c.headline && `<span>${c.headline}</span>`, c.location && `<span class="right">${icon('mapPin')} ${c.location}</span>`),
      el('div class="hello"', c.photo && `<img src="${c.photo}" alt="" referrerpolicy="no-referrer">`, nameTitle(c.name), c.headline && `<p>${c.headline}</p>`),
    ),
    el('main',
      c.summary && win('About me', 'note', 0, `<p>${c.summary}</p>`),
      c.skills.length > 0 && win('Skills', 'apps', 1, c.skills.map((g) => block(
        g.category && `<h3>${escape(g.category)}</h3>`,
        el('ul', g.items.map((s) => `<li><b>${skillIcon(s, g.category)}</b><span>${escape(s)}</span></li>`)),
      ))),
      c.projects.length > 0 && win('Projects', 'finder', 0,
        el('div class="files"', c.projects.map((x) => el('article data-tilt',
          `<div class="folder">${projectIcon(x)}</div>`,
          projectTitle(x), description(x.description), techList(x),
        )))),
      c.experience.length > 0 && win('Experience', 'calendar', 0, c.experience.map(job).map((e) => el('article',
        `<p class="when">${e.when}</p>`, el('div', `<h3>${e.title}</h3>`, `<p class="where">${e.place}</p>`, e.text)))),
      extras(c, 'widget'),
    ),
    c.contacts.length > 0 && el('nav class="dock" aria-label="Contact"', contactLinks(c)),
  ),

  css: (p, c) => `.site {
  background: ${p.deep};
  color: #1b1b20;
  font: 400 17px/1.6 "Geist", system-ui, sans-serif;
}
ul { padding-left: 1.1em; list-style: disc; }
h3 { font-size: 19px; font-weight: 600; line-height: 1.3; letter-spacing: -0.02em; }

/* The wallpaper stays while the windows scroll over it */
.wall { position: sticky; top: 0; height: 100vh; margin-bottom: -100vh; overflow: hidden; background: linear-gradient(140deg, ${p.deep}, ${p.accent} 55%, ${p.second}); }
.scene { display: block; width: 100%; height: 100%; }
header, main { position: relative; }
.menu { display: flex; gap: 24px; padding: 9px 22px; background: ${p.night}80; color: #ffffff; font-size: 15px; backdrop-filter: blur(24px); }
.menu span { opacity: 0.88; }
.menu .right { display: inline-flex; align-items: center; gap: 7px; margin-left: auto; }
.hello { display: flex; flex-direction: column; justify-content: center; min-height: 74vh; padding: 40px 24px; color: #ffffff; text-align: center; }
.hello img { width: 116px; height: 116px; margin: 0 auto 24px; border-radius: 50%; object-fit: cover; box-shadow: 0 0 0 4px #ffffff59, 0 24px 60px ${p.night}80; }
h1 { font-size: min(26vh, ${fitName(c.name, 148)}vw); font-weight: 700; line-height: 1; letter-spacing: -0.065em; }
.hello p { margin-top: 14px; font-size: clamp(19px, 1.9vw, 30px); font-weight: 500; letter-spacing: -0.02em; }

main { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 26px; max-width: 1320px; margin: 0 auto; padding: 0 24px 150px; }
.window { grid-column: 1 / -1; overflow: hidden; border-radius: 16px; background: #fbfbfde6; box-shadow: 0 0 0 1px ${p.night}40, 0 40px 90px ${p.night}8c; backdrop-filter: blur(40px) saturate(1.6); }
.motion .window[data-reveal] { scale: 0.86; transform-origin: 50% 100%; transition: opacity 0.7s, translate 0.9s var(--ease), scale 0.9s var(--ease); transition-delay: calc(var(--i) * 90ms); }
.motion .window[data-reveal].in { scale: 1; }
.bar { display: flex; align-items: center; gap: 8px; padding: 14px 18px; border-bottom: 1px solid #0000001a; font-size: 15px; font-weight: 600; line-height: 1; }
.bar b { width: 13px; height: 13px; border-radius: 50%; background: #ff5f57; }
.bar b:nth-child(2) { background: #febc2e; }
.bar b:nth-child(3) { background: #28c840; }
.bar span { flex: 1; margin-right: 63px; text-align: center; }
.pane { padding: clamp(20px, 2.4vw, 36px); }

.note { grid-column: 1 / span 5; align-self: start; background: #fff6cf; }
.note .pane { font-size: clamp(20px, 1.7vw, 25px); line-height: 1.5; letter-spacing: -0.015em; }
.apps { grid-column: 6 / -1; margin-top: 60px; }
main > .apps:first-child, main > .note:has(+ :not(.apps)) { grid-column: 1 / -1; margin-top: 0; }
.apps h3 { color: #5b5b66; font-size: 15px; }
.apps ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 20px 10px; margin: 14px 0 26px; padding: 0; list-style: none; text-align: center; }
.apps ul:last-child { margin-bottom: 0; }
.apps li b { display: grid; place-items: center; width: 66px; height: 66px; margin: 0 auto 9px; border-radius: 17px; background: linear-gradient(160deg, ${p.accent}, ${p.second}); box-shadow: inset 0 1px 0 #ffffff80, 0 8px 18px ${p.night}40; color: #ffffff; font-size: 29px; transition: transform 0.5s var(--ease); }
.apps li:nth-child(3n + 2) b { background: linear-gradient(160deg, #3b3b45, #121216); }
.apps li:nth-child(3n) b { background: linear-gradient(160deg, #ffffff, #dcdce4); color: ${p.ink}; }
.apps li:hover b { transform: translateY(-8px) scale(1.08); }
.apps li span { display: block; font-size: 15px; font-weight: 500; line-height: 1.25; }

.files { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); gap: 16px; }
.files article { padding: 24px; border-radius: 14px; background: #ffffff; box-shadow: 0 0 0 1px #00000014; transform: perspective(900px) rotateY(calc(var(--x, 0) * 7deg)) rotateX(calc(var(--y, 0) * -7deg)); transition: transform 0.5s var(--ease), box-shadow 0.5s; }
.files article:hover { box-shadow: 0 0 0 1px ${p.accent}, 0 26px 50px ${p.deep}40; }
.folder { position: relative; display: grid; place-items: center; width: 132px; height: 96px; margin: 14px 0 24px; border-radius: 6px 14px 14px 14px; background: linear-gradient(170deg, ${p.light}, ${p.accent}); box-shadow: 0 14px 28px ${p.accent}59; color: ${p.onAccent}; font-size: 36px; }
.folder::before { content: ""; position: absolute; top: -13px; left: 0; width: 58px; height: 26px; border-radius: 10px 10px 0 0; background: ${p.light}; z-index: -1; }
.files h3 { margin-bottom: 6px; font-size: 23px; }
.files h3 .icon { width: 0.8em; color: ${p.ink}; }
.chips { display: flex; flex-wrap: wrap; gap: 6px 16px; margin-top: 14px; padding: 0; list-style: none; font-size: 16px; font-weight: 500; }
.chips li { display: inline-flex; align-items: center; gap: 7px; }
.chips .icon { color: ${p.ink}; }

.calendar article { display: grid; grid-template-columns: 210px 1fr; gap: 6px 26px; padding: 20px 0; border-top: 1px solid #0000001a; }
.calendar article:first-child { padding-top: 0; border: 0; }
.calendar article:last-child { padding-bottom: 0; }
.when { align-self: start; padding: 7px 14px; border-left: 4px solid ${p.accent}; border-radius: 4px 9px 9px 4px; background: ${p.pale}; color: ${p.ink}; font-size: 16px; font-weight: 600; }
.where { margin-bottom: 9px; color: #5b5b66; }

.widget { grid-column: span 4; padding: 26px; border-radius: 26px; background: ${p.night}80; color: #ffffff; box-shadow: inset 0 0 0 1px #ffffff2e; backdrop-filter: blur(34px) saturate(1.6); }
.widget > .icon { margin-bottom: 14px; font-size: 34px; }

.dock { position: sticky; z-index: 2; bottom: 16px; display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; width: fit-content; max-width: calc(100% - 24px); margin: -92px auto 16px; padding: 10px; border-radius: 24px; background: #ffffff59; box-shadow: inset 0 0 0 1px #ffffff80, 0 20px 50px ${p.night}80; backdrop-filter: blur(30px); }
.dock a { position: relative; display: grid; place-items: center; width: 56px; height: 56px; border-radius: 15px; background: linear-gradient(160deg, #ffffff, #e2e2ea); color: ${p.ink}; font-size: 24px; transition: transform 0.45s var(--ease), margin 0.45s var(--ease); }
.dock a:hover, .dock a:focus-visible { margin: 0 9px; transform: translateY(-13px) scale(1.24); }
.dock span { position: absolute; bottom: calc(100% + 9px); padding: 5px 11px; border-radius: 8px; background: ${p.night}; color: #ffffff; font-size: 13px; line-height: 1.4; white-space: nowrap; opacity: 0; pointer-events: none; transition: opacity 0.3s; }
.dock a:hover span, .dock a:focus-visible span { opacity: 1; }

@media (max-width: 860px) {
  h1 { font-size: min(21vw, ${(134 / wordWidth(c.name)).toFixed(1)}vw); }
  .menu span:not(.right) { display: none; }
  .hello { min-height: 62vh; }
  main { gap: 16px; padding: 0 12px 130px; }
  .note, .apps, .widget { grid-column: 1 / -1; margin-top: 0; }
  .calendar article { grid-template-columns: minmax(0, 1fr); }
  .when { justify-self: start; }
  .dock a { width: 50px; height: 50px; }
}
`,
};
