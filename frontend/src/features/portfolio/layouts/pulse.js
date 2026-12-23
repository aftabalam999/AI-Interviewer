/** Pulse: giant type that runs with the scroll, on blocks of strong colour. */

import { dateRange, hasText, joinText, splitList } from '../../../utils/resumeText.js';
import { halftone } from '../artwork.js';
import { block, description, el, escape, link, fitName, nameTitle, readingText, reveal, safeUrl, wordWidth } from '../html.js';
import { icon, projectIcon, skillIcon } from '../icons.js';

const banner = (text) => `<div class="banner" data-scroll="read" aria-hidden="true"><div>${`<span>${text}</span>${icon('arrowUpRight')}`.repeat(8)}</div></div>`;

export default {
  fonts: 'Anton&family=Familjen+Grotesk:wght@400;500;600;700',

  body: (c, p) => block(
    el('header',
      el('nav aria-label="Contact"', c.contacts.map((x) => link(x.href, `${x.icon}<span>${x.text}</span>`))),
      nameTitle(c.name),
      el('div class="intro"',
        el('div class="picture" data-tilt', c.photo
          ? `<img src="${c.photo}" alt="" referrerpolicy="no-referrer">`
          : halftone(c.name, p.second)),
        el('div',
          c.headline && `<p class="headline" ${reveal(4)}>${c.headline}</p>`,
          c.location && `<p class="place" ${reveal(5)}>${icon('mapPin')} ${c.location}</p>`,
        ),
        `<span class="spin" aria-hidden="true">${icon('arrowDown')}</span>`,
      ),
    ),
    el('main',
      c.headline && banner(c.headline),
      c.summary && el('section class="about"', readingText(c.summary, 'statement')),

      c.projects.length > 0 && el('section class="projects"',
        `<h2 ${reveal()}>Work</h2>`,
        c.projects.map((x, i) => el(`article ${reveal()}`,
          el('div class="cover" data-tilt', halftone(x.name || x.description, i % 2 ? p.accent : p.onAccent), `<span class="glyph">${projectIcon(x)}</span>`),
          el('div class="text"',
            `<h3>${escape(x.name || 'Project')}</h3>`,
            description(x.description),
            hasText(x.tech) && el('ul class="tags"', splitList(x.tech).map((t) => `<li>${skillIcon(t)} ${escape(t)}</li>`)),
            safeUrl(x.link) && link(safeUrl(x.link), `See it live ${icon('arrowUpRight')}`, 'button'),
          ),
        ))),

      c.experience.length > 0 && el('section class="career"',
        `<h2 ${reveal()}>Experience</h2>`,
        c.experience.map((e) => el(`article ${reveal()}`,
          `<h3>${escape(e.role || e.company)}</h3>`,
          `<p class="where"><strong>${escape(joinText([e.role ? e.company : '', e.location], ', '))}</strong> ${escape(dateRange(e))}</p>`,
          el('div', description(e.description)),
        ))),

      c.skills.length > 0 && el('section class="skills"',
        `<h2 ${reveal()}>Skills</h2>`,
        c.skills.map((g) => block(
          g.category && `<h3 ${reveal()}>${escape(g.category)}</h3>`,
          el('ul', g.items.map((s, i) => `<li ${reveal(Math.min(i, 12))}>${skillIcon(s, g.category)} ${escape(s)}</li>`)),
        ))),

      (c.education.length > 0 || c.sections.length > 0) && el('section class="more"',
        c.education.map((e, i) => el(`div ${reveal(i % 3)}`, icon('graduationCap'),
          `<h3>${escape(e.degree || e.school)}</h3>`,
          `<p>${escape(joinText([e.degree ? e.school : '', e.location, dateRange(e)], ', '))}</p>`,
          description(e.description),
        )),
        c.sections.map((s, i) => el(`div ${reveal((i + 1) % 3)}`, icon('award'), `<h3>${escape(s.title || 'More')}</h3>`, description(s.content))),
      ),
    ),
    c.contacts.length > 0 && el('footer', banner('Get in touch'), el('p class="ways"', c.contacts.map((x, i) => `<span ${reveal(i)}>${link(x.href, `${x.icon} ${x.text}`)}</span>`))),
  ),

  css: (p, c) => `.site {
  --edge: clamp(18px, 3.4vw, 60px);
  --display: "Anton", Impact, sans-serif;
  background: #0d0d0f;
  color: #ffffff;
  font: 400 19px/1.55 "Familjen Grotesk", system-ui, sans-serif;
}
h2 { font: 400 clamp(76px, 17vw, 300px)/0.9 var(--display); letter-spacing: -0.015em; text-transform: uppercase; }
h3 { font: 400 clamp(30px, 3.6vw, 60px)/1.04 var(--display); text-transform: uppercase; }
ul { padding-left: 1.1em; }

/* Opening */
header { position: relative; display: flex; flex-direction: column; justify-content: space-between; gap: 28px; min-height: 100vh; padding: 26px var(--edge) var(--edge); background: ${p.accent}; color: ${p.onAccent}; }
nav { display: flex; flex-wrap: wrap; gap: 8px 26px; font-weight: 600; }
nav a { display: inline-flex; align-items: center; gap: 9px; }
nav a span, .ways a { background: linear-gradient(currentColor, currentColor) 0 100% / 0 2px no-repeat; transition: background-size 0.5s var(--ease); }
nav a:hover span, .ways a:hover { background-size: 100% 2px; }
h1 { font: 400 min(50vh, ${fitName(c.name.toUpperCase(), 208, 17)}vw)/1.04 var(--display); letter-spacing: -0.02em; text-transform: uppercase; }
h1 .close { margin: 0; }
.intro { display: flex; align-items: flex-end; gap: clamp(20px, 3vw, 52px); }
.picture { flex: none; width: clamp(130px, 21vw, 330px); aspect-ratio: 4 / 3; overflow: hidden; background: #0d0d0f; transform: perspective(800px) rotate(-3deg) rotateY(calc(var(--x, 0) * 16deg)) rotateX(calc(var(--y, 0) * -16deg)); transition: transform 0.5s var(--ease); }
.picture > * { display: block; width: 100%; height: 100%; object-fit: cover; }
.headline { max-width: 20em; font-size: clamp(23px, 2.5vw, 42px); font-weight: 600; line-height: 1.12; letter-spacing: -0.03em; }
.place { display: flex; align-items: center; gap: 8px; margin-top: 12px; }
.spin { display: grid; place-items: center; flex: none; width: clamp(72px, 9vw, 138px); aspect-ratio: 1; margin-left: auto; border-radius: 50%; background: #0d0d0f; color: #ffffff; font-size: clamp(28px, 3.4vw, 50px); overflow: hidden; }
.spin .icon { animation: drop 2.2s var(--ease) infinite; }
@keyframes drop { 0% { transform: translateY(-160%); } 45%, 55% { transform: none; } 100% { transform: translateY(160%); } }

/* A line of type that runs with the scroll */
.banner { overflow: clip; padding: 26px 0; background: #ffffff; color: #0d0d0f; }
.banner > div { display: flex; align-items: center; gap: 0.32em; width: max-content; font: 400 clamp(54px, 9vw, 160px)/1.08 var(--display); text-transform: uppercase; white-space: nowrap; transform: translateX(calc(var(--p, 0) * -42%)); }
.banner .icon { flex: none; width: 0.72em; color: ${p.ink}; stroke-width: 2.4; }

main > section { padding: clamp(80px, 13vh, 150px) var(--edge) 0; }
.statement { max-width: 24em; font-size: clamp(29px, 4vw, 66px); font-weight: 600; line-height: 1.12; letter-spacing: -0.035em; }

/* Projects: pictures grow into place */
.projects article { display: grid; grid-template-columns: 1.35fr 1fr; align-items: center; gap: clamp(24px, 4vw, 72px); margin-top: clamp(44px, 9vh, 100px); }
.projects article:nth-of-type(even) .cover { order: 2; }
.cover { position: relative; aspect-ratio: 4 / 3; overflow: hidden; background: ${p.accent}; transform: perspective(1200px) rotateY(calc(var(--x, 0) * 6deg)) rotateX(calc(var(--y, 0) * -6deg)); transition: transform 0.5s var(--ease), clip-path 1.3s var(--ease); }
.projects article:nth-of-type(even) .cover { background: #232327; }
.motion [data-reveal]:not(.in) > .cover { clip-path: inset(22% 24%); }
.art { width: 100%; height: 100%; transition: transform 1.2s var(--ease); }
.cover:hover .art { transform: scale(1.12); }
.glyph { position: absolute; top: 0; left: 0; display: grid; place-items: center; width: clamp(70px, 8vw, 116px); aspect-ratio: 1; background: #0d0d0f; font-size: clamp(30px, 3.6vw, 52px); }
.text > h3 { margin-bottom: 16px; font-size: clamp(42px, 5.4vw, 92px); line-height: 0.98; }
.tags { display: flex; flex-wrap: wrap; gap: 6px 20px; margin-top: 18px; padding: 0; list-style: none; font-weight: 600; }
.tags li, .button { display: inline-flex; align-items: center; gap: 9px; }
.tags .icon { color: ${p.bright}; }
.button { margin-top: 28px; padding: 15px 26px; background: ${p.accent}; color: ${p.onAccent}; font-weight: 700; transition: background 0.3s, color 0.3s; }
.button:hover { background: #ffffff; color: #0d0d0f; }
.button .icon { transition: transform 0.5s var(--ease); }
.button:hover .icon { transform: rotate(45deg); }

/* Career, on paper */
main > .career { margin-top: clamp(80px, 13vh, 150px); padding-bottom: clamp(80px, 13vh, 150px); background: #ffffff; color: #0d0d0f; }
.career article { position: relative; display: grid; grid-template-columns: 1fr 1fr; gap: 6px clamp(24px, 4vw, 72px); padding: 34px 0; border-top: 3px solid #0d0d0f; }
.career h2 + article { margin-top: 40px; }
.career article > div { grid-area: 1 / 2 / span 2; }
.career article::before { content: ""; position: absolute; inset: 0 calc(var(--edge) * -1); background: ${p.accent}; transform: scaleY(0); transform-origin: bottom; transition: transform 0.55s var(--ease); }
.career article > * { position: relative; }
.career article:hover::before { transform: none; }
.career article:hover { color: ${p.onAccent}; }

/* Skills: stickers */
.skills h3 { margin: 40px 0 16px; font-size: clamp(24px, 2vw, 34px); color: ${p.bright}; }
.skills ul { display: flex; flex-wrap: wrap; gap: 12px; padding: 0; list-style: none; }
.skills li { display: inline-flex; align-items: center; gap: 14px; padding: 13px 26px 13px 20px; background: #232327; font-size: clamp(21px, 2.1vw, 33px); font-weight: 600; line-height: 1.2; letter-spacing: -0.02em; }
.skills li:nth-child(3n + 1) { background: ${p.accent}; color: ${p.onAccent}; }
.skills li:nth-child(4n + 3) { background: #ffffff; color: #0d0d0f; }
.skills li:hover { rotate: -4deg; scale: 1.06; }

.more { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 330px), 1fr)); gap: 44px; }
.more > div > .icon { margin-bottom: 14px; color: ${p.bright}; font-size: 46px; }
.more h3 { margin-bottom: 8px; font-size: clamp(27px, 2.4vw, 40px); }

footer { margin-top: clamp(80px, 13vh, 150px); background: ${p.accent}; color: ${p.onAccent}; }
.ways { display: grid; gap: 10px; padding: clamp(50px, 9vh, 100px) var(--edge); font-size: clamp(23px, 3.4vw, 56px); font-weight: 600; line-height: 1.2; letter-spacing: -0.03em; }
.ways a { overflow-wrap: anywhere; }

@media (max-width: 860px) {
  h1 { font-size: min(23vh, ${(176 / wordWidth(c.name.toUpperCase())).toFixed(1)}vw); }
  .intro { flex-wrap: wrap; }
  .spin { display: none; }
  .projects article, .career article { grid-template-columns: minmax(0, 1fr); }
  .projects article:nth-of-type(even) .cover { order: 0; }
  .career article > div { grid-area: auto; margin-top: 10px; }
}
`,
};
