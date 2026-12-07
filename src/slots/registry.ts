/**
 * @module for-angular/slots/registry
 * @description Framework-neutral implementation of the reusable slot registry.
 * @summary Maintains the declaration ledger and contribution ledger for every
 * slot: registration, priority/order routing, dedupe (shadowing), nested child
 * declarations and theme isolation. The registry has no Angular or DOM
 * dependency; `SlotOutletComponent` binds it to a renderer.
 *
 * @link {@link SlotRegistry}
 */

import { InternalError } from "@decaf-ts/db-decorators";
import type {
  SlotComponent,
  SlotElectContext,
  SlotEntrySnapshot,
  SlotKind,
  SlotNodeSnapshot,
  SlotRegistration,
  SlotScope,
  SlotSelector,
  SlotSpec,
} from "./contract";
import { slotThemeScope } from "./theme";

interface StoredEntry extends SlotEntrySnapshot {
  readonly sequence: number;
}

interface SlotRecord {
  spec: SlotSpec | undefined;
  declaredBy: string | undefined;
  parent: string | undefined;
  declarationEpoch: number;
  entries: StoredEntry[];
  version: number;
  listeners: Set<() => void>;
  declarationListeners: Set<() => void>;
}

const NO_ENTRIES: readonly StoredEntry[] = [];

/**
 * @description Reserved root slot key.
 * @type {string}
 */
export const SLOT_ROOT = "root";

/**
 * @description Shared cell identity for entries that dedupe together.
 * @param {SlotKind} kind - slot kind.
 * @param {SlotEntrySnapshot} entry - candidate entry.
 * @return {string} cell token (single slots use one shared token).
 * @function slotCellOf
 */
function slotCellOf(kind: SlotKind, entry: SlotEntrySnapshot): string {
  switch (kind) {
    case "keyed":
      return `key\u0000${entry.key ?? ""}`;
    case "list":
      return `id\u0000${entry.id ?? ""}`;
    case "hoc":
      return `hoc\u0000${entry.key ?? "*"}\u0000${entry.id ?? ""}`;
    default:
      return "single";
  }
}

/**
 * @description Compare two entries for render order.
 * @summary Priority always sorts ascending. List and hoc entries then refine
 * equal priorities by explicit `order`; everything else keeps registration
 * sequence for ties.
 * @param {SlotKind} kind - slot kind.
 * @param {StoredEntry} left - first entry.
 * @param {StoredEntry} right - second entry.
 * @return {number} comparator result.
 * @function compareEntries
 */
function compareEntries(
  kind: SlotKind,
  left: StoredEntry,
  right: StoredEntry
): number {
  const byPriority = left.priority - right.priority;
  if (byPriority !== 0) return byPriority;
  if (kind === "list" || kind === "hoc") {
    const byOrder = (left.order ?? 0) - (right.order ?? 0);
    if (byOrder !== 0) return byOrder;
  }
  return left.sequence - right.sequence;
}

/**
 * @description Generic slot registry with declaration, routing and lifecycle.
 * @summary One table is the source of truth: a declaration authorizes
 * registration and carries the runtime spec; the entries ledger holds every
 * contribution in render order. Reads are snapshots, writes return disposers.
 * @class SlotRegistry
 * @example
 * const registry = new SlotRegistry();
 * const off = registry.register(
 *   { name: "toolbar.actions", component: SaveButton, order: 10 },
 * );
 * off();
 */
export class SlotRegistry {
  private readonly records = new Map<string, SlotRecord>();
  private readonly mutateListeners = new Set<(key: string) => void>();
  private sequence = 0;

  /**
   * @description Create a registry, pre-declaring the reserved root slot.
   * @param {SlotSpec} [rootSpec] - optional root declaration override.
   */
  constructor(rootSpec: SlotSpec = { kind: "single", scope: "root" }) {
    this.records.set(SLOT_ROOT, this.emptyRecord());
    this.records.get(SLOT_ROOT)!.spec = rootSpec;
  }

  /**
   * @description Declare a slot key.
   * @summary Use for host-owned regions (including the root) that no parent
   * entry declares. Re-declaring an already declared key throws; the returned
   * disposer collapses the declaration and every entry under it.
   * @param {string} key - slot key.
   * @param {SlotSpec} spec - runtime spec.
   * @param {string} [declaredBy] - diagnostic origin.
   * @return {function} declaration disposer.
   */
  declare(key: string, spec: SlotSpec, declaredBy?: string): () => void {
    if (key.length === 0) {
      throw new InternalError("slots: a declaration requires a non-empty key");
    }
    const existing = this.records.get(key);
    if (existing?.spec !== undefined) {
      throw new InternalError(
        `slots: "${key}" is already declared${
          existing.declaredBy ? ` (by ${existing.declaredBy})` : ""
        }`
      );
    }
    const record = existing ?? this.emptyRecord();
    record.spec = spec;
    record.declaredBy = declaredBy;
    record.parent = undefined;
    record.declarationEpoch += 1;
    this.records.set(key, record);
    this.markDirty(key, record);
    this.notifyDeclaration(record);
    let disposed = false;
    return () => {
      if (disposed) return;
      disposed = true;
      this.collapse(key, record);
    };
  }

