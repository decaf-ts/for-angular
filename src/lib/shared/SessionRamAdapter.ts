/**
 * @module lib/shared/SessionRamAdapter
 * @description In-memory adapter flavour with opt-in localStorage write-through persistence.
 * @summary Provides {@link SessionRamAdapter}, a thin {@link RamAdapter}
 * extension registered under the `session` alias that hydrates its RAM tables
 * from a localStorage entry on first access and persists a full snapshot after
 * every successful mutation. Replaces the deleted `NgxSessionAdapter` (which
 * re-implemented querying on raw localStorage) with the standard RAM query
 * pipeline.
 * @link {@link SessionRamAdapter}
 */
import { isDevMode } from '@angular/core';
import { Adapter, SequenceModel, type Sequence, type SequenceOptions } from '@decaf-ts/core';
import { RamAdapter, RamConfig, RamContext, RamStorage, type RamFlags } from '@decaf-ts/core/ram';
import { type ContextualArgs } from '@decaf-ts/core/types/index.mjs';
import { onCreate, onUpdate, type PrimaryKeyType } from '@decaf-ts/db-decorators';
import type { Constructor } from '@decaf-ts/decoration';
import { Model } from '@decaf-ts/decorator-validation';

/**
 * @description localStorage-backed record snapshot format.
 * @summary Serializes one RAM table as an ordered list of `[id, record]`
 * tuples, so `Object.entries` round-trips into `Map` tables on hydration.
 */
type Snapshot = Record<string, [PrimaryKeyType, unknown][]>;

/** Fixed audit identity for in-memory sequence records, which have no user session. */
const SESSION_RAM_AUDIT_ACTOR = 'session-ram';

function setSequenceActor(
  _context: unknown,
  _data: unknown,
  key: PropertyKey,
  model: Record<PropertyKey, unknown>
): void {
  model[key] = SESSION_RAM_AUDIT_ACTOR;
}

const SequencedModel = Model as typeof Model & {
  sequenceFor: (model: Constructor<Model>) => SequenceOptions;
  sequenceName: (model: Constructor<Model>, ...parts: string[]) => string;
  tableName: (model: Constructor<Model>) => string;
};

/**
 * @description Extends {@link RamConfig} with the localStorage key backing the adapter.
 * @summary `dbName` names the localStorage entry the adapter hydrates from at boot
 * and persists to on mutations. Defaults to `for-angular` to stay compatible with the
 * previously shipped (and consumed nowhere) `NgxSessionAdapter` storage format.
 */
export interface SessionRamConfig extends RamConfig {
  dbName?: string;
}

/**
 * @description In-memory adapter with web storage write-through persistence (`localStorage` by default,
 * see {@link SessionRamAdapter.storage}).
 * @summary A thin {@link RamAdapter} extension registered under its own alias
 * (`session`). It hydrates the underlying RAM `Map` storage exactly once, on the
 * first `client` access (RAM storage is memoized by the base `Adapter`), from the
 * localStorage entry named by {@link SessionRamConfig | `conf.dbName`}, and
 * write-through persists the full snapshot after every successful
 * `create` / `update` / `delete` mutation.
 *
 * It deliberately does NOT attempt to re-read localStorage after boot: RAM
 * storage is memoized forever behind the base `Adapter` `client` getter, so
 * localStorage changes originating outside this instance (a second tab, or an
 * external clear) would render inconsistent results and are, by design, not
 * supported. This is an opt-in capability: it is registered under its own
 * `session` alias and is NOT wired into the demo app's boot. No current
 * consumer requires cross-session persistence; if one does, external-write
 * coordination must be designed first.
 *
 * Snapshots are cleartext JSON in localStorage. Never store credentials, tokens,
 * or sensitive personal data through this adapter.
 *
 * Querying comes straight from {@link RamAdapter} (the full RAM statement,
 * paginator, and query API) — nothing about CRUD, transactions, or queries is
 * re-implemented here.
 * @class SessionRamAdapter
 * @category Engine
 * @example
 * ```typescript
 * const adapter = new SessionRamAdapter({ user: 'user', dbName: 'for-angular' });
 * const repo = new (adapter.repository<User>())(User, adapter);
 * ```
 */
