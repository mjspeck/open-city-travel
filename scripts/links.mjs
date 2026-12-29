// Check that every link in cities.json answers.
import { load } from './validate.mjs';

const links = new Map();
for (const c of load()) {
  const all = [c.url, c.repo, c.travel?.opt_in, ...(c.travel?.arrivals.map((a) => a.link) ?? [])];
  for (const link of all.filter(Boolean)) {
    const page = link.split('#')[0];
    if (!links.has(page)) links.set(page, c.key);
  }
}

async function fetchOnce(url) {
  try {
    const res = await fetch(url, {
      headers: { 'user-agent': 'awesome-open-cities-link-check' },
      signal: AbortSignal.timeout(20000),
    });
    await res.body?.cancel();
    return res.ok ? null : `HTTP ${res.status}`;
  } catch (e) {
    return e.cause?.code ?? e.message;
  }
}

const queue = [...links];
const failed = [];
async function worker() {
  while (queue.length) {
    const [url, key] = queue.shift();
    let problem = await fetchOnce(url);
    if (problem) {
      await new Promise((r) => setTimeout(r, 3000));
      problem = await fetchOnce(url);
    }
    if (problem) failed.push(`${key}: ${url} (${problem})`);
  }
}
await Promise.all(Array.from({ length: 6 }, worker));

if (failed.length) {
  console.error(`${failed.length} of ${links.size} links failed:\n${failed.join('\n')}`);
  process.exit(1);
}
console.log(`All ${links.size} links answered.`);