  /**
   * @description Register a component into a declared slot.
   * @summary Validates the kind-required fields, rejects exact-priority
   * collisions in one dedupe cell, declares the entry's child slots, then
   * inserts the entry in render order. The returned disposer is idempotent and
   * cascades into the entry's declared child slots.
   * @param {SlotRegistration} options - registration options.
   * @return {function} contribution disposer.
   * @throws {InternalError} when the target is undeclared or the kind shape is invalid.
   */
  register(options: SlotRegistration): () => void {
    const record = this.records.get(options.name);
    if (record?.spec === undefined) {
      throw new InternalError(
        `slots: "${options.name}" is not declared; a parent entry's children table or declare() must own it`
      );
    }
    const { spec } = record;
    const priority = options.priority ?? 0;
    const scope = options.scope ?? spec.scope ?? "root";

    this.validateShape(spec.kind, options, priority, record);
    this.validateChildren(options, record);

    const entry: StoredEntry = {
      name: options.name,
      component: options.component,
      priority,
      scope,
      sequence: this.sequence++,
      ...(options.key !== undefined ? { key: options.key } : {}),
      ...(options.id !== undefined ? { id: options.id } : {}),
      ...(options.order !== undefined ? { order: options.order } : {}),
      ...(options.label !== undefined ? { label: options.label } : {}),
      ...(options.theme !== undefined ? { theme: options.theme } : {}),
      ...(options.registrant !== undefined
        ? { registrant: options.registrant }
        : {}),
      ...(options.children !== undefined
        ? { children: options.children }
        : {}),
      ...(options.select !== undefined ? { select: options.select } : {}),
      ...(options.data !== undefined ? { data: options.data } : {}),
    };

    record.entries = [...record.entries, entry].sort((left, right) =>
      compareEntries(spec.kind, left, right)
    );
    this.markDirty(options.name, record);

    if (options.children) {
      for (const childKey of Object.keys(options.children)) {
        const child = this.records.get(childKey) ?? this.emptyRecord();
        child.spec = options.children[childKey];
        child.declaredBy = `an entry in "${options.name}"${
          options.registrant ? ` (${options.registrant})` : ""
        }`;
        child.parent = options.name;
        child.declarationEpoch += 1;
        this.records.set(childKey, child);
      }
      for (const childKey of Object.keys(options.children)) {
        const child = this.records.get(childKey)!;
        this.markDirty(childKey, child);
        this.notifyDeclaration(child);
      }
    }

    let disposed = false;
    return () => {
      if (disposed) return;
      disposed = true;
      if (!record.entries.includes(entry)) return;
      record.entries = record.entries.filter((candidate) => candidate !== entry);
      this.markDirty(options.name, record);
      this.collapseChildren(entry.children);
    };
  }

  /**
   * @description Raw ledger for a key, in render order.
   * @param {string} key - slot key.
   * @return {readonly SlotEntrySnapshot[]} every registered entry.
   */
  entries(key: string): readonly SlotEntrySnapshot[] {
    return this.records.get(key)?.entries ?? NO_ENTRIES;
  }

  /**
   * @description Deduped winners for a key.
   * @summary For every dedupe cell, only the lowest live (non-abdicated)
   * priority entry survives. Chain slots return the raw ledger because
   * election consumes every entry.
   * @param {string} key - slot key.
   * @return {readonly SlotEntrySnapshot[]} winners in render order.
   */
  entriesOfSlot(key: string): readonly SlotEntrySnapshot[] {
    const record = this.records.get(key);
    if (record?.spec === undefined) return NO_ENTRIES;
    if (record.spec.kind === "chain") return record.entries;
    const winners: SlotEntrySnapshot[] = [];
    const seen = new Set<string>();
    for (const entry of record.entries) {
      const cell = slotCellOf(record.spec.kind, entry);
      if (seen.has(cell)) continue;
      seen.add(cell);
      winners.push(entry);
    }
    return winners;
  }

