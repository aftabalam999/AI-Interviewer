/** Prism: liquid colour behind glass, tiles that tilt, projects that stack. */

import { dateRange, hasText, joinText, splitList } from '../../../utils/resumeText.js';
import { spheres } from '../artwork.js';
import { block, description, el, escape, link, fitName, fitsScreen, nameTitle, readingText, reveal, safeUrl, wordWidth } from '../html.js';
import { icon, projectIcon, skillIcon } from '../icons.js';

const initials = (name) => name.split(/\s+/).slice(0, 2).map((w) => [...w][0]).join('');

export default {
  fonts: 'Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600&family=Instrument+Sans:wght@400;500;600',

  body: (c, p) => {
    const now = c.experience[0];
    return block(
      el('header',
        el('div class="hero"',
          `<canvas class="scene" data-scene="liquid" data-colors="${p.pale},${p.accent},${p.second}" aria-hidden="true"></canvas>`,
          el('div class="badge" data-tilt aria-hidden="true"', c.photo
            ? `<img src="${c.photo}" alt="" referrerpolicy="no-referrer">`
            : `<span>${escape(initials(c.name))}</span>`),
          el('div class="glass" data-reveal', nameTitle(c.name), c.headline && `<p class="headline">${c.headline}</p>`),
        ),
        el('div class="facts"',
          now && el(`div class="tile" ${reveal(1)}`, icon('briefcase'), `<p><small>${escape(now.role ? now.company : dateRange(now)) || 'Experience'}</small>${escape(now.role || now.company)}</p>`),
          c.location && el(`div class="tile" ${reveal(2)}`, icon('mapPin'), `<p><small>Based in</small>${c.location}</p>`),
          el(`nav class="tile" aria-label="Contact" ${reveal(3)}`, c.contacts.map((x) => link(x.href, `${x.icon}<span>${x.text}</span>`))),
        ),
      ),
      el('main',
        c.summary && el('section class="about"', readingText(c.summary, 'statement')),

        c.projects.length > 0 && el('section class="projects"',
          `<h2 ${reveal()}>Projects</h2>`,
          el(`div class="stack${fitsScreen(c.projects) ? ' cards' : ''}"`, c.projects.map((x, i) => el(`article class="card" style="--i:${i}"`,
            el('div class="cover" data-tilt', spheres(x.name || x.description, i % 2 ? [p.second, p.accent] : [p.accent, p.second]), `<span class="glyph">${projectIcon(x)}</span>`),
            el('div class="text"',
              `<h3>${escape(x.name || 'Project')}</h3>`,
              description(x.description),
              hasText(x.tech) && el('ul class="chips"', splitList(x.tech).map((t) => `<li>${skillIcon(t)} ${escape(t)}</li>`)),
              safeUrl(x.link) && link(safeUrl(x.link), `Open project ${icon('arrowUpRight')}`, 'button'),
            ),
          )))),

        c.experience.length > 0 && el('section class="career"',
          `<h2 ${reveal()}>Experience</h2>`,
          el('ol data-scroll="read"', c.experience.map((e) => el(`li ${reveal()}`,
            `<span class="dot">${icon('briefcase')}</span>`,
            el('div class="panel"',
              `<p class="when">${escape(dateRange(e))}</p>`,
              `<h3>${escape(e.role || e.company)}</h3>`,
              `<p class="where">${escape(joinText([e.role ? e.company : '', e.location], ', '))}</p>`,
              description(e.description),
            ),
          )))),

        c.skills.length > 0 && el('section class="skills"',
          `<h2 ${reveal()}>Skills</h2>`,
          el('div class="bento"', c.skills.map((g, i) => el(`div class="group" ${reveal(i % 3)}`,
            `<h3>${escape(g.category || 'Toolkit')}</h3>`,
            el('ul', g.items.map((s) => `<li>${skillIcon(s, g.category)}<span>${escape(s)}</span></li>`)),
          )))),

        (c.education.length > 0 || c.sections.length > 0) && el('section class="bento more"',
          c.education.map((e, i) => el(`div class="group" ${reveal(i % 3)}`, icon('graduationCap'),
            `<h3>${escape(e.degree || e.school)}</h3>`,
            `<p>${escape(joinText([e.degree ? e.school : '', e.location, dateRange(e)], ', '))}</p>`,
            description(e.description),
          )),
          c.sections.map((s, i) => el(`div class="group" ${reveal((i + 1) % 3)}`, icon('award'), `<h3>${escape(s.title || 'More')}</h3>`, description(s.content))),
        ),
      ),
      c.contacts.length > 0 && el('footer', el(`div class="bye" ${reveal()}`,
        '<p class="invite">Say hello</p>',
        el('p class="ways"', c.contacts.map((x) => link(x.href, `${x.icon} ${x.text}`))),
      )),
    );
  },

  css: (p, c) => `.site {
  --edge: clamp(14px, 2vw, 32px);
  --display: "Bricolage Grotesque", system-ui, sans-serif;
  background: color-mix(in srgb, ${p.pale} 55%, #f6f6f8);
  color: #131318;
  font: 400 18px/1.6 "Instrument Sans", system-ui, sans-serif;
}
h2 { font: 500 clamp(38px, 5.4vw, 84px)/1 var(--display); letter-spacing: -0.045em; }
h3 { font: 600 24px/1.2 var(--display); letter-spacing: -0.02em; }
ul { padding-left: 1.1em; list-style: disc; }
main > section { padding: clamp(80px, 12vh, 140px) clamp(20px, 5vw, 84px) 0; }

header { display: flex; flex-direction: column; gap: 14px; min-height: 100vh; padding: var(--edge); }
.hero { position: relative; flex: 1; display: flex; align-items: flex-end; min-height: 440px; padding: clamp(14px, 1.6vw, 26px); border-radius: 34px; overflow: hidden; background: linear-gradient(130deg, ${p.accent}, ${p.second}); }
.scene { position: absolute; inset: 0; width: 100%; height: 100%; }
.glass { position: relative; width: 100%; padding: clamp(22px, 2.6vw, 42px); border-radius: 24px; background: #ffffffa8; box-shadow: inset 0 0 0 1px #ffffff8c, 0 30px 80px ${p.deep}40; backdrop-filter: blur(26px) saturate(1.5); }
h1 { font: 600 min(30vh, ${fitName(c.name, 158)}vw)/0.95 var(--display); letter-spacing: -0.06em; }
.headline { margin-top: 16px; font-size: clamp(19px, 1.7vw, 27px); line-height: 1.35; }
.badge { position: absolute; z-index: 1; top: clamp(20px, 6vh, 64px); right: clamp(20px, 5vw, 80px); display: grid; place-items: center; width: clamp(110px, 15vw, 226px); aspect-ratio: 1; border-radius: 30%; background: linear-gradient(145deg, #ffffffd9, #ffffff4d); box-shadow: inset 0 0 0 1px #ffffff, 0 34px 70px ${p.deep}66; color: ${p.ink}; font: 600 clamp(44px, 6vw, 92px)/1 var(--display); letter-spacing: -0.06em; backdrop-filter: blur(16px); animation: float 7s ease-in-out infinite; transform: perspective(700px) rotateY(calc(var(--x, 0) * 22deg)) rotateX(calc(var(--y, 0) * -22deg)); transition: transform 0.5s var(--ease); }
.badge img { width: 100%; height: 100%; padding: 9px; border-radius: inherit; object-fit: cover; }
@keyframes float { 50% { translate: 0 -16px; rotate: 3deg; } }

.facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr)); gap: 14px; }
.tile { display: flex; align-items: center; gap: 16px; min-width: 0; padding: 20px 24px; border-radius: 24px; background: #ffffff; font-weight: 600; line-height: 1.35; }
.tile > .icon { flex: none; width: 48px; height: 48px; padding: 12px; border-radius: 15px; background: ${p.pale}; color: ${p.ink}; }
.tile small { display: block; color: #62626c; font-size: 15px; font-weight: 400; }
nav.tile { flex-wrap: wrap; gap: 9px; }
nav a { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 15px; background: #131318; color: #ffffff; font-size: 20px; transition: background 0.4s, border-radius 0.5s var(--ease), color 0.4s; }
nav a:hover { border-radius: 50%; background: ${p.accent}; color: ${p.onAccent}; }
nav a span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

.statement { max-width: 25em; font: 500 clamp(27px, 3.4vw, 54px)/1.22 var(--display); letter-spacing: -0.035em; }

/* Projects: each card slides over the one before it */
.stack { margin-top: 44px; }
.card { display: grid; grid-template-columns: 1.15fr 1fr; min-height: min(560px, 74vh); margin-bottom: 7vh; padding: 14px; border-radius: 34px; background: #ffffff; box-shadow: 0 -14px 50px ${p.deep}24; }
.cover { position: relative; min-height: 270px; overflow: hidden; border-radius: 24px; background: linear-gradient(150deg, ${p.pale}, ${p.light}); }
.art { position: absolute; inset: 0; transform: translate(calc(var(--x, 0) * -18px), calc(var(--y, 0) * -18px)); transition: transform 0.8s var(--ease); }
.art i { position: absolute; aspect-ratio: 1; margin: -9%; border-radius: 50%; box-shadow: 0 26px 50px ${p.deep}59; }
.glyph { position: absolute; inset: 0; margin: auto; display: grid; place-items: center; width: 132px; height: 132px; border-radius: 38px; background: #ffffffc4; box-shadow: inset 0 0 0 1px #ffffff, 0 30px 60px ${p.deep}66; color: ${p.ink}; font-size: 58px; backdrop-filter: blur(16px); transform: perspective(700px) rotateY(calc(var(--x, 0) * 26deg)) rotateX(calc(var(--y, 0) * -26deg)); transition: transform 0.5s var(--ease); }
.text { display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 18px; min-width: 0; padding: clamp(20px, 3.6vw, 60px); }
.text h3 { font-size: clamp(32px, 3.6vw, 56px); line-height: 1.02; letter-spacing: -0.045em; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none; }
.chips li { display: inline-flex; align-items: center; gap: 8px; padding: 7px 14px; border-radius: 12px; background: ${p.pale}; font-size: 16px; font-weight: 500; }
.chips .icon { color: ${p.ink}; }
.button, .ways a { display: inline-flex; align-items: center; gap: 10px; max-width: 100%; padding: 14px 24px; border-radius: 16px; background: #131318; color: #ffffff; font-weight: 600; overflow-wrap: anywhere; transition: background 0.4s, color 0.4s, transform 0.5s var(--ease); }
.button:hover, .ways a:hover { background: ${p.accent}; color: ${p.onAccent}; transform: translateY(-3px); }

@media (min-width: 861px) and (min-height: 640px) { .cards .card { position: sticky; top: calc(5vh + var(--i) * 16px); } }

/* Career */
.career ol { position: relative; margin: 48px 0 0; padding: 0; list-style: none; }
.career ol::before, .career ol::after { content: ""; position: absolute; top: 0; bottom: 60px; left: 27px; width: 4px; border-radius: 4px; background: #ffffff; }
.career ol::after { background: linear-gradient(${p.accent}, ${p.second}); transform: scaleY(var(--p, 1)); transform-origin: top; }
.career ol > li { position: relative; padding: 0 0 20px 92px; }
.dot { position: absolute; z-index: 1; top: 26px; left: 0; display: grid; place-items: center; width: 58px; height: 58px; border-radius: 19px; background: ${p.accent}; color: ${p.onAccent}; font-size: 23px; box-shadow: 0 12px 30px ${p.accent}66; }
.panel { padding: clamp(22px, 2.6vw, 38px); border-radius: 28px; background: #ffffff; }
.panel h3 { font-size: clamp(24px, 2.2vw, 33px); }
.when { color: ${p.ink}; font-weight: 600; }
.where { margin-bottom: 14px; color: #62626c; }

/* Skills */
.bento { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 44px; }
.more { margin-top: 0; padding-top: 14px !important; }
.group { flex: 1 1 340px; min-width: 0; padding: 30px; border-radius: 28px; background: #ffffff; }
.group > .icon { width: 52px; height: 52px; margin-bottom: 20px; padding: 13px; border-radius: 17px; background: ${p.pale}; color: ${p.ink}; }
.skills .group ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(112px, 1fr)); gap: 10px; margin-top: 20px; padding: 0; list-style: none; }
.skills .group li { display: flex; flex-direction: column; justify-content: space-between; gap: 22px; padding: 16px; border-radius: 18px; background: color-mix(in srgb, ${p.pale} 60%, #f6f6f8); font-size: 16px; font-weight: 500; line-height: 1.25; overflow-wrap: anywhere; transition: background 0.4s, color 0.4s, transform 0.5s var(--ease); }
.skills .group li .icon { color: ${p.ink}; font-size: 28px; transition: color 0.4s; }
.skills .group li:hover { background: ${p.accent}; color: ${p.onAccent}; transform: translateY(-5px); }
.skills .group li:hover .icon { color: inherit; }

footer { padding: clamp(80px, 12vh, 140px) var(--edge) var(--edge); }
.bye { padding: clamp(48px, 9vw, 130px) clamp(20px, 5vw, 84px); border-radius: 34px; background: linear-gradient(120deg, ${p.accent}, ${p.second}); color: ${p.onAccent}; }
.invite { font: 600 clamp(58px, 12vw, 210px)/0.9 var(--display); letter-spacing: -0.065em; }
.ways { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 40px; }
.ways a:hover { background: #ffffff; color: #131318; }

@media (max-width: 860px) {
  h1 { font-size: min(20vw, ${(118 / wordWidth(c.name)).toFixed(1)}vw); }
  .card { display: block; min-height: 0; }
  .glyph { width: 100px; height: 100px; border-radius: 30px; font-size: 44px; }
  .text { padding: 26px 14px 18px; }
  .career ol > li { padding-left: 62px; }
  .career ol::before, .career ol::after { left: 20px; }
  .dot { width: 44px; height: 44px; border-radius: 15px; font-size: 18px; }
  .group { padding: 24px; }
}
`,
};
