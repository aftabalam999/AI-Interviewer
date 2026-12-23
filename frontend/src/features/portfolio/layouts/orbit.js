/** Orbit: skills circle around you, and every project is a planet. */

import { spheres } from '../artwork.js';
import { block, description, el, escape, fitName, nameTitle, readingText, reveal, wordWidth } from '../html.js';
import { icon, projectIcon, skillIcon } from '../icons.js';
import { contactLinks, extras, headlineAndPlace, job, projectTitle, skillList, techList } from '../parts.js';

const RINGS = [5, 8, 11]; // how many skills fit on each ring

const rings = (skills) => {
  let used = 0;
  return RINGS.map((room, ring) => {
    const items = skills.slice(used, used + room);
    used += items.length;
    return el(`div class="ring" style="--ring:${ring + 1}"`, items.map(([skill, category], i) =>
      `<span style="--at:${((i / items.length) * 360 + ring * 40).toFixed(0)}deg"><b>${skillIcon(skill, category)}</b></span>`));
  });
};

export default {
  fonts: 'Lexend:wght@300;400;500;600',

  body: (c, p) => {
    const skills = c.skills.flatMap((g) => g.items.map((s) => [s, g.category]));
    return block(
      el('header data-scroll="pin"', el('div class="stage"',
        el('div class="system" aria-hidden="true"', '<div class="sun"></div>', rings(skills)),
        el('div class="title"',
          c.photo && `<img src="${c.photo}" alt="" referrerpolicy="no-referrer">`,
          nameTitle(c.name),
          `<p class="headline">${headlineAndPlace(c)}</p>`,
          el('nav aria-label="Contact"', contactLinks(c)),
        ),
      )),
      el('main',
        c.summary && el('section class="about"', readingText(c.summary, 'statement')),
        c.projects.length > 0 && el('section class="planets"',
          `<h2 ${reveal()}>Projects</h2>`,
          c.projects.map((x, i) => el(`article ${reveal()}`,
            el('div class="planet" data-tilt', el('div class="ball" data-scroll="read"', spheres(x.name || x.description, i % 2 ? [p.second, p.accent] : [p.accent, p.second])), `<span class="glyph">${projectIcon(x)}</span>`),
            el('div', projectTitle(x), description(x.description), techList(x)),
          ))),
        c.experience.length > 0 && el('section class="career"',
          `<h2 ${reveal()}>Experience</h2>`,
          c.experience.map(job).map((e) => el(`article ${reveal()}`, `<p class="when">${e.when}</p>`, el('div', `<h3>${e.title}</h3>`, `<p class="where">${e.place}</p>`, e.text)))),
        c.skills.length > 0 && el('section class="skills"',
          `<h2 ${reveal()}>Skills</h2>`,
          c.skills.map((g, i) => el(`div class="group" ${reveal(i)}`, g.category && `<h3>${escape(g.category)}</h3>`, skillList(g.items, g.category)))),
        (c.education.length > 0 || c.sections.length > 0) && el('section class="more"', extras(c, 'box')),
      ),
      c.contacts.length > 0 && el('footer', `<p class="invite" ${reveal()}>Come into my orbit</p>`, el(`p class="ways" ${reveal(1)}`, contactLinks(c)), `<span class="moon" aria-hidden="true">${icon('mail')}</span>`),
    );
  },

  css: (p, c) => `.site {
  --edge: clamp(20px, 6vw, 110px);
  background: ${p.pale};
  color: #17161f;
  font: 300 18px/1.65 "Lexend", system-ui, sans-serif;
}
h2 { font-size: clamp(36px, 5vw, 76px); font-weight: 500; line-height: 1.05; letter-spacing: -0.05em; }
h3 { font-size: clamp(21px, 1.8vw, 27px); font-weight: 500; line-height: 1.25; letter-spacing: -0.025em; }
ul { padding-left: 1.1em; list-style: disc; }

/* Opening: the system comes closer while you scroll */
header { height: 150vh; }
.stage { position: sticky; top: 0; display: grid; place-items: center; height: 100vh; min-height: 600px; overflow: clip; }
.system { position: absolute; top: 50%; left: 50%; transform: scale(calc(1 + var(--p, 0) * 0.9)) rotate(calc(var(--p, 0) * 24deg)); }
.ring { --size: calc(var(--ring) * 27vmax + 14vmax); position: absolute; width: var(--size); height: var(--size); margin: calc(var(--size) / -2); border: 1px solid ${p.accent}52; border-radius: 50%; --time: calc(50s + var(--ring) * 24s); animation: circle var(--time) linear infinite; }
.ring:nth-child(3) { animation-direction: reverse; border-style: dashed; }
.ring span { position: absolute; inset: 0; transform: rotate(var(--at)); pointer-events: none; }
.ring b { position: absolute; top: -34px; left: calc(50% - 34px); display: grid; place-items: center; width: 68px; height: 68px; border-radius: 50%; background: radial-gradient(circle at 32% 26%, #ffffff, ${p.pale} 60%, ${p.light}); box-shadow: 0 14px 30px ${p.deep}33; color: ${p.ink}; font-size: 25px; }
.ring b .icon { transform: rotate(calc(var(--at) * -1)); animation: upright var(--time) linear infinite; }
.ring:nth-child(3) .icon { animation-direction: reverse; }
@keyframes upright { to { rotate: -360deg; } }
.sun { position: absolute; width: 54vmax; height: 54vmax; margin: -27vmax; border-radius: 50%; background: radial-gradient(circle, #ffffff 22%, ${p.light}8c 48%, transparent 70%); }
@keyframes circle { to { transform: rotate(360deg); } }
.title { position: relative; display: flex; flex-direction: column; align-items: center; padding: 0 var(--edge); text-align: center; transform: scale(calc(1 - var(--p, 0) * 0.35)); opacity: calc(1 - var(--p, 0) * 1.1); }
.title img { width: 124px; height: 124px; margin-bottom: 22px; border: 6px solid #ffffff; border-radius: 50%; object-fit: cover; box-shadow: 0 22px 50px ${p.deep}4d; }
h1 { font-size: min(21vh, ${fitName(c.name, 118)}vw); font-weight: 600; line-height: 1; letter-spacing: -0.07em; }
.headline { margin-top: 16px; font-size: clamp(18px, 1.7vw, 26px); }
nav, .ways { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; margin-top: 28px; }
nav a, .ways a { display: inline-flex; align-items: center; gap: 9px; max-width: 100%; padding: 11px 20px; border-radius: 99px; background: #ffffff; box-shadow: 0 8px 24px ${p.deep}1f; font-size: 16px; font-weight: 400; overflow-wrap: anywhere; transition: background 0.4s, color 0.4s, transform 0.5s var(--ease); }
nav a:hover, .ways a:hover { background: ${p.accent}; color: ${p.onAccent}; transform: translateY(-3px); }

main > section { padding: clamp(80px, 13vh, 150px) var(--edge) 0; }
.statement { max-width: 24em; margin: 0 auto; font-size: clamp(26px, 3.2vw, 50px); font-weight: 400; line-height: 1.28; letter-spacing: -0.035em; text-align: center; }

/* Planets drift past on both sides */
.planets h2 { text-align: center; }
.planets article { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: clamp(28px, 7vw, 120px); max-width: 1240px; margin: clamp(40px, 8vh, 90px) auto 0; }
.planets article:nth-of-type(even) .planet { order: 2; }
.planet { position: relative; justify-self: center; width: min(430px, 100%); aspect-ratio: 1; }
.planet::before { content: ""; position: absolute; inset: 38% -14%; border: 2px solid ${p.accent}80; border-radius: 50%; transform: rotate(-18deg); }
.ball { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: 50%; background: radial-gradient(circle at 32% 26%, #ffffff, ${p.light} 46%, ${p.accent}); box-shadow: inset -30px -34px 80px ${p.deep}73, 0 40px 80px ${p.deep}40; transform: translateY(calc((0.5 - var(--p, 0.5)) * 90px)); }
.art { position: absolute; inset: 0; opacity: 0.85; animation: circle 60s linear infinite; }
.art i { position: absolute; aspect-ratio: 1; margin: -12%; border-radius: 50%; }
.glyph { position: absolute; inset: 0; margin: auto; display: grid; place-items: center; width: 92px; height: 92px; border-radius: 50%; background: #ffffffe6; color: ${p.ink}; font-size: 38px; transform: translate(calc(var(--x, 0) * 26px), calc(var(--y, 0) * 26px)); transition: transform 0.5s var(--ease); }
.planets h3 { margin-bottom: 12px; font-size: clamp(30px, 3.4vw, 52px); line-height: 1.05; letter-spacing: -0.05em; }
.planets h3 .icon { width: 0.7em; color: ${p.ink}; }
.chips { display: flex; flex-wrap: wrap; gap: 9px; margin-top: 18px; padding: 0; list-style: none; }
.chips li { display: inline-flex; align-items: center; gap: 9px; padding: 9px 17px; border-radius: 99px; background: #ffffff; font-weight: 400; }
.chips .icon { color: ${p.ink}; }

.career article { display: grid; grid-template-columns: 1fr 2.4fr; gap: 8px 40px; margin-top: 20px; padding: clamp(26px, 3.4vw, 50px); border-radius: 60px; background: #ffffff; }
.career h2, .skills h2 { margin-bottom: 40px; }
.when { color: ${p.ink}; font-weight: 500; }
.where { margin: 3px 0 12px; color: #5d5b6b; }
.group { padding: 26px 0; border-top: 1px solid ${p.accent}59; }
.more { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); gap: 18px; }
.box { padding: 38px 34px; border-radius: 60px; background: linear-gradient(160deg, #ffffff, ${p.pale}); box-shadow: inset 0 0 0 1px #ffffff; }
.box > .icon { margin-bottom: 14px; color: ${p.ink}; font-size: 36px; }

footer { position: relative; margin-top: 130px; padding: 150px var(--edge) 110px; border-radius: 50% 50% 0 0 / 130px 130px 0 0; background: linear-gradient(160deg, ${p.accent}, ${p.second}); color: ${p.onAccent}; text-align: center; }
.invite { font-size: clamp(42px, 8vw, 136px); font-weight: 600; line-height: 1; letter-spacing: -0.07em; }
.ways a { color: #17161f; }
.moon { position: absolute; top: -48px; left: calc(50% - 48px); display: grid; place-items: center; width: 96px; height: 96px; border-radius: 50%; background: radial-gradient(circle at 32% 26%, #ffffff, ${p.light}); box-shadow: 0 20px 44px ${p.deep}59; color: ${p.ink}; font-size: 34px; }

@media (max-width: 860px) {
  h1 { font-size: min(17vw, ${(112 / wordWidth(c.name)).toFixed(1)}vw); }
  .ring b { width: 52px; height: 52px; font-size: 20px; }
  .planets article, .career article { grid-template-columns: minmax(0, 1fr); }
  .planets article:nth-of-type(even) .planet { order: 0; }
  .planet { width: min(300px, 80%); }
  .career article, .box { border-radius: 36px; }
}
`,
};
