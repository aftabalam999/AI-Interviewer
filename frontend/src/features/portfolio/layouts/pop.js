/** Pop: thick outlines, hard shadows and stickers. Loud and friendly. */

import { confetti } from '../artwork.js';
import { block, description, el, escape, nameTitle, reveal, wordWidth } from '../html.js';
import { icon, projectIcon } from '../icons.js';
import { contactLinks, extras, job, projectTitle, skillList, techList } from '../parts.js';

const STAR = '<svg class="star" viewBox="-54 -54 108 108" aria-hidden="true"><path d="M0-50 12-29 35-35 29-12 50 0 29 12 35 35 12 29 0 50-12 29-35 35-29 12-50 0-29-12-35-35-12-29z"/></svg>';

export default {
  fonts: 'Rubik:wght@400;500;700;900',

  body: (c, p) => {
    const colors = [p.accent, p.second, '#ffffff', '#5ce1c6', '#ff9ad5'];
    const words = [...c.skills.flatMap((g) => g.items)].slice(0, 12);
    return block(
      el('header',
        el('nav aria-label="Contact"', contactLinks(c)),
        el('div class="hero"',
          el('div class="words"', '<p class="hi" data-reveal>Hello, I’m</p>', nameTitle(c.name), c.headline && `<p class="headline" ${reveal(6)}>${c.headline}</p>`, c.location && `<p class="place" ${reveal(7)}>${icon('mapPin')} ${c.location}</p>`),
          el('div class="photo" data-tilt', c.photo ? `<img src="${c.photo}" alt="" referrerpolicy="no-referrer">` : confetti(c.name, colors), STAR),
        ),
      ),
      words.length > 0 && el('div class="tape" aria-hidden="true"', `<div>${`${words.map((w) => `<span>${escape(w)}</span>${icon('arrowUpRight')}`).join('')}`.repeat(words.length < 5 ? 8 : 4)}</div>`),
      el('main',
        c.summary && el('section class="about"', el(`div class="bubble" ${reveal()}`, `<p>${c.summary}</p>`)),
        c.projects.length > 0 && el('section', `<h2 ${reveal()}><span>Stuff I made</span></h2>`,
          el('div class="cards"', c.projects.map((x, i) => el(`article class="card" ${reveal(i % 3)}`,
            el('div class="cover"', confetti(x.name || x.description, colors), `<span class="glyph">${projectIcon(x)}</span>`),
            el('div class="text"', projectTitle(x), description(x.description), techList(x)),
          )))),
        c.experience.length > 0 && el('section class="career"', `<h2 ${reveal()}><span>Where I’ve worked</span></h2>`,
          c.experience.map(job).map((e) => el(`article class="card" ${reveal()}`, e.when && `<p class="when">${e.when}</p>`, `<h3>${e.title}</h3>`, `<p class="where">${e.place}</p>`, e.text))),
        c.skills.length > 0 && el('section class="skills"', `<h2 ${reveal()}><span>What I’m good at</span></h2>`,
          c.skills.map((g) => block(g.category && `<h3 ${reveal()}>${escape(g.category)}</h3>`, skillList(g.items, g.category, 'stickers')))),
        (c.education.length > 0 || c.sections.length > 0) && el('section class="cards"', extras(c, 'card box')),
      ),
      c.contacts.length > 0 && el('footer', STAR, `<p class="invite" ${reveal()}>Say hi!</p>`, el(`p class="ways" ${reveal(1)}`, contactLinks(c))),
    );
  },

  css: (p, c) => `.site {
  --edge: clamp(18px, 4.5vw, 80px);
  --line: 3px solid #111111;
  background: ${p.pale};
  color: #111111;
  font: 400 18px/1.55 "Rubik", system-ui, sans-serif;
}
h2 { margin-bottom: 44px; font-size: clamp(37px, 6vw, 92px); font-weight: 900; line-height: 1.05; letter-spacing: -0.045em; }
h2 span { display: inline; background: linear-gradient(${p.accent}, ${p.accent}) 0 88% / 100% 30% no-repeat; }
h3 { font-size: clamp(23px, 2vw, 30px); font-weight: 900; line-height: 1.15; letter-spacing: -0.025em; }
ul { padding-left: 1.1em; list-style: disc; }

header { display: flex; flex-direction: column; min-height: 92vh; padding: 22px var(--edge) 54px; background: radial-gradient(#11111126 1.6px, transparent 1.7px) 0 0 / 24px 24px, ${p.accent}; color: ${p.onAccent}; }
nav, .ways { display: flex; flex-wrap: wrap; gap: 12px; }
nav a, .ways a { display: inline-flex; align-items: center; gap: 9px; max-width: 100%; padding: 9px 17px; border: var(--line); border-radius: 12px; background: #ffffff; box-shadow: 4px 4px 0 #111111; color: #111111; font-weight: 500; overflow-wrap: anywhere; transition: transform 0.16s, box-shadow 0.16s; }
nav a:hover, .ways a:hover { transform: translate(4px, 4px); box-shadow: 0 0 0 #111111; }
.hero { flex: 1; display: grid; grid-template-columns: 1.7fr 1fr; align-items: center; gap: 40px; padding-top: 34px; }
.hi { display: inline-block; padding: 7px 18px; border: var(--line); border-radius: 99px; background: #111111; color: #ffffff; font-size: 21px; font-weight: 500; rotate: -4deg; }
h1 { margin: 16px 0 18px; font-size: min(27vh, ${(82 / wordWidth(c.name)).toFixed(1)}vw); font-weight: 900; line-height: 0.94; letter-spacing: -0.055em; }
h1 > span { display: flex; flex-direction: column; align-items: flex-start; }
.headline { font-size: clamp(22px, 2.3vw, 36px); font-weight: 700; line-height: 1.2; letter-spacing: -0.025em; }
.place { display: flex; align-items: center; gap: 8px; margin-top: 8px; font-weight: 500; }
.photo { position: relative; aspect-ratio: 1; border: var(--line); border-radius: 30px; background: #ffffff; box-shadow: 14px 14px 0 #111111; transform: perspective(900px) rotate(4deg) rotateY(calc(var(--x, 0) * 14deg)) rotateX(calc(var(--y, 0) * -14deg)); transition: transform 0.4s var(--ease); }
.photo > img, .photo > .art { display: block; width: 100%; height: 100%; border-radius: 26px; object-fit: cover; }
.star { width: clamp(90px, 10vw, 156px); fill: ${p.second}; stroke: #111111; stroke-width: 4; animation: spin 16s linear infinite; }
.photo .star { position: absolute; top: -44px; left: -44px; }
@keyframes spin { to { rotate: 360deg; } }

.tape { position: relative; z-index: 1; width: 104%; margin: -26px -2%; overflow: hidden; border: var(--line); background: #111111; color: #ffffff; rotate: -1.6deg; }
.tape > div { display: flex; align-items: center; gap: 26px; width: max-content; padding: 13px 0; font-size: clamp(23px, 2.5vw, 38px); font-weight: 900; letter-spacing: -0.02em; white-space: nowrap; animation: slide 40s linear infinite; }
.tape .icon { color: ${p.bright}; stroke-width: 3; }
@keyframes slide { to { transform: translateX(-50%); } }

main > section { padding: clamp(84px, 13vh, 150px) var(--edge) 0; }
.about { padding-top: clamp(120px, 20vh, 210px) !important; }
.bubble { position: relative; max-width: 1050px; margin: 0 auto; padding: clamp(26px, 4vw, 58px); border: var(--line); border-radius: 34px; background: #ffffff; box-shadow: 10px 10px 0 #111111; font-size: clamp(23px, 2.7vw, 42px); font-weight: 500; line-height: 1.3; letter-spacing: -0.025em; }
.bubble::after { content: ""; position: absolute; bottom: -29px; left: 74px; width: 50px; height: 50px; border: solid #111111; border-width: 0 3px 3px 0; background: #ffffff; transform: skewX(28deg) rotate(45deg); }

.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); gap: 30px; }
.card { overflow: hidden; border: var(--line); border-radius: 24px; background: #ffffff; box-shadow: 8px 8px 0 #111111; }
.card:nth-of-type(even) { rotate: 1deg; }
.card:nth-of-type(odd) { rotate: -0.8deg; }
.card:hover { rotate: 0deg; }
.cover { position: relative; aspect-ratio: 16 / 10; overflow: hidden; border-bottom: var(--line); background: ${p.light}; }
.card:nth-child(3n + 2) .cover { background: #ffd1ec; }
.card:nth-child(3n) .cover { background: #bff5e9; }
.cover .art { width: 100%; height: 100%; transition: transform 0.9s var(--ease); }
.card:hover .cover .art { transform: scale(1.15) rotate(4deg); }
.glyph { position: absolute; inset: 0; margin: auto; display: grid; place-items: center; width: 92px; height: 92px; border: var(--line); border-radius: 26px; background: #ffffff; box-shadow: 5px 5px 0 #111111; font-size: 40px; }
.text, .box, .career .card { padding: 26px; }
.text h3 { margin-bottom: 8px; font-size: 30px; }
.text h3 .icon { width: 0.8em; stroke-width: 3; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; padding: 0; list-style: none; font-size: 16px; font-weight: 500; }
.chips li { display: inline-flex; align-items: center; gap: 7px; padding: 5px 12px; border: 2px solid #111111; border-radius: 9px; background: ${p.pale}; }

.career .card { max-width: 900px; margin-bottom: 30px; padding: clamp(24px, 3vw, 42px); }
.career .card:nth-of-type(even) { margin-left: auto; background: ${p.light}; }
.when { display: inline-block; margin-bottom: 14px; padding: 5px 14px; border-radius: 8px; background: #111111; color: #ffffff; font-weight: 500; }
.where { margin-bottom: 12px; font-weight: 500; }

.skills h3 { margin: 26px 0 16px; }
.stickers { display: flex; flex-wrap: wrap; gap: 14px; padding: 0; list-style: none; }
.stickers li { display: inline-flex; align-items: center; gap: 12px; padding: 13px 22px; border: var(--line); border-radius: 16px; background: #ffffff; box-shadow: 5px 5px 0 #111111; font-size: 21px; font-weight: 700; rotate: -2deg; transition: rotate 0.4s var(--ease), scale 0.4s var(--ease); }
.stickers li:nth-child(2n) { background: ${p.accent}; color: ${p.onAccent}; rotate: 2deg; }
.stickers li:nth-child(3n) { background: #5ce1c6; color: #111111; rotate: -1deg; }
.stickers li:nth-child(5n) { background: #ff9ad5; color: #111111; }
.stickers li:hover { rotate: 0deg; scale: 1.1; }
.box > .icon { margin-bottom: 12px; font-size: 40px; }

footer { position: relative; margin-top: 130px; padding: 90px var(--edge); border-top: var(--line); background: radial-gradient(#11111126 1.6px, transparent 1.7px) 0 0 / 24px 24px, ${p.accent}; color: ${p.onAccent}; text-align: center; }
footer .star { position: absolute; top: -64px; right: 8%; }
.invite { font-size: clamp(84px, 19vw, 320px); font-weight: 900; line-height: 0.95; letter-spacing: -0.07em; }
.ways { justify-content: center; margin-top: 36px; }

@media (max-width: 860px) {
  h1 { font-size: min(23vw, ${(132 / wordWidth(c.name)).toFixed(1)}vw); }
  .hero { grid-template-columns: minmax(0, 1fr); }
  .photo { width: 66%; margin: 20px 0 10px 30px; }
  .photo .star { top: -34px; left: -34px; }
}
`,
};
