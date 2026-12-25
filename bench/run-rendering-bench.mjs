#!/usr/bin/env node
/**
 * Opt-in Angular rendering benchmark runner (SAA-5403 / P1-9b).
 *
 * Runs only the benchmark file through the Angular unit-test builder so the
 * default test suite and CI stay untouched. The test emits a JSON payload on
 * stdout; this wrapper snapshots it to the baseline fixture (--update) or
 * enforces ratio-based budgets against the snapshot (--check), and records
 * the built engine bundle size budget.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = new Set(process.argv.slice(2));
const updateBaseline = args.has("--update");
const checkBaseline = args.has("--check");
const baselinePath = path.join(
  root,
  "tests",
  "fixtures",
  "bench",
  "rendering-baseline.json"
);

const ngBin = path.join(
  root,
  "node_modules",
  ".bin",
  process.platform === "win32" ? "ng.cmd" : "ng"
);
const useLocalNg = existsSync(ngBin);
const command = useLocalNg ? ngBin : "npx";
const commandArgs = [
  ...(useLocalNg ? [] : ["ng"]),
  "test",
  "for-angular-app",
  "--watch=false",
  "--include=../tests/bench/ngx-rendering.bench.ts",
];

const run = spawnSync(command, commandArgs, {
  cwd: root,
  encoding: "utf8",
  maxBuffer: 128 * 1024 * 1024,
});

const output = `${run.stdout || ""}\n${run.stderr || ""}`;
const marker = "RENDERING_BENCH_RESULT ";
const markerIndex = output.lastIndexOf(marker);
if (run.status !== 0 || markerIndex === -1) {
  process.stdout.write(run.stdout || "");
  process.stderr.write(run.stderr || "");
  if (markerIndex === -1) {
    console.error("rendering benchmark did not emit RENDERING_BENCH_RESULT");
  }
  process.exit(run.status && run.status !== 0 ? run.status : 1);
}

const line = output
  .slice(markerIndex + marker.length)
  .split("\n")[0]
  .trim();
const payload = JSON.parse(line);

const bundlePath = path.join(
  root,
  "dist",
  "lib",
  "fesm2022",
  "decaf-ts-for-angular.mjs"
);
if (existsSync(bundlePath)) {
  const bytes = statSync(bundlePath).size;
  payload.bundleSizes = {
    "dist/lib/fesm2022/decaf-ts-for-angular.mjs": {
      bytes,
      gzipBytes: gzipSync(readFileSync(bundlePath), { level: 9 }).length,
    },
  };
}

if (updateBaseline) {
  writeFileSync(baselinePath, `${JSON.stringify(payload, null, 2)}\n`);
  console.log(`updated baseline ${path.relative(root, baselinePath)}`);
}

if (checkBaseline) {
  if (!existsSync(baselinePath)) {
    console.error(
      `missing baseline ${path.relative(root, baselinePath)}; run bench:rendering:update`
    );
    process.exit(1);
  }
  const baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
  const budgets = baseline.budgets || payload.budgets;
  const failures = [];
  for (const [key, current] of Object.entries(payload.workloads || {})) {
    const reference = baseline.workloads?.[key];
    if (!reference || current.p50Ms <= 0 || reference.p50Ms <= 0) continue;
    const ratio = current.p50Ms / reference.p50Ms;
    if (ratio > budgets.latencyRegressionRatio) {
      failures.push(
        `${key}: p50 ${current.p50Ms}ms is ${ratio.toFixed(2)}x baseline ${reference.p50Ms}ms (limit ${budgets.latencyRegressionRatio}x)`
      );
    }
  }
  for (const [artifact, size] of Object.entries(payload.bundleSizes || {})) {
    const reference = baseline.bundleSizes?.[artifact];
    if (!reference) continue;
    const ratio = size.bytes / reference.bytes;
    if (ratio > budgets.bundleGrowthRatio) {
      failures.push(
        `${artifact}: ${size.bytes} bytes is ${ratio.toFixed(3)}x baseline ${reference.bytes} (limit ${budgets.bundleGrowthRatio}x)`
      );
    }
  }
  if (baseline.deterministicIds?.withPk && !payload.deterministicIds?.withPk) {
    failures.push("deterministicIds.withPk regressed from true to false");
  }
  if (failures.length) {
    console.error("rendering benchmark regression check failed:");
    for (const failure of failures) console.error(` - ${failure}`);
    process.exit(1);
  }
  console.log(
    `rendering benchmark check passed (${Object.keys(payload.workloads).length} workloads, ${Object.keys(payload.bundleSizes || {}).length} bundles)`
  );
}

console.log(
  JSON.stringify(
    {
      module: payload.module,
      engine: payload.engine,
      selfChecks: payload.selfChecks,
      deterministicIds: payload.deterministicIds,
      ratios: payload.ratios,
      workloads: Object.fromEntries(
        Object.entries(payload.workloads).map(([key, value]) => [
          key,
          { p50Ms: value.p50Ms, p95Ms: value.p95Ms, opsPerSec: value.opsPerSec },
        ])
      ),
      bundleSizes: payload.bundleSizes || {},
    },
    null,
    2
  )
);
