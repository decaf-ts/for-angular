import { Context, createdBy, pk, Repository, SequenceModel, updatedBy } from '@decaf-ts/core';
import { Model, model, type type ModelArg } from '@decaf-ts/decorator-validation';
import type { RamFlags } from '@decaf-ts/core/ram';
import type { SessionRamAdapter as SessionRamAdapterType } from './SessionRamAdapter';

let SessionRamAdapter: typeof SessionRamAdapterType;

class StoredRecord extends Model {
  constructor() {
    super();
  }
}

class SequencedRecord extends Model {
  id!: number;
  name!: string;

  constructor(args: ModelArg<SequencedRecord> = {}) {
    super(args);
  }
}

pk({ type: Number })(SequencedRecord.prototype, 'id');
model()(SequencedRecord);
createdBy()(SequenceModel.prototype, 'createdBy');
updatedBy()(SequenceModel.prototype, 'updatedBy');

class FakeStorage implements Storage {
  private readonly entries = new Map<string, string>();

  get length(): number {
    return this.entries.size;
  }

  clear(): void {
    this.entries.clear();
  }

  getItem(key: string): string | null {
    return this.entries.get(key) ?? null;
  }

  key(index: number): string | null {
    return Array.from(this.entries.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.entries.delete(key);
  }

  setItem(key: string, value: string): void {
    this.entries.set(key, value);
  }
}

describe('SessionRamAdapter', () => {
  let storage: FakeStorage;
  let localStorageDescriptor: PropertyDescriptor | undefined;

  beforeAll(async () => {
    ({ SessionRamAdapter } = await import('./SessionRamAdapter'));
  });

  beforeEach(() => {
    storage = new FakeStorage();
    localStorageDescriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', { configurable: true, value: storage });
  });

  afterEach(() => {
    if (localStorageDescriptor) Object.defineProperty(window, 'localStorage', localStorageDescriptor);
  });

  it('hydrates RAM storage from its localStorage snapshot on first access', () => {
    storage.setItem('session-test', JSON.stringify({ StoredRecord: [['one', { label: 'Saved' }]] }));
    const adapter = new SessionRamAdapter({ user: '', dbName: 'session-test' }, 'session-hydration');

    expect(storage.getItem('session-test')).toContain('StoredRecord');
    expect(adapter.client.get('StoredRecord')?.get('one')).toEqual({ label: 'Saved' });
  });

  it('writes a full snapshot after a successful mutation', async () => {
    const adapter = new SessionRamAdapter({ user: '', dbName: 'session-test' }, 'session-write-through');

    await adapter.create(StoredRecord, 'one', { label: 'Created' }, new Context<RamFlags>());

    expect(storage.getItem('session-test')).toBe(JSON.stringify({ StoredRecord: [['one', { label: 'Created' }]] }));
  });

  it('reads and writes the store assigned to SessionRamAdapter.storage, and falls back to localStorage', async () => {
    const other = new FakeStorage();
    other.setItem('session-test', JSON.stringify({ StoredRecord: [['one', { label: 'Other' }]] }));
    SessionRamAdapter.storage = other;
    try {
      const adapter = new SessionRamAdapter({ user: '', dbName: 'session-test' }, 'session-custom-storage');
      expect(adapter.client.get('StoredRecord')?.get('one')).toEqual({ label: 'Other' });

      await adapter.create(StoredRecord, 'two', { label: 'Created' }, new Context<RamFlags>());

      expect(other.getItem('session-test')).toContain('Created');
      expect(storage.getItem('session-test')).toBeNull();
    } finally {
      SessionRamAdapter.storage = undefined;
    }
    expect(SessionRamAdapter.storage).toBe(storage);
  });

  it('hydrates a missing snapshot as empty RAM storage', () => {
    const missingAdapter = new SessionRamAdapter({ user: '', dbName: 'missing' }, 'session-missing');

    expect(missingAdapter.client.size).toBe(0);
  });

  it('syncs generated numeric pks after explicit creates and storage reload', async () => {
    const adapter = new SessionRamAdapter({ user: 'sequence-user', dbName: 'sequence-probe' }, 'sequence-probe');
    const repo = Repository.forModel(SequencedRecord, adapter.alias);

    await repo.create(new SequencedRecord({ id: 1, name: 'seed 1' }));
    await repo.create(new SequencedRecord({ id: 2, name: 'seed 2' }));
    await repo.create(new SequencedRecord({ id: 3, name: 'seed 3' }));

    const fourth = await repo.create(new SequencedRecord({ name: 'generated 4' }));
    const fifth = await repo.create(new SequencedRecord({ name: 'generated 5' }));
    expect(fourth.id).toBe(4);
    expect(fifth.id).toBe(5);

    const snapshot = JSON.parse(storage.getItem('sequence-probe') || '{}') as Record<string, unknown>;
    delete snapshot['??sequence'];
    storage.setItem('sequence-probe', JSON.stringify(snapshot));
    const reloaded = new SessionRamAdapter(
      { user: 'sequence-user', dbName: 'sequence-probe' },
      'sequence-probe-reload'
    );
    const reloadedRepo = Repository.forModel(SequencedRecord, reloaded.alias);
    const sixth = await reloadedRepo.create(new SequencedRecord({ name: 'generated 6' }));
    expect(sixth.id).toBe(6);

    const context = new Context<RamFlags>();
    await reloaded.update(SequencedRecord, 6, { id: 6, name: 'updated 6' }, context);
    await reloaded.delete(SequencedRecord, 6, context);
    const seventh = await reloadedRepo.create(new SequencedRecord({ name: 'generated 7' }));
    expect(seventh.id).toBe(7);

    const sequenceTable = reloaded.client.get('??sequence');
    const sequenceRecord =
      sequenceTable && Array.from(sequenceTable.values()).find((value) => value.id === 'SequencedRecord_pk');
    expect(sequenceRecord).toMatchObject({ createdBy: 'session-ram', updatedBy: 'session-ram' });
  });
});
