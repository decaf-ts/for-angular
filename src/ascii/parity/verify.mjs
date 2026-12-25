#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { collectPort, readFixtures, compareToFixtures } from './generate.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ASCII_DIR = resolve(HERE, '..');

export async function verify() {
  const fixtures = readFixtures();
  const baseline = JSON.parse(readFileSync(join(ASCII_DIR, 'upstream-baseline.json'), 'utf8'));
  if (fixtures.provenance.commit !== baseline.commit) {
    throw new Error(`fixture commit ${fixtures.provenance.commit} != baseline commit ${baseline.commit}`);
  }
  if (fixtures.provenance.version !== baseline.version) {
    throw new Error(`fixture version ${fixtures.provenance.version} != baseline version ${baseline.version}`);
  }
  const actual = await collectPort();
  compareToFixtures(fixtures, actual);
  const pieces = Object.keys(actual.piecesT0.pieces).length;
  const frames = Object.values(actual.animated.pieces).reduce((sum, p) => sum + p.frames.length, 0);
  const traces = Object.keys(actual.canvasTrace.cases).length;
  const counts = fixtures.provenance.counts;
  if (pieces !== counts.loadEntries || pieces !== counts.pieceFiles) {
    throw new Error(`fixture counts ${JSON.stringify(counts)} do not match ${pieces} pieces`);
  }
  if (actual.counts.canvasPieces !== counts.canvasPieces) {
    throw new Error(`fixture canvasPieces ${counts.canvasPieces} != ${actual.counts.canvasPieces}`);
  }
  return { pieces, frames, traces };
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  const result = await verify();
  console.log(
    `parity verify: OK (${result.pieces} pieces, ${result.frames} animated frames, ${result.traces} canvas traces)`
  );
}
