/**
 * Checks that the live site works, from the outside and without any secrets.
 * Exits with 1 if a check fails. Writes report.md for the alert issue in CI.
 */

import { appendFileSync, writeFileSync } from 'node:fs';

const API = (process.env.PROD_API_URL || 'https://ai-interviewer-35wf.onrender.com').replace(/\/$/, '');
const WEB = (process.env.PROD_WEB_URL || 'https://hiretrack-interview.vercel.app').replace(/\/$/, '');
const EXPECT_COMMIT = process.env.EXPECT_COMMIT || '';

const ATTEMPTS = 3;
const RETRY_DELAY_MS = 15_000;
const DEPLOY_WAIT_MS = 15 * 60_000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const assert = (condition, message) => { if (!condition) throw new Error(message); };

// Render's free plan sleeps when idle; the first request can take about a minute.
const request = (url, options = {}) =>
  fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(90_000), ...options });

const warnings = [];

const checks = {
  'Website opens': async () => {
    const page = await request(`${WEB}/dashboard`); // also proves that page links work
    assert(page.status === 200, `returned HTTP ${page.status}`);
    const script = (await page.text()).match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
    assert(script, 'the page does not load the app');
    const bundle = await request(WEB + script);
    assert(bundle.status === 200, `the app script returned HTTP ${bundle.status}`);
    assert((await bundle.text()).includes(API), `the website is not built to use ${API}`);
  },

  'API responds': async () => {
    const res = await request(`${API}/api/health`);
    assert(res.status === 200, `returned HTTP ${res.status}`);
  },

  'Database connected': async () => {
    const res = await request(`${API}/api/health/ready`);
    assert(res.status !== 404, 'the backend is running an old version without this check');
    const body = await res.json().catch(() => ({}));
    assert(res.status === 200 && body.database === 'connected', `database is ${body.database || 'unknown'} (HTTP ${res.status})`);
  },

  'Website may call the API (CORS)': async () => {
    const res = await request(`${API}/api/health`, { headers: { Origin: WEB } });
    const allowed = res.headers.get('access-control-allow-origin');
    assert(allowed === WEB, `CLIENT_URL on the backend does not allow ${WEB}`);
  },

  'Google sign-in configured': async () => {
    const res = await request(`${API}/api/auth/google`);
    const location = res.headers.get('location') || '';
    assert(res.status === 302 && location.startsWith('https://accounts.google.com/'), `returned HTTP ${res.status}`);
    const callback = new URL(location).searchParams.get('redirect_uri');
    assert(callback === `${API}/api/auth/google/callback`, `Google would return users to ${callback}`);
  },

  'Protected data needs a login': async () => {
    const res = await request(`${API}/api/users/dashboard`);
    assert(res.status === 401, `returned HTTP ${res.status} instead of 401`);
    if ('stack' in await res.json()) {
      warnings.push('The backend shows internal error details. Set NODE_ENV=production on Render.');
    }
  },

  'Live interview socket': async () => {
    const res = await request(`${API}/socket.io/?EIO=4&transport=polling`);
    assert(res.status === 200 && (await res.text()).startsWith('0{'), `returned HTTP ${res.status}`);
  },
};

const waitForDeploy = async () => {
  const deadline = Date.now() + DEPLOY_WAIT_MS;
  let commit;
  while (Date.now() < deadline) {
    try {
      commit = (await (await request(`${API}/api/health/ready`)).json()).commit;
      if (commit === EXPECT_COMMIT) return;
    } catch { /* restarting */ }
    await sleep(RETRY_DELAY_MS);
  }
  throw new Error(`still running ${commit?.slice(0, 7) || 'an unknown version'} after 15 minutes, expected ${EXPECT_COMMIT.slice(0, 7)}`);
};

// A single dropped request is not an outage.
const run = async (name, check, attempts) => {
  for (let attempt = 1; ; attempt += 1) {
    try {
      await check();
      return { name, ok: true };
    } catch (err) {
      const error = err.cause?.code ? `${err.message} (${err.cause.code})` : err.message;
      if (attempt >= attempts) return { name, ok: false, error };
      await sleep(RETRY_DELAY_MS);
    }
  }
};

const results = [];
if (EXPECT_COMMIT) results.push(await run('New backend version deployed', waitForDeploy, 1));
results.push(...await Promise.all(Object.entries(checks).map(([name, check]) => run(name, check, ATTEMPTS))));

const report = [
  `Website: ${WEB}`,
  `API: ${API}`,
  '',
  '| Check | Result |',
  '| --- | --- |',
  ...results.map((r) => `| ${r.name} | ${r.ok ? '✅ Works' : `❌ ${r.error.replace(/\|/g, '/')}`} |`),
  ...[...new Set(warnings)].map((w) => `\n⚠️ ${w}`),
  '',
].join('\n');

console.log(report);
if (process.env.GITHUB_ACTIONS) {
  writeFileSync('report.md', report);
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, report);
  warnings.forEach((w) => console.log(`::warning::${w}`));
}
process.exitCode = results.every((r) => r.ok) ? 0 : 1;
