#!/usr/bin/env node
/**
 * Fails when a link in the published content stops resolving.
 *
 * Scans the files that carry outward-facing URLs (README, page head, robots
 * directives and the typed content module) so a dead project link or a renamed
 * repository is caught by CI instead of by a recruiter.
 *
 * Two groups are deliberately not judged by status code:
 *   - hosts that answer bots with 403/999, where a code proves nothing;
 *   - the site's own origin, whose paths only exist after a deploy.
 */
import { readFile } from 'node:fs/promises';
import process from 'node:process';
import { setTimeout as sleep } from 'node:timers/promises';

const FILES = ['README.md', 'index.html', 'public/robots.txt', 'src/config/portfolioData.ts'];

/** Bot-hostile hosts: these must be checked by a human, not by a script. */
const MANUAL_HOSTS = new Set([
  'codeforces.com',
  'leetcode.com',
  'linkedin.com',
  'www.linkedin.com',
]);

/** The production origin: its deeper paths only resolve once a deploy lands. */
const SELF_ORIGINS = ['https://lokesh-portfolio-one-green.vercel.app'];

const LINK_PATTERN = /https?:\/\/[^\s"'<>)\]]+/g;
const USER_AGENT = 'lokesh-portfolio-link-check (+https://github.com/Luffy777-max)';
const TIMEOUT_MS = 20_000;
const CONCURRENCY = 5;
const RETRY_DELAY_MS = 3_000;

const collectLinks = async () => {
  const links = new Set();

  for (const file of FILES) {
    const text = await readFile(file, 'utf8');
    // Trailing punctuation belongs to the surrounding prose, not to the URL.
    for (const match of text.matchAll(LINK_PATTERN)) {
      const url = match[0].replace(/[.,;:!?]+$/, '');
      if (SELF_ORIGINS.some((origin) => url.startsWith(origin))) continue;
      links.add(url);
    }
  }

  return [...links].sort();
};

const request = (url, method) =>
  fetch(url, {
    method,
    redirect: 'follow',
    headers: { 'user-agent': USER_AGENT, accept: '*/*' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

const probe = async (url) => {
  try {
    let response = await request(url, 'HEAD');
    // Some servers refuse HEAD outright; retry once with a real request.
    if (response.status >= 400) response = await request(url, 'GET');

    return {
      ok: response.status < 400,
      detail: String(response.status),
      transient: response.status >= 500,
    };
  } catch (error) {
    return { ok: false, detail: error?.message ?? String(error), transient: true };
  }
};

const checkLink = async (url) => {
  const { hostname } = new URL(url);
  if (MANUAL_HOSTS.has(hostname)) {
    return { url, verdict: 'manual', detail: 'blocks automated clients' };
  }

  let result = await probe(url);
  // A dropped connection or a 5xx is usually a blip on the far side, so ask
  // once more before failing the build. A 404 is a real answer and is not retried.
  if (!result.ok && result.transient) {
    await sleep(RETRY_DELAY_MS);
    result = await probe(url);
  }

  return { url, verdict: result.ok ? 'ok' : 'failed', detail: result.detail };
};

const checkAll = async (urls) => {
  const results = [];
  for (let i = 0; i < urls.length; i += CONCURRENCY) {
    results.push(...(await Promise.all(urls.slice(i, i + CONCURRENCY).map(checkLink))));
  }
  return results;
};

const urls = await collectLinks();
if (urls.length === 0) {
  console.error('No links found — the scan list is probably out of date.');
  process.exit(1);
}

const results = await checkAll(urls);
const failed = results.filter((result) => result.verdict === 'failed');
const manual = results.filter((result) => result.verdict === 'manual');

for (const result of results) {
  if (result.verdict === 'failed') console.error(`FAIL  ${result.url} (${result.detail})`);
}

console.log(
  `Checked ${results.length} links: ${results.length - failed.length - manual.length} ok, ` +
    `${manual.length} to verify by hand, ${failed.length} failed.`,
);

if (manual.length > 0) {
  console.log('Verify by hand (these hosts reject automated clients):');
  for (const result of manual) console.log(`  ${result.url}`);
}

process.exit(failed.length > 0 ? 1 : 0);