  /**
   * @description Elect the winning entry for a chain slot.
   * @summary Walks entries in render order and returns the first entry whose
   * `select` returns a non-null value.
   * @param {string} key - chain slot key.
   * @param {SlotScope} [scope] - active scope handed to the selectors.
   * @return {Object|undefined} election result.
   */
  electChain(
    key: string,
    scope?: SlotScope
  ): { entry: SlotEntrySnapshot; matched: unknown } | undefined {
    const record = this.records.get(key);
    if (record?.spec === undefined || record.spec.kind !== "chain") {
      return undefined;
    }
    for (const entry of record.entries) {
      if (!entry.select) continue;
      const context: SlotElectContext = {
        name: key,
        entry,
        scope: scope ?? entry.scope,
      };
      const matched = entry.select(context);
      if (matched !== null && matched !== undefined) {
        return { entry, matched };
      }
    }
    return undefined;
  }

  /**
   * @description Read a declared slot spec.
   * @param {string} key - slot key.
   * @return {SlotSpec | undefined} the spec while declared.
   */
  spec(key: string): SlotSpec | undefined {
    return this.records.get(key)?.spec;
  }

  /**
   * @description Whether a retained entry is still registered.
   * @param {SlotEntrySnapshot} entry - previously read entry.
   * @return {boolean} `false` once its registration was disposed.
   */
  isLive(entry: SlotEntrySnapshot): boolean {
    return this.records.get(entry.name)?.entries.includes(entry as StoredEntry)
      ? true
      : false;
  }

  /**
   * @description Nest the live declaration topology.
   * @param {string} [root] - exact slot key to select; omitted returns every root-owned slot.
   * @return {readonly SlotNodeSnapshot[]} nested, cycle-safe snapshots.
   */
  tree(root?: string): readonly SlotNodeSnapshot[] {
    const build = (
      key: string,
      seen: Set<string>
    ): SlotNodeSnapshot | undefined => {
      const record = this.records.get(key);
      if (record?.spec === undefined || seen.has(key)) return undefined;
      const branch = new Set(seen);
      branch.add(key);
      const children: SlotNodeSnapshot[] = [];
      for (const [candidateKey, candidate] of this.records) {
        if (candidate.spec === undefined || candidate.parent !== key) continue;
        const node = build(candidateKey, branch);
        if (node) children.push(node);
      }
      return {
        name: key,
        kind: record.spec.kind,
        scope: record.spec.scope ?? "root",
        ...(record.declaredBy !== undefined
          ? { declaredBy: record.declaredBy }
          : {}),
        entries: [...record.entries],
        active: [...this.entriesOfSlot(key)],
        children,
      };
    };
    if (root !== undefined) {
      const node = build(root, new Set());
      return node ? [node] : [];
    }
    const nodes: SlotNodeSnapshot[] = [];
    for (const [key, record] of this.records) {
      if (record.spec === undefined || record.parent !== undefined) continue;
      const node = build(key, new Set());
      if (node) nodes.push(node);
    }
    return nodes;
  }

  /**
   * @description Monotonic version for change detection.
   * @param {string} key - slot key.
   * @return {number} current version (`0` for untouched keys).
   */
  getVersion(key: string): number {
    return this.records.get(key)?.version ?? 0;
  }

  /**
   * @description Monotonic declaration lifetime epoch for a key.
   * @param {string} key - slot key.
   * @return {number} epoch that advances only on declaration/collapse.
   */
  declarationEpoch(key: string): number {
    return this.records.get(key)?.declarationEpoch ?? 0;
  }

  /**
   * @description Subscribe to registration changes for a key.
   * @param {string} key - slot key.
   * @param {function} listener - change callback.
   * @return {function} unsubscribe.
   */
  subscribe(key: string, listener: () => void): () => void {
    const record = this.records.get(key) ?? this.emptyRecord();
    this.records.set(key, record);
    record.listeners.add(listener);
    return () => {
      record.listeners.delete(listener);
    };
  }

  /**
   * @description Subscribe to declaration lifetime boundaries for a key.
   * @param {string} key - slot key.
   * @param {function} listener - declaration/collapse callback.
   * @return {function} unsubscribe.
   */
  subscribeDeclaration(key: string, listener: () => void): () => void {
    const record = this.records.get(key) ?? this.emptyRecord();
    this.records.set(key, record);
    record.declarationListeners.add(listener);
    return () => {
      record.declarationListeners.delete(listener);
    };
  }

  /**
   * @description Observe every mutation (used by renderer bridges).
   * @param {function} listener - mutation callback.
   * @return {function} unsubscribe.
   */
  onMutate(listener: (key: string) => void): () => void {
    this.mutateListeners.add(listener);
    return () => {
      this.mutateListeners.delete(listener);
    };
  }