export class SessionRamAdapter extends RamAdapter {
  private static backing?: Storage;

  /**
   * @description Web storage that backs every instance, `localStorage` unless replaced.
   * @summary Read on each hydrate and persist, so a consumer that keeps other data next to the snapshot
   * (a session record, for instance) reads `SessionRamAdapter.storage` and stays on the same store.
   * Assign `sessionStorage` before the first repository access to drop the data with the tab; assign
   * `undefined` to go back to `localStorage`. An instance hydrates once, so changing it later does not
   * move data already loaded.
   * @type {Storage}
   */
  static get storage(): Storage {
    return SessionRamAdapter.backing ?? localStorage;
  }

  static set storage(value: Storage | undefined) {
    SessionRamAdapter.backing = value;
  }

  private readonly persistentDbName: string;

  /**
   * @description Constructs the adapter and names its localStorage entry.
   * @summary Delegates CRUD/query wiring to the base {@link RamAdapter};
   * only the storage key (`dbName`, default `for-angular`) is captured here.
   * @param {SessionRamConfig} [conf] - RAM config plus the backing localStorage key
   * @param {string} [alias] - flavour alias to register the adapter under (default `session`)
   */
  constructor(conf: SessionRamConfig = { user: '', dbName: 'for-angular' }, alias: string = 'session') {
    super({ user: conf?.user || SESSION_RAM_AUDIT_ACTOR }, alias);
    this.persistentDbName = conf?.dbName || 'for-angular';
    if (isDevMode()) console.warn('[SessionRamAdapter] localStorage is cleartext; do not store sensitive data.');
    const currentAlias = Adapter.current?.alias;
    Adapter.setCurrent(this.alias);
    try {
      onCreate(setSequenceActor, undefined, { priority: 100 })(SequenceModel.prototype, 'createdBy');
      onUpdate(setSequenceActor, undefined, { priority: 100 })(SequenceModel.prototype, 'updatedBy');
    } finally {
      if (currentAlias) Adapter.setCurrent(currentAlias);
    }
  }

  /** Syncs a model's sequence to the greatest numeric key currently in its table. */
  private async syncSequence(table: string, sequence: Sequence, minimum?: number): Promise<void> {
    const records = this.client.get(table);
    const maxStored = records
      ? Array.from(records.keys())
          .map(Number)
          .filter((value) => Number.isFinite(value))
          .reduce((max, value) => Math.max(max, value), 0)
      : 0;
    const target = Math.max(maxStored, minimum ?? 0);
    if (target > 0) await sequence.ensureAtLeast(target);
  }

  /** Hydrates first, then ensures generated numeric IDs start beyond persisted rows. */
  override async Sequence(options: SequenceOptions, overrides?: Partial<RamFlags>): Promise<Sequence> {
    const sequence = await super.Sequence(options, overrides);
    if (options.type !== Number && options.type !== Number.name && options.type !== 'number') return sequence;
    const table = Array.from(this.client.keys()).find((name) => `${name}_pk` === options.name);
    if (table) await this.syncSequence(table, sequence);
    return sequence;
  }

  /**
   * @description Hydrates RAM storage from localStorage once.
   * @summary Called by the base `Adapter` on the first `client` access; the
   * resulting `Map` is memoized for the adapter's lifetime, so this runs at
   * most once per instance. Missing or unreadable entries hydrate as empty
   * RAM storage rather than failing boot.
   * @return {RamStorage} The hydrated in-memory storage
   */
  protected override getClient(): RamStorage {
    const client: RamStorage = new Map();
    const raw = SessionRamAdapter.storage.getItem(this.persistentDbName);
    if (!raw) return client;
    const snapshot = JSON.parse(raw) as Snapshot;
    for (const [table, records] of Object.entries(snapshot)) client.set(table, new Map(records));
    return client;
  }

