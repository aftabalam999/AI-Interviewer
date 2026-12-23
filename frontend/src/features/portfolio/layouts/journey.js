/** Journey: your career as a road across a map, drawn while you travel it. */

import { contours } from '../artwork.js';
import { block, description, el, escape, fitName, nameTitle, readingText, reveal, wordWidth } from '../html.js';
import { icon, projectIcon } from '../icons.js';
import { contactLinks, headlineAndPlace, job, projectTitle, school, skillList, techList } from '../parts.js';

// Each stop has its own piece of road; the pieces join in the middle
const ROADS = ['M50 0C50 30 78 24 78 50S50 70 50 100', 'M50 0C50 30 22 24 22 50S50 70 50 100'];
const road = (i) => `<svg class="road" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true"><path d="${ROADS[i % 2]}"/><path class="done" pathLength="1" d="${ROADS[i % 2]}"/></svg>`;

const stop = (i, symbol, ...content) => el('li data-scroll="read"', road(i), `<span class="pin" aria-hidden="true">${symbol}</span>`, el(`div class="sign" ${reveal()}`, content));

export default {
  fonts: 'Gabarito:wght@400;500;600;700;800',

  body: (c, p) => {
    const jobs = c.experience.map(job).map((e) => [icon('briefcase'), e.when && `<p class="when">${e.when}</p>`, `<h3>${e.title}</h3>`, `<p class="where">${e.place}</p>`, e.text]);
    const stops = [...jobs, ...c.education.map((e) => [icon('graduationCap'), school(e)])];
    return block(
      el('header',
        contours(c.name, p.accent, p.light),
        el('div class="title"',
          c.photo ? `<img src="${c.photo}" alt="" referrerpolicy="no-referrer">` : `<span class="marker" aria-hidden="true">${icon('mapPin')}</span>`,
          nameTitle(c.name),
          `<p class="headline">${headlineAndPlace(c)}</p>`,
          el('nav aria-label="Contact"', contactLinks(c)),
        ),
      ),
      el('main',
        c.summary && el('section class="about"', readingText(c.summary, 'statement')),
        stops.length > 0 && el('section class="route"', `<h2 ${reveal()}>The road so far</h2>`, el('ol', stops.map((s, i) => stop(i, ...s)))),
        c.projects.length > 0 && el('section', `<h2 ${reveal()}>Postcards from my projects</h2>`,
          el('div class="cards"', c.projects.map((x, i) => el(`article data-tilt ${reveal(i % 3)}`,
            el('div class="cover"', contours(x.name || x.description, '#ffffff', p.light), `<span class="glyph">${projectIcon(x)}</span>`),
            projectTitle(x), description(x.description), techList(x),
          )))),
        c.skills.length > 0 && el('section', `<h2 ${reveal()}>In my backpack</h2>`,
          el('div class="bags"', c.skills.map((g, i) => el(`div ${reveal(i % 3)}`, g.category && `<h3>${escape(g.category)}</h3>`, skillList(g.items, g.category))))),
        c.sections.length > 0 && el('section class="bags"', c.sections.map((s, i) => el(`div ${reveal(i % 3)}`, `<h3>${icon('award')} ${escape(s.title || 'More')}</h3>`, description(s.content)))),
      ),
      c.contacts.length > 0 && el('footer', contours(`${c.name} footer`, p.accent, p.light), el('div class="end"', `<p class="invite" ${reveal()}>Where to next?</p>`, el(`p class="ways" ${reveal(1)}`, contactLinks(c)))),
    );
  },

  css: (p, c) => `.site {
  --edge: clamp(20px, 5vw, 90px);
  --land: color-mix(in srgb, ${p.pale} 62%, #eef3ec);
  background: var(--land);
  color: #1d2521;
  font: 400 19px/1.55 "Gabarito", system-ui, sans-serif;
}
h2 { font-size: clamp(40px, 6vw, 92px); font-weight: 700; line-height: 1; letter-spacing: -0.045em; }
h3 { font-size: clamp(24px, 2vw, 30px); font-weight: 700; line-height: 1.15; letter-spacing: -0.02em; }
ul { padding-left: 1.1em; list-style: disc; }

header, footer { position: relative; display: grid; place-items: center; overflow: clip; }
header { min-height: 100vh; padding: 40px var(--edge); }
header > .art, footer > .art { position: absolute; inset: -12%; width: 124%; height: 124%; stroke-width: 2; animation: sway 26s ease-in-out infinite alternate; }
@keyframes sway { to { transform: scale(1.18) rotate(7deg); } }
.title { position: relative; display: flex; flex-direction: column; align-items: center; text-align: center; }
.title::before { content: ""; position: absolute; inset: -12% -16%; background: radial-gradient(closest-side, var(--land) 46%, transparent); }
.title > * { position: relative; }
.marker { display: grid; place-items: center; width: 104px; height: 104px; margin-bottom: 26px; border-radius: 50% 50% 50% 6px; background: ${p.accent}; box-shadow: 0 24px 46px ${p.deep}4d; color: ${p.onAccent}; font-size: 40px; rotate: -45deg; animation: land 1.3s var(--ease) both; }
.marker .icon { rotate: 45deg; }
@keyframes land { from { translate: 0 -60vh; } }
.title img { width: 136px; height: 136px; margin-bottom: 22px; border: 7px solid #ffffff; border-radius: 50%; object-fit: cover; box-shadow: 0 20px 44px ${p.deep}4d; }
h1 { font-size: min(27vh, ${fitName(c.name, 154)}vw); font-weight: 800; line-height: 0.95; letter-spacing: -0.06em; }
.headline { margin-top: 18px; font-size: clamp(21px, 2vw, 31px); font-weight: 500; line-height: 1.25; }
nav, .ways { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 28px; }
nav a, .ways a { display: inline-flex; align-items: center; gap: 9px; max-width: 100%; padding: 12px 20px; border-radius: 14px; background: #1d2521; color: #ffffff; font-weight: 500; overflow-wrap: anywhere; transition: background 0.4s, color 0.4s, transform 0.5s var(--ease); }
nav a:hover, .ways a:hover { background: ${p.accent}; color: ${p.onAccent}; transform: translateY(-4px) rotate(-2deg); }

main > section { padding: clamp(84px, 14vh, 160px) var(--edge) 0; }
.statement { max-width: 22em; margin: 0 auto; font-size: clamp(29px, 3.7vw, 60px); font-weight: 600; line-height: 1.18; letter-spacing: -0.035em; text-align: center; }

/* The road */
.route h2 { text-align: center; }
.route ol { max-width: 1240px; margin: 30px auto 0; padding: 0; list-style: none; }
.route ol > li { position: relative; display: flex; align-items: center; min-height: 460px; }
.route ol > li:nth-child(even) { justify-content: flex-end; }
.road { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.road path { stroke: #ffffff; stroke-width: 30; vector-effect: non-scaling-stroke; }
.road .done { stroke: ${p.accent}; stroke-width: 10; stroke-dasharray: 1; stroke-dashoffset: calc(1 - clamp(0, var(--p, 1) * 1.25, 1)); vector-effect: none; stroke-width: 0.9; }
.pin { position: absolute; z-index: 1; top: calc(50% - 38px); left: calc(78% - 38px); display: grid; place-items: center; width: 76px; height: 76px; border: 6px solid #ffffff; border-radius: 50%; background: ${p.accent}; box-shadow: 0 14px 30px ${p.deep}4d; color: ${p.onAccent}; font-size: 25px; transform: scale(calc(0.6 + min(var(--p, 1), 0.5) * 0.8)); }
.route li:nth-child(even) .pin { left: calc(22% - 38px); }
.sign { position: relative; width: min(56%, 600px); padding: clamp(24px, 2.7vw, 40px); border-radius: 26px; background: #ffffff; box-shadow: 0 22px 54px ${p.deep}24; }
.when { color: ${p.ink}; font-weight: 600; }
.where { margin-bottom: 10px; color: #55615a; font-weight: 500; }

/* Postcards */
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); gap: 32px; margin-top: 50px; }
.cards article { padding: 16px 16px 28px; border-radius: 8px; background: #ffffff; box-shadow: 0 20px 50px ${p.deep}2e; transform: perspective(1000px) rotate(-1.6deg) rotateY(calc(var(--x, 0) * 9deg)) rotateX(calc(var(--y, 0) * -9deg)); }
.motion .cards article { transition: transform 0.6s var(--ease), opacity 1s, translate 1.1s var(--ease); }
.cards article:nth-child(even) { transform: perspective(1000px) rotate(1.8deg) rotateY(calc(var(--x, 0) * 9deg)) rotateX(calc(var(--y, 0) * -9deg)); }
.cards article > :not(.cover) { margin-right: 10px; margin-left: 10px; }
.cover { position: relative; aspect-ratio: 4 / 3; margin-bottom: 22px; overflow: hidden; border-radius: 4px; background: linear-gradient(150deg, ${p.accent}, ${p.second}); }
.cover .art { width: 100%; height: 100%; opacity: 0.75; }
.glyph { position: absolute; inset: 0; margin: auto; display: grid; place-items: center; width: 96px; height: 96px; border-radius: 50%; background: #ffffff; color: ${p.ink}; font-size: 40px; }
.cards h3 { margin-bottom: 6px; font-size: 32px; }
.cards h3 .icon { width: 0.7em; color: ${p.ink}; }
.chips { display: flex; flex-wrap: wrap; gap: 9px; margin-top: 16px; padding: 0; list-style: none; }
.chips li { display: inline-flex; align-items: center; gap: 8px; padding: 7px 14px; border-radius: 11px; background: var(--land); font-size: 17px; font-weight: 500; }
.chips .icon { color: ${p.ink}; }

.bags { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); gap: 20px; }
h2 + .bags { margin-top: 46px; }
.bags > div { padding: 34px; border-radius: 26px; background: #ffffff; }
.bags h3 .icon { color: ${p.ink}; }

footer { min-height: 84vh; margin-top: 110px; padding: 80px var(--edge); background: ${p.deep}; color: #ffffff; }
.end { position: relative; text-align: center; }
.invite { font-size: clamp(54px, 11vw, 200px); font-weight: 800; line-height: 0.92; letter-spacing: -0.065em; }
.ways a { background: #ffffff; color: #1d2521; }

@media (max-width: 860px) {
  h1 { font-size: min(23vw, ${(146 / wordWidth(c.name)).toFixed(1)}vw); }
  .route ol > li, .route ol > li:nth-child(even) { min-height: 0; padding: 26px 0 26px 72px; }
  .road { left: -36vw; width: 84vw; }
  .route li .pin, .route li:nth-child(even) .pin { top: 34px; left: -4px; width: 60px; height: 60px; font-size: 19px; }
  .road { display: none; }
  .route ol::before { content: ""; position: absolute; top: 0; bottom: 0; left: 23px; width: 8px; border-radius: 8px; background: #ffffff; }
  .route ol { position: relative; }
  .sign { width: 100%; }
}
`,
};
