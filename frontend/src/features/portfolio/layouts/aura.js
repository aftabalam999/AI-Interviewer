/** Aura: a card with your profile stays beside glass panels on glowing colour. */

import { block, description, el, escape, nameTitle, reveal, wordWidth } from '../html.js';
import { icon, projectIcon } from '../icons.js';
import { contactLinks, extras, job, projectTitle, skillList, techList } from '../parts.js';

export default {
  fonts: 'Red+Hat+Display:wght@400;500;600;700;800',

  body: (c) => block(
    '<div class="glow" aria-hidden="true"><i></i><i></i><i></i><i></i></div>',
    el('div class="page"',
      el('header', el('div class="profile glass" data-tilt',
        c.photo ? `<img src="${c.photo}" alt="" referrerpolicy="no-referrer">` : `<span class="orb" aria-hidden="true">${escape([...c.name][0])}</span>`,
        nameTitle(c.name),
        c.headline && `<p class="headline">${c.headline}</p>`,
        c.location && `<p class="place">${icon('mapPin')} ${c.location}</p>`,
        el('nav aria-label="Contact"', contactLinks(c)),
      )),
      el('main',
        c.summary && el(`section class="glass about" ${reveal()}`, `<p>${c.summary}</p>`),
        c.projects.length > 0 && el('section', `<h2 ${reveal()}>${icon('layers')} Projects</h2>`,
          el('div class="grid"', c.projects.map((x, i) => el(`article class="glass" data-tilt ${reveal(i % 2)}`, `<span class="glyph">${projectIcon(x)}</span>`, projectTitle(x), description(x.description), techList(x))))),
        c.experience.length > 0 && el('section', `<h2 ${reveal()}>${icon('briefcase')} Experience</h2>`,
          el('div class="glass line" data-scroll="read"', c.experience.map(job).map((e) => el(`article ${reveal()}`, `<p class="when">${e.when}</p>`, `<h3>${e.title}</h3>`, `<p class="where">${e.place}</p>`, e.text)))),
        c.skills.length > 0 && el('section', `<h2 ${reveal()}>${icon('target')} Skills</h2>`,
          el('div class="grid"', c.skills.map((g, i) => el(`div class="glass" ${reveal(i % 2)}`, g.category && `<h3>${escape(g.category)}</h3>`, skillList(g.items, g.category))))),
        (c.education.length > 0 || c.sections.length > 0) && el('section class="grid"', extras(c, 'glass box')),
      ),
    ),
  ),

  css: (p, c) => `.site {
  background: ${p.night};
  color: #ffffff;
  font: 500 17px/1.65 "Red Hat Display", system-ui, sans-serif;
}
h2 { display: flex; align-items: center; gap: 13px; margin: 0 0 20px 6px; font-size: clamp(27px, 2.5vw, 38px); font-weight: 700; line-height: 1.1; letter-spacing: -0.03em; }
h3 { font-size: 22px; font-weight: 700; line-height: 1.25; letter-spacing: -0.02em; }
ul { padding-left: 1.1em; list-style: disc; }

/* Colours that breathe behind everything */
.glow { position: sticky; top: 0; height: 100vh; margin-bottom: -100vh; overflow: hidden; background: linear-gradient(150deg, ${p.deep}, ${p.night}); }
.glow i { position: absolute; width: 62vmax; height: 62vmax; border-radius: 50%; background: radial-gradient(circle, ${p.accent}, transparent 66%); opacity: 0.75; animation: drift 22s ease-in-out infinite alternate; }
.glow i:nth-child(1) { top: -30%; left: -14%; }
.glow i:nth-child(2) { right: -18%; bottom: -32%; background: radial-gradient(circle, ${p.second}, transparent 66%); animation-duration: 28s; }
.glow i:nth-child(3) { top: 12%; right: 8%; width: 38vmax; height: 38vmax; background: radial-gradient(circle, ${p.light}, transparent 64%); opacity: 0.4; animation-duration: 18s; }
.glow i:nth-child(4) { bottom: -20%; left: 12%; width: 44vmax; height: 44vmax; opacity: 0.5; animation-duration: 33s; }
@keyframes drift { to { transform: translate(15vw, 13vh) scale(1.22); } }

.page { position: relative; display: grid; grid-template-columns: minmax(300px, 390px) minmax(0, 1fr); gap: 26px; max-width: 1340px; margin: 0 auto; padding: 26px; }
.glass { border-radius: 30px; background: linear-gradient(150deg, ${p.night}8c, ${p.night}66); box-shadow: inset 0 0 0 1px #ffffff2e, inset 0 1px 0 #ffffff4d, 0 26px 60px ${p.night}59; backdrop-filter: blur(34px) saturate(1.7); }

.profile { position: sticky; top: 26px; display: flex; flex-direction: column; justify-content: flex-end; min-height: min(calc(100vh - 52px), 780px); padding: 32px; transform: perspective(1200px) rotateY(calc(var(--x, 0) * 5deg)) rotateX(calc(var(--y, 0) * -5deg)); transition: transform 0.5s var(--ease); }
.profile img, .orb { width: 100%; max-width: 250px; aspect-ratio: 1; margin: 0 auto auto; border-radius: 50%; object-fit: cover; }
.profile img { box-shadow: 0 0 0 8px #ffffff24, 0 30px 70px ${p.accent}80; }
.orb { display: grid; place-items: center; background: radial-gradient(circle at 32% 24%, #ffffff, ${p.light} 26%, ${p.accent} 58%, ${p.second}); box-shadow: inset -16px -20px 50px ${p.night}80, 0 30px 80px ${p.accent}99; color: #ffffff; font-size: 104px; font-weight: 800; line-height: 1; text-shadow: 0 4px 24px ${p.night}80; animation: hover 6s ease-in-out infinite; }
@keyframes hover { 50% { translate: 0 -12px; } }
h1 { margin-top: 30px; font-size: min(62px, ${(430 / wordWidth(c.name)).toFixed(0)}px); font-weight: 800; line-height: 1; letter-spacing: -0.05em; }
.headline { margin-top: 12px; font-size: 21px; line-height: 1.35; }
.place { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
nav { display: grid; gap: 8px; margin-top: 24px; }
nav a { display: flex; align-items: center; gap: 12px; min-width: 0; padding: 12px 17px; border-radius: 16px; background: #ffffff21; font-weight: 600; overflow-wrap: anywhere; transition: background 0.4s, color 0.4s, transform 0.5s var(--ease); }
nav a:hover { background: #ffffff; color: ${p.night}; transform: translateX(6px); }

main { display: grid; align-content: start; gap: 54px; min-width: 0; }
main .glass { padding: clamp(22px, 2.5vw, 36px); }
.about { font-size: clamp(22px, 2.2vw, 33px); font-weight: 600; line-height: 1.34; letter-spacing: -0.025em; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 18px; }
article.glass { transform: perspective(1100px) rotateY(calc(var(--x, 0) * 6deg)) rotateX(calc(var(--y, 0) * -6deg)); }
.motion article.glass { transition: transform 0.5s var(--ease), opacity 1s, translate 1.1s var(--ease); }
.glyph { display: grid; place-items: center; width: 74px; height: 74px; margin-bottom: 26px; border-radius: 23px; background: linear-gradient(145deg, ${p.light}, ${p.accent} 55%, ${p.second}); box-shadow: inset 0 1px 0 #ffffff99, 0 18px 40px ${p.accent}80; color: ${p.onAccent}; font-size: 31px; transform: translate(calc(var(--x, 0) * 12px), calc(var(--y, 0) * 12px)); transition: transform 0.5s var(--ease); }
article.glass h3 { margin-bottom: 8px; font-size: 27px; }
article.glass h3 .icon { width: 0.75em; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; padding: 0; list-style: none; }
.chips li { display: inline-flex; align-items: center; gap: 9px; padding: 8px 15px; border-radius: 13px; background: #ffffff21; font-weight: 600; transition: background 0.4s, color 0.4s; }
.chips li:hover { background: #ffffff; color: ${p.night}; }

.line { position: relative; padding-left: clamp(48px, 5vw, 76px) !important; }
.line::before, .line::after { content: ""; position: absolute; top: 44px; bottom: 44px; left: clamp(22px, 2.5vw, 36px); width: 4px; border-radius: 4px; background: #ffffff2e; }
.line::after { background: linear-gradient(${p.light}, ${p.second}); box-shadow: 0 0 24px ${p.accent}; transform: scaleY(var(--p, 1)); transform-origin: top; }
.line article + article { margin-top: 38px; }
.when { color: ${p.light}; font-weight: 700; }
.where { margin-bottom: 8px; opacity: 0.85; }
.box > .icon { margin-bottom: 14px; font-size: 34px; }

@media (max-width: 860px) {
  .page { grid-template-columns: minmax(0, 1fr); padding: 14px; }
  .profile { position: static; min-height: calc(100vh - 28px); padding: 26px; }
  .orb, .profile img { max-width: 200px; }
  h1 { font-size: min(58px, ${(124 / wordWidth(c.name)).toFixed(1)}vw); }
}
`,
};