  /**
   * @description Persists the full current storage snapshot to localStorage.
   * @summary Serialization is write-through on successful mutations only; it
   * never writes on reads, so hydration-once semantics stay consistent.
   * @return {void}
   */
  private persistToStorage(): void {
    const snapshot: Snapshot = {};
    for (const [table, records] of this.client.entries()) snapshot[table] = Array.from(records.entries());
    SessionRamAdapter.storage.setItem(this.persistentDbName, JSON.stringify(snapshot));
  }

  /**
   * @description Creates a record, then write-through persists the snapshot.
   * @summary Delegates to `super.create` and persists the full storage
   * snapshot to localStorage only when the base mutation succeeds.
   * @param {Constructor<M>} clazz - the model class being persisted
   * @param {PrimaryKeyType} id - the primary key of the record
   * @param {Record<string, unknown>} model - the record payload
   * @param {...ContextualArgs<RamContext>} args - contextual arguments
   * @return {Promise<Record<string, unknown>>} the created record
   */
  override async create<M extends Model>(
    clazz: Constructor<M>,
    id: PrimaryKeyType,
    model: Record<string, unknown>,
    ...args: ContextualArgs<RamContext>
  ): Promise<Record<string, unknown>> {
    const hasCreatedAt = Model.isPropertyModel(model as unknown as Model, 'createdAt');
    if (hasCreatedAt) {
      model = Object.assign(model, { createdAt: new Date() });
    }
    const result = await super.create<M>(clazz, id, model, ...args);
    if (typeof id === 'number' && Number.isFinite(id)) {
      const sequenceOptions = SequencedModel.sequenceFor(clazz);
      if (sequenceOptions.generated && (sequenceOptions.type === Number || sequenceOptions.type === Number.name)) {
        const name = sequenceOptions.name || SequencedModel.sequenceName(clazz, 'pk');
        const sequence = await super.Sequence({ ...sequenceOptions, name });
        await this.syncSequence(SequencedModel.tableName(clazz), sequence, id);
      }
    }
    this.persistToStorage();
    return result;
  }

  /**
   * @description Updates a record, then write-through persists the snapshot.
   * @summary Delegates to `super.update` and persists the full storage
   * snapshot to localStorage only when the base mutation succeeds.
   * @param {Constructor<M>} clazz - the model class being persisted
   * @param {PrimaryKeyType} id - the primary key of the record
   * @param {Record<string, unknown>} model - the record payload
   * @param {...ContextualArgs<RamContext>} args - contextual arguments
   * @return {Promise<Record<string, unknown>>} the updated record
   */
  override async update<M extends Model>(
    clazz: Constructor<M>,
    id: PrimaryKeyType,
    model: Record<string, unknown>,
    ...args: ContextualArgs<RamContext>
  ): Promise<Record<string, unknown>> {
    const hasUpdateAt = Model.isPropertyModel(model as unknown as Model, 'updatedAt');
    if (hasUpdateAt) {
      model = Object.assign(model, { updatedAt: new Date() });
    }
    const result = await super.update<M>(clazz, id, model, ...args);
    this.persistToStorage();
    return result;
  }

  /**
   * @description Deletes a record, then write-through persists the snapshot.
   * @summary Delegates to `super.delete` and persists the full storage
   * snapshot to localStorage only when the base mutation succeeds.
   * @param {Constructor<M>} clazz - the model class being persisted
   * @param {PrimaryKeyType} id - the primary key of the record
   * @param {...ContextualArgs<RamContext>} args - contextual arguments
   * @return {Promise<Record<string, unknown>>} the deleted record
   */
  override async delete<M extends Model>(
    clazz: Constructor<M>,
    id: PrimaryKeyType,
    ...args: ContextualArgs<RamContext>
  ): Promise<Record<string, unknown>> {
    const result = await super.delete<M>(clazz, id, ...args);
    this.persistToStorage();
    return result;
  }
}

/**
 * @description Flavour alias the {@link SessionRamAdapter} registers itself under.
 * @summary Mirrors the constructor's default `alias` argument so consumers
 * can reference the `session` flavour symbolically.
 */
export const SESSION_RAM_FLAVOUR = 'session';
