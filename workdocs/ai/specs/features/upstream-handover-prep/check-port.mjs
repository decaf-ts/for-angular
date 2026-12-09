// Proof helper for checks C1/C2: every upstream path is present here or recorded in port-map.md.
import { readFileSync, existsSync } from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const map = existsSync(dir + 'port-map.md') ? readFileSync(dir + 'port-map.md', 'utf8') : '';
const mode = process.argv[2];
const list = readFileSync(dir + (mode === 'new' ? 'new-upstream.txt' : 'shared-changed.txt'), 'utf8').split('\n').filter(Boolean);
const re = /\|\s*`([^`]+)`\s*\|\s*(applied|superseded|dropped|ported)\b/g;
const mapped = new Set([...map.matchAll(re)].map((m) => m[1]));
const missing = list.filter((p) => (mode === 'new' ? !existsSync(p) && !mapped.has(p) : !mapped.has(p)));
if (missing.length) { console.error(`missing ${missing.length}:\n` + missing.join('\n')); process.exit(1); }
console.log(`ok ${list.length}`);
