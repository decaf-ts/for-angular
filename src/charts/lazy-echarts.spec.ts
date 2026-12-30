/**
 * @module charts/lazy-echarts.spec
 * @summary `echarts` is an optional peer of the charts entry (TICKET-24-12-2026-04): an application
 * that only uses the Apex components must build without it, so production sources may load it only
 * through `import()`. Type imports are allowed.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { expect, it } from 'vitest';

const CHARTS_DIR = path.join(process.cwd(), 'src/charts');

/** Matches `import ... from 'echarts…'`, `export ... from` and side-effect imports, except `import type`. */
const STATIC_ECHARTS_IMPORT = /^\s*(?:import|export)(?!\s+type\b)(?:[^;'"]*?\bfrom)?\s*['"]echarts(?:\/[^'"]*)?['"]/m;

it('imports echarts statically in no production source of the charts entry', () => {
  const sources = fs
    .readdirSync(CHARTS_DIR, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.ts') && !/\.(spec|stories)\.ts$/.test(file));
  expect(sources.length).toBeGreaterThan(10);

  const offenders = sources.filter((file) =>
    STATIC_ECHARTS_IMPORT.test(fs.readFileSync(path.join(CHARTS_DIR, file), 'utf8'))
  );

  expect(offenders).toEqual([]);
});
