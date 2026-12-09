import { readFileSync } from 'node:fs';

const [beforePath, afterPath] = process.argv.slice(2);
if (!beforePath || !afterPath) {
  console.error('Usage: node bin/route-probe-compare.mjs <before.json> <after.json>');
  process.exit(2);
}

const before = JSON.parse(readFileSync(beforePath, 'utf8'));
const after = JSON.parse(readFileSync(afterPath, 'utf8'));
const routes = [...new Set([...Object.keys(before), ...Object.keys(after)])].sort();
let hasDiff = false;

function sameObject(left = {}, right = {}) {
  return (
    JSON.stringify(Object.entries(left).sort(([a], [b]) => a.localeCompare(b))) ===
    JSON.stringify(Object.entries(right).sort(([a], [b]) => a.localeCompare(b)))
  );
}

function sameMultiset(left = [], right = []) {
  const counts = (values) => {
    const result = new Map();
    for (const value of values) result.set(value, (result.get(value) ?? 0) + 1);
    return result;
  };
  const leftCounts = counts(left);
  const rightCounts = counts(right);
  return (
    leftCounts.size === rightCounts.size &&
    [...leftCounts].every(([value, count]) => rightCounts.get(value) === count)
  );
}

for (const route of routes) {
  const differences = [];
  if (!(route in before)) differences.push('missing before');
  if (!(route in after)) differences.push('missing after');
  if (route in before && route in after) {
    if (!sameObject(before[route].tags, after[route].tags)) differences.push('tags');
    if (!sameMultiset(before[route].errors, after[route].errors)) differences.push('errors');
    if (!sameMultiset(before[route].toasts, after[route].toasts)) differences.push('toasts');
  }

  if (differences.length) {
    hasDiff = true;
    console.log(`DIFF ${route}: ${differences.join(', ')}`);
  } else {
    console.log(`OK   ${route}`);
  }
}

process.exitCode = hasDiff ? 1 : 0;
