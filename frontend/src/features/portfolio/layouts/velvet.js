/** Velvet: dark cloth in moving light, and a gallery that glides sideways. */

import { dateRange, hasText, joinText } from '../../../utils/resumeText.js';
import { ribbon } from '../artwork.js';
import { block, description, el, escape, link, fitName, fitsScreen, nameTitle, readingText, reveal, safeUrl, wordWidth } from '../html.js';
import { icon, projectIcon, skillIcon } from '../icons.js';

const PIN_FROM = 3; // fewer projects fit on the screen without gliding

export default {
  fonts: 'Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;1,6..96,400&family=Figtree:wght@300;400;500;600',

  body: (c, p) => {
    const glide = c.projects.length >= PIN_FROM && fitsScreen(c.projects);
    return block(
    el('header class="hero" data-scroll="pin"', el('div class="stage"',
      `<canvas class="scene" data-scene="silk" data-colors="${p.night},${p.accent},${p.second}" aria-hidden="true"></canvas>`,
      el('nav aria-label="Contact"', c.contacts.map((x) => link(x.href, `${x.icon}<span>${x.text}</span>`))),
      el('div class="title"',
        c.photo && `<img src="${c.photo}" alt="" referrerpolicy="no-referrer">`,
        nameTitle(c.name),
        el('div class="under"',
          `<p class="headline">${c.headline}</p>`,
          c.location && `<p class="place">${icon('mapPin')} ${c.location}</p>`,
        ),
      ),
      '<span class="cue" aria-hidden="true"></span>',
    )),
    el('main',
      c.summary && el('section class="about"', readingText(c.summary, 'statement')),

      c.projects.length > 0 && el(`section class="gallery${glide ? ' glide' : ''}"${glide ? ' data-scroll="pin"' : ''} style="--n:${c.projects.length}"`,
        el('div class="hold"',
          `<h2 ${reveal()}>Selected work</h2>`,
          el('div class="track"', c.projects.map((x, i) => el(`article class="piece" data-item ${reveal(Math.min(i, 3))}`,
            el('div class="cover" data-tilt', ribbon(x.name || x.description, p.accent, p.second), `<span class="glyph">${projectIcon(x)}</span>`),
            `<h3>${safeUrl(x.link) ? link(safeUrl(x.link), `${escape(x.name || 'Project')} ${icon('arrowUpRight')}`) : escape(x.name)}</h3>`,
            description(x.description),
            hasText(x.tech) && `<p class="tech">${escape(x.tech)}</p>`,
          ))),
        )),

      c.experience.length > 0 && el('section class="career"',
        `<h2 ${reveal()}>Experience</h2>`,
        el('ol data-scroll="read"', c.experience.map((e) => el(`li ${reveal()}`,
          `<p class="when">${escape(dateRange(e))}</p>`,
          el('div',
            `<h3>${escape(e.role || e.company)}</h3>`,
            `<p class="where">${escape(joinText([e.role ? e.company : '', e.location], ', '))}</p>`,
            description(e.description),
          ),
        )))),

      c.skills.length > 0 && el('section class="skills"',
        `<h2 ${reveal()}>Expertise</h2>`,
        el('div class="groups"', c.skills.map((g) => el('div class="group"',
          g.category && `<h3 ${reveal()}>${escape(g.category)}</h3>`,
          el('ul', g.items.map((s, i) => `<li ${reveal(Math.min(i, 10))}>${skillIcon(s, g.category)}<span>${escape(s)}</span></li>`)),
        )))),

      (c.education.length > 0 || c.sections.length > 0) && el('section class="more"',
        c.education.length > 0 && el(`div ${reveal()}`, `<h2>${icon('graduationCap')} Education</h2>`, c.education.map((e) => el('div class="entry"',
          `<h3>${escape(e.degree || e.school)}</h3>`,
          `<p>${escape(joinText([e.degree ? e.school : '', e.location, dateRange(e)], ', '))}</p>`,
          description(e.description),
        ))),
        c.sections.map((s, i) => el(`div ${reveal(i + 1)}`, `<h2>${icon('award')} ${escape(s.title || 'More')}</h2>`, el('div class="entry"', description(s.content)))),
      ),
    ),
    c.contacts.length > 0 && el('footer',
      `<p class="invite" ${reveal()}>Let’s talk</p>`,
      `<p class="reach" ${reveal(1)}>${link(c.contacts[0].href, `${c.contacts[0].icon} ${c.contacts[0].text}`)}</p>`,
    ),
  );
  },

  css: (p, c) => `.site {
  --edge: clamp(22px, 5vw, 96px);
  --serif: "Bodoni Moda", "Didot", Georgia, serif;
  background: ${p.night};
  color: #f3efe9;
  font: 300 18px/1.65 "Figtree", system-ui, sans-serif;
}
h2 { font: 400 clamp(34px, 4.4vw, 68px)/1.05 var(--serif); letter-spacing: -0.02em; }
h3 { font: 500 clamp(23px, 1.9vw, 30px)/1.2 var(--serif); }
main ul { padding-left: 1.1em; list-style: disc; }
main li::marker { color: ${p.accent}; }
a .icon { transition: transform 0.5s var(--ease); }
a:hover .icon { transform: translate(2px, -2px); }

/* Opening: the screen shrinks into a frame while you scroll on */
.hero { height: 150vh; }
.stage { position: sticky; top: 0; display: flex; flex-direction: column; justify-content: space-between; height: 100vh; min-height: 560px; padding: 30px var(--edge) clamp(40px, 7vh, 84px); overflow: clip; clip-path: inset(calc(var(--p, 0) * 5vh) calc(var(--p, 0) * 4vw) round calc(var(--p, 0) * 36px)); }
.scene { position: absolute; inset: 0; width: 100%; height: 100%; background: radial-gradient(circle at 70% 30%, ${p.deep}, ${p.night}); transform: scale(calc(1 + var(--p, 0) * 0.12)); }
.stage::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top, ${p.night}d9, transparent 62%); pointer-events: none; }
.stage > :not(.scene) { position: relative; z-index: 1; }
nav { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px; }
nav a { display: inline-flex; align-items: center; gap: 9px; padding: 9px 17px; border: 1px solid #ffffff2e; border-radius: 99px; background: ${p.night}59; font-size: 15px; font-weight: 400; backdrop-filter: blur(14px); transition: border-color 0.4s, background 0.4s; }
nav a:hover { border-color: ${p.accent}; background: ${p.night}b3; }
.title { transform: translateY(calc(var(--p, 0) * -9vh)); opacity: calc(1 - var(--p, 0) * 0.75); }
.title img { width: clamp(84px, 9vw, 132px); aspect-ratio: 3 / 4; margin-bottom: 24px; border-radius: 99px; object-fit: cover; box-shadow: 0 0 0 1px ${p.accent}, 0 0 0 7px ${p.night}66; }
h1 { font: 400 min(32vh, ${fitName(c.name, 158)}vw)/1 var(--serif); letter-spacing: -0.045em; }
.under { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px 40px; margin-top: 26px; padding-top: 22px; border-top: 1px solid #ffffff38; font-size: clamp(18px, 1.5vw, 23px); }
.headline { max-width: 34em; }
h2, .statement { font-variation-settings: "opsz" 34; }
h3 { font-variation-settings: "opsz" 18; }
.place { display: flex; align-items: center; gap: 9px; }
.under .icon { color: ${p.bright}; }
.cue { position: absolute !important; bottom: 0; left: 50%; width: 1px; height: 44px; background: linear-gradient(${p.bright}, transparent); transform-origin: top; animation: cue 2.6s var(--ease) infinite; }
@keyframes cue { 0% { transform: scaleY(0); } 55%, 100% { transform: scaleY(1); opacity: 0; } }

.about { padding: clamp(90px, 16vh, 190px) var(--edge); }
.statement { max-width: 24em; font: 400 clamp(28px, 3.7vw, 60px)/1.24 var(--serif); letter-spacing: -0.015em; }

/* Gallery */
.gallery { padding: 60px 0; }
.hold > h2 { padding: 0 var(--edge); }
.track { display: flex; gap: clamp(24px, 3.4vw, 60px); padding: 44px var(--edge) 24px; overflow-x: auto; scrollbar-width: none; scroll-snap-type: x proximity; scroll-padding: var(--edge); }
.piece { flex: 0 0 min(600px, 80vw); scroll-snap-align: start; }
.gallery:not(.glide) .piece { flex: 1 1 min(480px, 80vw); }
.cover { position: relative; overflow: hidden; aspect-ratio: 16 / 10; border-radius: 22px; background: linear-gradient(140deg, ${p.deep}, #0b0b0d); box-shadow: inset 0 0 0 1px #ffffff1a; transform: perspective(1100px) rotateY(calc(var(--x, 0) * 7deg)) rotateX(calc(var(--y, 0) * -7deg)); transition: transform 0.6s var(--ease); }
.cover::after { content: ""; position: absolute; inset: 0; background: radial-gradient(circle at calc(50% + var(--x, 0) * 50%) calc(50% + var(--y, 0) * 50%), #ffffff2b, transparent 46%); opacity: 0; transition: opacity 0.5s; }
.cover:hover::after { opacity: 1; }
.art { position: absolute; inset: -6%; width: 112%; height: 112%; transform: translate(calc(var(--x, 0) * -14px), calc(var(--y, 0) * -14px)) scale(1.02); transition: transform 0.8s var(--ease); }
.glyph { position: absolute; left: 22px; bottom: 22px; display: grid; place-items: center; width: 58px; height: 58px; border: 1px solid #ffffff38; border-radius: 50%; background: ${p.night}80; color: ${p.bright}; font-size: 23px; backdrop-filter: blur(10px); }
.piece h3 { margin: 24px 0 8px; font-size: clamp(27px, 2.4vw, 38px); }
.piece h3 a:hover { color: ${p.bright}; }
.piece h3 .icon { width: 0.72em; color: ${p.bright}; }
.piece > p, .piece > ul { max-width: 34em; color: #cfc9c1; }
.tech { margin-top: 8px; color: ${p.bright} !important; font-size: 16px; }
@media (min-width: 861px) and (min-height: 620px) {
  .motion .glide { height: calc(100vh + var(--n) * 46vh); padding: 0; }
  .motion .glide .hold { position: sticky; top: 0; display: flex; flex-direction: column; justify-content: center; height: 100vh; overflow: clip; }
  .motion .glide .track { width: max-content; min-width: 100%; overflow: visible; transform: translateX(calc(var(--p, 0) * (100vw - 100%))); }
  .motion .glide .piece { flex-basis: min(600px, 46vw, 74vh); }
}

/* Career, beside a line that draws itself */
.career, .skills, .more { padding: clamp(80px, 13vh, 150px) var(--edge) 0; }
.career ol { position: relative; margin: 54px 0 0; padding: 0; list-style: none; }
.career ol::before, .career ol::after { content: ""; position: absolute; top: 0; bottom: 0; left: 25%; width: 1px; background: #ffffff24; }
.career ol::after { background: ${p.accent}; transform: scaleY(var(--p, 1)); transform-origin: top; }
.career ol > li { position: relative; display: grid; grid-template-columns: 25% 1fr; padding-bottom: 64px; }
.career ol > li::after { content: ""; position: absolute; z-index: 1; top: 11px; left: calc(25% - 4px); width: 9px; height: 9px; border-radius: 50%; background: ${p.accent}; box-shadow: 0 0 0 6px ${p.night}, 0 0 26px 5px ${p.accent}80; }
.career ol > li > div { max-width: 44em; padding-left: clamp(24px, 4vw, 64px); }
.when { padding-top: 3px; color: ${p.bright}; }
.where { margin: 5px 0 14px; color: #b9b2a9; }
.career ul { color: #d8d2ca; }

/* Skills */
.groups { margin-top: 46px; }
.group { display: grid; grid-template-columns: 25% 1fr; padding: 30px 0; border-top: 1px solid #ffffff24; }
.group ul { display: flex; flex-wrap: wrap; gap: 12px; grid-column: 2; margin: 0; padding: 0; list-style: none; }
.group li { display: inline-flex; align-items: center; gap: 11px; padding: 12px 20px 12px 16px; border-radius: 99px; background: #ffffff0f; box-shadow: inset 0 0 0 1px #ffffff1c; font-weight: 400; }
.group li .icon { color: ${p.bright}; font-size: 21px; transition: transform 0.7s var(--ease); }
.group li:hover { box-shadow: inset 0 0 0 1px ${p.accent}; }
.group li:hover .icon { transform: rotateY(360deg); }

.more { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 330px), 1fr)); gap: 56px clamp(32px, 6vw, 100px); }
.more h2 { display: flex; align-items: center; gap: 14px; margin-bottom: 22px; font-size: clamp(28px, 2.5vw, 38px); }
.more h2 .icon { flex: none; color: ${p.bright}; font-size: 0.8em; }
.entry { padding: 18px 0; border-top: 1px solid #ffffff24; color: #cfc9c1; }
.entry h3 { color: #f3efe9; }

footer { margin-top: 120px; padding: clamp(80px, 15vh, 170px) var(--edge); background: radial-gradient(ellipse at 50% 120%, ${p.accent}73, transparent 66%); text-align: center; }
.invite { font: italic 400 clamp(60px, 11vw, 190px)/1 var(--serif); letter-spacing: -0.04em; }
.reach { margin-top: 38px; font-size: clamp(17px, 1.6vw, 22px); }
.reach a { display: inline-flex; align-items: center; gap: 12px; max-width: 100%; padding: 17px 32px; border-radius: 99px; background: ${p.accent}; color: ${p.onAccent}; font-weight: 500; overflow-wrap: anywhere; transition: transform 0.6s var(--ease), box-shadow 0.6s; }
.reach a:hover { transform: translateY(-4px); box-shadow: 0 18px 50px ${p.accent}66; }

@media (max-width: 860px) {
  h1 { font-size: min(21vw, ${(138 / wordWidth(c.name)).toFixed(1)}vw); }
  nav { justify-content: flex-start; }
  nav a[href^="http"] { padding: 10px; }
  nav a[href^="http"] span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .career ol::before, .career ol::after { left: 4px; }
  .career ol > li { display: block; padding: 0 0 48px 34px; }
  .career ol > li::after { left: 0; }
  .career ol > li > div { padding: 0; }
  .group { display: block; }
  .group h3 { margin-bottom: 18px; }
}
`,
};
