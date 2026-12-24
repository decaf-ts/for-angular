import { Adapter, Repository } from '@decaf-ts/core';
import { RamAdapter, RamFlavour } from '@decaf-ts/core/ram';
import { StoryCategoryModel } from './models/StoryCategoryModel';

/**
 * @description Storybook-only seed helper for the plain RAM adapter.
 * @summary Registers a `RamAdapter` under the volatile `ram` flavour and pre-populates the
 * repositories used by repo-driven stories. Mirrors the upstream `for-angular` `stories/seed.ts`:
 * unlike the demo app's `SessionRamAdapter`, nothing is written to `localStorage`, so every page
 * reload starts from the canonical seed. Idempotent per Storybook module session.
 */

let adapter: RamAdapter | undefined;
let seeding: Promise<void> | undefined;

function ensureRamAdapter(): RamAdapter {
  if (!adapter) {
    // Reuse whatever already owns the `ram` flavour (hot reload, test engine, another story
    // bundle); constructing a second instance throws "already registered".
    try {
      adapter = Adapter.get(RamFlavour) as RamAdapter;
    } catch {
      adapter = new RamAdapter();
    }
  }
  RamAdapter.setCurrent(RamFlavour);
  return adapter;
}

async function seedCategories(): Promise<void> {
  const repo = Repository.forModel(StoryCategoryModel);
  const names = [
    'West Coast Vegan',
    'Fast Food',
    'Desserts',
    'Drinks',
    'Seafood',
    'Pasta & Risotto',
    'Salads',
    'Steakhouse',
    'Brunch',
    'Coffee & Tea',
    'Sushi',
    'Tapas',
    'French',
    'Indian',
    'Mexican',
  ];
  const now = new Date();
  // A reused adapter may already hold the records.
  const existing = new Set((await repo.select().execute()).map((category) => category.id));
  for (const [index, name] of names.entries()) {
    if (existing.has(index + 1)) continue;
    await repo.create({
      id: index + 1,
      name,
      sets: 'all',
      description: `${name}: sample menu category for the Storybook seed data.`,
      createdAt: new Date(now.getTime() - (index + 1) * 86400000),
    } as StoryCategoryModel);
  }
}

/**
 * @description Seeds the Storybook RAM repositories with sample models.
 * @summary Idempotent: only seeds once per page session, after ensuring the `ram` flavour adapter
 * is registered. Safe to call from `setup.ts`.
 */
export function seedRamData(): Promise<void> {
  if (!seeding) {
    ensureRamAdapter();
    seeding = seedCategories().catch((e: unknown) => {
      (globalThis as any).__RAM_SEED_ERROR = String(e);
      throw e;
    });
  }
  return seeding;
}