  private validateShape(
    kind: SlotKind,
    options: SlotRegistration,
    priority: number,
    record: SlotRecord
  ): void {
    switch (kind) {
      case "single": {
        const occupant = record.entries.find(
          (entry) => entry.priority === priority
        );
        if (occupant) {
          throw new InternalError(
            `slots: single slot "${options.name}" already has a registration at priority ${priority}; register at a different priority to shadow it`
          );
        }
        break;
      }
      case "keyed": {
        if (options.key === undefined) {
          throw new InternalError(
            `slots: keyed slot "${options.name}" requires options.key`
          );
        }
        const occupant = record.entries.find(
          (entry) =>
            entry.key === options.key && entry.priority === priority
        );
        if (occupant) {
          throw new InternalError(
            `slots: keyed slot "${options.name}" already has an entry for key "${options.key}" at priority ${priority}`
          );
        }
        break;
      }
      case "list": {
        if (options.id === undefined) {
          throw new InternalError(
            `slots: list slot "${options.name}" requires options.id`
          );
        }
        const occupant = record.entries.find(
          (entry) => entry.id === options.id && entry.priority === priority
        );
        if (occupant) {
          throw new InternalError(
            `slots: list slot "${options.name}" already has an entry with id "${options.id}" at priority ${priority}`
          );
        }
        break;
      }
      case "hoc": {
        if (options.id === undefined) {
          throw new InternalError(
            `slots: hoc slot "${options.name}" requires options.id`
          );
        }
        const occupant = record.entries.find(
          (entry) =>
            entry.id === options.id &&
            entry.key === options.key &&
            entry.priority === priority
        );
        if (occupant) {
          throw new InternalError(
            `slots: hoc slot "${options.name}" already has an entry with id "${options.id}" at priority ${priority}`
          );
        }
        break;
      }
      case "chain": {
        if (options.select === undefined) {
          throw new InternalError(
            `slots: chain slot "${options.name}" requires options.select`
          );
        }
        break;
      }
    }
  }

  private validateChildren(
    options: SlotRegistration,
    parent: SlotRecord
  ): void {
    if (!options.children) return;
    for (const childKey of Object.keys(options.children)) {
      if (childKey === options.name || childKey === SLOT_ROOT) {
        throw new InternalError(
          `slots: "${options.name}" cannot declare reserved or self child "${childKey}"`
        );
      }
      const existing = this.records.get(childKey);
      if (existing?.spec !== undefined) {
        throw new InternalError(
          `slots: child slot "${childKey}" is already declared${
            existing.declaredBy ? ` by ${existing.declaredBy}` : ""
          }`
        );
      }
      if (parent.spec === undefined) {
        throw new InternalError(
          `slots: cannot declare children from an undeclared slot "${options.name}"`
        );
      }
    }
  }

  private collapse(key: string, record: SlotRecord): void {
    const doomed = record.entries;
    record.spec = undefined;
    record.declaredBy = undefined;
    record.parent = undefined;
    record.entries = [];
    record.declarationEpoch += 1;
    this.markDirty(key, record);
    this.notifyDeclaration(record);
    for (const entry of doomed) this.collapseChildren(entry.children);
  }

  private collapseChildren(
    children: Readonly<Record<string, SlotSpec>> | undefined
  ): void {
    if (!children) return;
    for (const childKey of Object.keys(children)) {
      const child = this.records.get(childKey);
      if (child?.spec === undefined) continue;
      this.collapse(childKey, child);
    }
  }

  private markDirty(key: string, record: SlotRecord): void {
    record.version += 1;
    for (const listener of [...this.mutateListeners]) listener(key);
    for (const listener of [...record.listeners]) listener();
  }

  private notifyDeclaration(record: SlotRecord): void {
    for (const listener of [...record.declarationListeners]) listener();
  }

  private emptyRecord(): SlotRecord {
    return {
      spec: undefined,
      declaredBy: undefined,
      parent: undefined,
      declarationEpoch: 0,
      entries: [],
      version: 0,
      listeners: new Set<() => void>(),
      declarationListeners: new Set<() => void>(),
    };
  }
}

/**
 * @description Convenience predicate for a normalized theme pair.
 * @param {SlotScope} [scope] - entry scope.
 * @param {string} [theme] - entry theme.
 * @return {Object} normalized pair.
 * @function normalizeSlotTheme
 */
export function normalizeSlotTheme(
  scope?: SlotScope,
  theme?: string
): { scope: SlotScope; theme: string } {
  return slotThemeScope(scope, theme);
}

export type { SlotComponent, SlotSelector };
