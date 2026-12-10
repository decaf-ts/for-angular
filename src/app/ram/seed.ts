/**
 * @module app/repositories/seed
 * @description In-memory database seeding helper for SessionRamAdapter.
 * @summary Populates canonical seed data for CategoryModel in the SessionRamAdapter database.
 * Designed to run idempotently on application bootstrap or test setup.
 */
import { Adapter, Repository } from '@decaf-ts/core';
import { PrimaryKeyType } from '@decaf-ts/db-decorators';
import { Model, ModelConstructor } from '@decaf-ts/decorator-validation';
import { SESSION_RAM_FLAVOUR, SessionRamAdapter } from '../../lib/shared/SessionRamAdapter';
import { DecafFakerRepository } from '../../lib/utils/DecafFakerRepository';
import { CATEGORY_PERIOD_OPTIONS, CategoryModel } from '../models/CategoryModel';
import { ListOnlyModel } from '../models/ListOnlyModel';

let adapter: SessionRamAdapter | undefined;

/**
 * @description Ensures a SessionRamAdapter instance is created and set as current.
 * @summary The app never uses `RamAdapter` directly: the session flavour adds localStorage
 * write-through on top of the same RAM query pipeline.
 * @return {SessionRamAdapter} The active SessionRamAdapter instance.
 */
export function ensureRamAdapter(): SessionRamAdapter {
  try {
    adapter = Adapter.get(SESSION_RAM_FLAVOUR) as SessionRamAdapter;
  } catch {
    // Not registered yet
  }
  if (!adapter) {
    try {
      adapter = new SessionRamAdapter();
    } catch {
      try {
        adapter = Adapter.get(SESSION_RAM_FLAVOUR) as SessionRamAdapter;
      } catch {
        adapter = undefined;
      }
    }
  }
  Adapter.setCurrent(SESSION_RAM_FLAVOUR);
  return adapter as SessionRamAdapter;
}

const models: ModelConstructor<Model>[] = [CategoryModel, ListOnlyModel];

export async function seedRamData(reset = false): Promise<void> {
  for (const model of models) {
    ensureRamAdapter();
    const repo = Repository.forModel(model);
    const existing = await repo.select().execute();
    const pk = Model.pk(model);

    if (reset) {
      for (const item of existing) {
        if (item[pk] !== undefined) {
          await repo.delete(item[pk] as unknown as PrimaryKeyType);
        }
      }
    }

    const currentRecords = reset ? [] : existing;
    if (model === CategoryModel && !reset) {
      for (const record of existing as CategoryModel[]) {
        if (!CATEGORY_PERIOD_OPTIONS.some((option) => option.value === record.sets)) {
          await repo.update(new CategoryModel({ ...record, sets: CATEGORY_PERIOD_OPTIONS[0].value }));
        }
      }
    }
    const data = DecafFakerRepository.generateData(model, 6);
    if (model === CategoryModel) {
      for (const category of data as CategoryModel[]) {
        category.sets = CATEGORY_PERIOD_OPTIONS[0].value;
      }
    }
    console.log(data);
    for (const seed of data.slice(currentRecords.length)) {
      await repo.create(seed);
    }
  }
}
