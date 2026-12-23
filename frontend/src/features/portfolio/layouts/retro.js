/** Retro: a neon sunset from the eighties over an endless grid. */

import { ribbon } from '../artwork.js';
import { block, description, el, escape, fitName, nameTitle, readingText, reveal, wordWidth } from '../html.js';
import { icon, projectIcon } from '../icons.js';
import { contactLinks, extras, headlineAndPlace, job, projectTitle, skillList, techList } from '../parts.js';

export default {
  fonts: 'Exo+2:ital,wght@0,400;0,500;0,600;1,800;1,900',

  body: (c, p) => block(
    el('header data-scroll="pin"', el('div class="stage"',
      '<div class="sun" aria-hidden="true"></div>',
      '<div class="floor" aria-hidden="true"><div></div></div>',
      el('div class="title"',
        c.photo && `<img src="${c.photo}" alt="" referrerpolicy="no-referrer">`,
        nameTitle(c.name),
        `<p class="headline" ${reveal(6)}>${headlineAndPlace(c)}</p>`,
      ),
      el('nav aria-label="Contact"', contactLinks(c)),
    )),
    el('main',
      c.summary && el('section class="about"', readingText(c.summary, 'statement')),
      c.projects.length > 0 && el('section', `<h2 ${reveal()}>Greatest hits</h2>`,
        el('div class="tapes"', c.projects.map((x, i) => el(`article class="neon" data-tilt ${reveal(i % 2)}`,
          el('div class="cassette"', ribbon(x.name || x.description, p.accent, p.second), `<div class="window"><b></b><span>${projectIcon(x)}</span><b></b></div>`),
          projectTitle(x), description(x.description), techList(x),
        )))),
      c.experience.length > 0 && el('section', `<h2 ${reveal()}>Experience</h2>`,
        el('div class="levels"', c.experience.map(job).map((e) => el(`article class="neon" ${reveal()}`, el('div', `<h3>${e.title}</h3>`, `<p class="where">${e.place}</p>`, `<p class="when">${e.when}</p>`), el('div', e.text))))),
      c.skills.length > 0 && el('section class="skills"', `<h2 ${reveal()}>Power-ups</h2>`,
        c.skills.map((g) => block(g.category && `<h3 ${reveal()}>${escape(g.category)}</h3>`, skillList(g.items, g.category, 'signs')))),
      (c.education.length > 0 || c.sections.length > 0) && el('section class="tapes"', extras(c, 'neon box')),
    ),
    c.contacts.length > 0 && el('footer', '<div class="floor" aria-hidden="true"><div></div></div>', `<p class="invite" ${reveal()}>Press start</p>`, el(`p class="ways" ${reveal(1)}`, contactLinks(c)), `<span class="blink" aria-hidden="true">${icon('arrowUpRight')}</span>`),
  ),

  css: (p, c) => `.site {
  --edge: clamp(20px, 5vw, 92px);
  --sky: color-mix(in srgb, ${p.accent} 20%, #0c0622);
  background: linear-gradient(var(--sky), #0a0518 60vh, #0a0518);
  color: #f7f0ff;
  font: 400 18px/1.65 "Exo 2", system-ui, sans-serif;
}
h2 { margin-bottom: 44px; font-size: clamp(42px, 6.4vw, 104px); font-style: italic; font-weight: 900; line-height: 1; letter-spacing: -0.04em; text-transform: uppercase; color: #ffffff; text-shadow: 0 0 12px ${p.accent}, 0 0 46px ${p.accent}; }
h3 { font-size: clamp(22px, 1.9vw, 29px); font-style: italic; font-weight: 800; line-height: 1.2; }
ul { padding-left: 1.1em; list-style: disc; }
li::marker { color: ${p.light}; }

/* Opening: the sun sets while you scroll */
header { height: 150vh; }
.stage { position: sticky; top: 0; display: flex; flex-direction: column; justify-content: space-between; height: 100vh; min-height: 580px; padding: 0 var(--edge) 34px; overflow: clip; background: linear-gradient(#0a0518, var(--sky) 38%, color-mix(in srgb, ${p.accent} 62%, #0c0622) 62%, #0a0518 62%); }
.sun { position: absolute; top: calc(12% + var(--p, 0) * 34%); left: 50%; width: min(66vh, 78vw); aspect-ratio: 1; margin-left: calc(min(66vh, 78vw) / -2); border-radius: 50%; background: linear-gradient(#ffe45e, ${p.second} 48%, ${p.accent} 86%); box-shadow: 0 0 130px ${p.accent}; mask-image: linear-gradient(#000 44%, transparent 44% 46%, #000 46% 55%, transparent 55% 58%, #000 58% 65%, transparent 65% 69%, #000 69% 75%, transparent 75% 80%, #000 80% 84%, transparent 84% 90%, #000 90%); }
.floor { position: absolute; right: 0; bottom: 0; left: 0; height: 38%; overflow: hidden; background: #0a0518; border-top: 2px solid ${p.light}; box-shadow: 0 0 44px ${p.accent}; perspective: 40vh; perspective-origin: 50% 0; }
.floor div { position: absolute; top: 0; right: -160%; left: -160%; height: 35vh; background: linear-gradient(${p.accent} 2px, transparent 2px) 0 0 / 40px 40px, linear-gradient(90deg, ${p.accent} 2px, transparent 2px) 50% 0 / 60px 40px; transform: rotateX(60deg); transform-origin: 50% 0; animation: drive 1.1s linear infinite; }
.floor::after { content: ""; position: absolute; inset: 0; background: linear-gradient(#0a051800 55%, #0a0518); }
@keyframes drive { to { background-position: 0 40px, 50% 0; } }
.title { position: relative; margin-top: 13vh; text-align: center; transform: scale(calc(1 + var(--p, 0) * 0.28)); opacity: calc(1 - var(--p, 0) * 1.1); }
.title img { width: 112px; height: 112px; margin-bottom: 14px; border: 3px solid #ffffff; border-radius: 50%; object-fit: cover; box-shadow: 0 0 40px ${p.accent}; }
h1 { font-size: min(27vh, ${fitName(c.name.toUpperCase(), 126, 17)}vw); font-style: italic; font-weight: 900; line-height: 1.02; letter-spacing: -0.045em; text-transform: uppercase; filter: drop-shadow(0 5px 0 #0a0518) drop-shadow(0 0 26px ${p.accent}); }
h1 i { padding: 0 0.07em; margin: 0 -0.07em; background: linear-gradient(#ffffff 14%, ${p.light} 45%, #1b0b3a 51%, ${p.second} 56%, #ffffff 88%); background-clip: text; -webkit-background-clip: text; color: transparent; }
h1 .close { margin: 0 -0.07em; }
.headline { display: inline-block; margin-top: 18px; padding: 8px 22px; background: #0a0518cc; font-size: clamp(18px, 1.7vw, 27px); font-weight: 600; transform: skewX(-9deg); }
nav, .ways { position: relative; display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
nav a, .ways a { display: inline-flex; align-items: center; gap: 9px; max-width: 100%; padding: 11px 21px; border: 2px solid ${p.light}; background: #0a0518d9; box-shadow: 0 0 20px ${p.accent}80, inset 0 0 14px ${p.accent}4d; font-weight: 600; overflow-wrap: anywhere; transform: skewX(-9deg); transition: background 0.3s, color 0.3s, box-shadow 0.3s; }
nav a:hover, .ways a:hover { background: ${p.light}; color: #0a0518; box-shadow: 0 0 50px ${p.accent}; }

main > section { padding: clamp(84px, 14vh, 160px) var(--edge) 0; }
.statement { max-width: 25em; font-size: clamp(26px, 3.3vw, 54px); font-weight: 500; line-height: 1.24; letter-spacing: -0.02em; }

.neon { border: 2px solid ${p.accent}; border-radius: 18px; background: linear-gradient(150deg, ${p.accent}29, #0a0518 60%); box-shadow: 0 0 26px ${p.accent}59, inset 0 0 26px ${p.accent}2e; }
.tapes { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 330px), 1fr)); gap: 28px; }
.tapes > * { padding: 22px 22px 28px; }
article.neon[data-tilt] { transform: perspective(1000px) rotateY(calc(var(--x, 0) * 9deg)) rotateX(calc(var(--y, 0) * -9deg)); }
.motion article.neon[data-tilt] { transition: transform 0.5s var(--ease), opacity 1s, translate 1.1s var(--ease); }
.cassette { position: relative; display: grid; place-items: center; aspect-ratio: 16 / 10; margin-bottom: 22px; overflow: hidden; border-radius: 12px; background: linear-gradient(#22104a, #12082b); box-shadow: inset 0 0 0 2px #ffffff26; }
.cassette .art { position: absolute; inset: 0; width: 100%; height: 100%; }
.window { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 22px; padding: 13px 16px; border-radius: 99px; background: #0a0518e6; box-shadow: 0 0 0 2px ${p.light}; }
.window b { width: 58px; height: 58px; border: 9px dashed #ffffff; border-radius: 50%; background: ${p.accent}; animation: reel 6s linear infinite; }
.window span { color: ${p.light}; font-size: 36px; line-height: 1; }
@keyframes reel { to { transform: rotate(360deg); } }
.tapes h3 { margin-bottom: 8px; font-size: clamp(27px, 2.4vw, 37px); }
.box h3 { font-size: 25px; }
.tapes h3 .icon { width: 0.7em; color: ${p.light}; }
.chips { display: flex; flex-wrap: wrap; gap: 6px 20px; margin-top: 16px; padding: 0; list-style: none; color: ${p.light}; font-weight: 600; }
.chips li { display: inline-flex; align-items: center; gap: 8px; }

.levels { display: grid; gap: 22px; }
.levels article { display: grid; grid-template-columns: 1fr 1.5fr; gap: 10px 40px; padding: clamp(24px, 3vw, 44px); }
.levels h3 { font-size: clamp(27px, 2.6vw, 42px); line-height: 1.05; }
.when { color: ${p.light}; font-weight: 600; }

.skills h3 { margin: 28px 0 16px; color: ${p.light}; }
.signs { display: flex; flex-wrap: wrap; gap: 14px; padding: 0; list-style: none; }
.signs li { display: inline-flex; align-items: center; gap: 13px; padding: 13px 24px; border: 2px solid ${p.light}; border-radius: 12px; box-shadow: 0 0 20px ${p.accent}99, inset 0 0 16px ${p.accent}66; font-size: 21px; font-weight: 600; text-shadow: 0 0 14px ${p.accent}; transition: background 0.3s, color 0.3s; }
.signs li:nth-child(even) { border-color: ${p.second}; box-shadow: 0 0 20px ${p.second}80, inset 0 0 16px ${p.second}59; }
.signs li:hover { background: ${p.light}; color: #0a0518; text-shadow: none; }
.signs .icon { font-size: 27px; }
.box > .icon { margin-bottom: 14px; color: ${p.light}; font-size: 38px; }

footer { position: relative; display: flex; flex-direction: column; align-items: center; min-height: 88vh; margin-top: 90px; padding: 9vh var(--edge); overflow: clip; text-align: center; }
.invite { position: relative; font-size: clamp(58px, 11.6vw, 210px); font-style: italic; font-weight: 900; line-height: 0.95; letter-spacing: -0.05em; text-transform: uppercase; text-shadow: 0 0 16px ${p.accent}, 0 0 80px ${p.accent}; }
.ways { margin-top: 40px; }
.blink { position: absolute; bottom: 8%; color: #ffffff; font-size: 44px; animation: blink 1.1s steps(2) infinite; }
@keyframes blink { 50% { opacity: 0; } }

@media (max-width: 860px) {
  h1 { font-size: min(19vw, ${(120 / wordWidth(c.name.toUpperCase())).toFixed(1)}vw); }
  .sun { top: calc(26% + var(--p, 0) * 30%); }
  .title { margin-top: 7vh; }
  .levels article { grid-template-columns: minmax(0, 1fr); }
  .window b { width: 44px; height: 44px; border-width: 7px; }
}
`,
};
