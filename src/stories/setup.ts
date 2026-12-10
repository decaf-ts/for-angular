import { RamAdapter, RamFlavour } from '@decaf-ts/core/ram';
import { seedRamData } from './ram-seed';

// Side-effect module (imported once per story file that needs repo-backed data): registers the
// volatile RAM flavour and seeds its repositories. Mirrors the upstream `for-angular`
// `stories/setup.ts` — plain `RamAdapter`, no `localStorage` write-through.
try {
  RamAdapter.decoration();
  RamAdapter.setCurrent(RamFlavour);
} catch (e: unknown) {
  console.error(e);
}

void seedRamData();
