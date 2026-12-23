/**
 * Takes the pictures of the template gallery: public/templates/<id>.webp.
 * Run it after changing a layout: npm run template-pictures
 * Needs Google Chrome; set CHROME when it is not in the usual place on a Mac.
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { SAMPLE } from '../src/features/resume-builder/templates.js';
import { buildSite } from '../src/features/portfolio/buildSite.js';
import { THEMES } from '../src/features/portfolio/themes.js';

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9555;
const SIZE = { width: 1280, height: 800 };
const src = (file) => new URL(`../src/features/portfolio/${file}`, import.meta.url);
const out = new URL('../public/templates/', import.meta.url);
const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'templates-'));
const script = `${fs.readFileSync(src('motion.js'), 'utf8').replace('export function', 'function')}\nstartMotion(document.querySelector('.site'));`;
const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${temp}/chrome`,
  '--hide-scrollbars', '--no-first-run', '--enable-unsafe-swiftshader', 'about:blank',
], { stdio: 'ignore' });

try {
  let page;
  for (let i = 0; i < 40 && !page; i += 1) {
    await wait(250);
    const pages = await fetch(`http://127.0.0.1:${PORT}/json`).then((r) => r.json()).catch(() => []);
    page = pages.find((p) => p.url === 'about:blank');
  }
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((done) => { socket.onopen = done; });
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const { id, result } = JSON.parse(data);
    waiting.get(id)?.(result);
  };
  let id = 0;
  const send = (method, params) => new Promise((done) => {
    id += 1;
    waiting.set(id, done);
    socket.send(JSON.stringify({ id, method, params }));
  });

  await send('Emulation.setDeviceMetricsOverride', { ...SIZE, deviceScaleFactor: 1, mobile: false });
  for (const theme of THEMES) {
    const folder = path.join(temp, theme.id);
    const site = buildSite({ content: SAMPLE, theme: theme.id, accentColor: theme.color, photo: null });
    fs.mkdirSync(folder);
    fs.writeFileSync(path.join(folder, 'index.html'), site.html);
    fs.writeFileSync(path.join(folder, 'style.css'), site.css);
    fs.writeFileSync(path.join(folder, 'script.js'), script);
    await send('Page.navigate', { url: pathToFileURL(path.join(folder, 'index.html')).href });
    await wait(3500); // fonts, and the opening animation
    const { data } = await send('Page.captureScreenshot', { format: 'webp', quality: 78, clip: { x: 0, y: 0, ...SIZE, scale: 0.5 } });
    fs.writeFileSync(new URL(`${theme.id}.webp`, out), Buffer.from(data, 'base64'));
    console.log(theme.name);
  }
} finally {
  chrome.kill();
  await wait(500);
  fs.rmSync(temp, { recursive: true, force: true });
}
