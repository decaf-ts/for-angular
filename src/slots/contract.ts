/**
 * @module for-angular/slots/contract
 * @description Framework-neutral contracts for the reusable UI slot registry.
 * @summary Declares the slot kinds, declarations, registrations and snapshot
 * shapes shared by the pure registry and the Angular outlet. The contracts are
 * deliberately free of Angular imports so registration can happen during
 * bootstrapping, inside plugins, or in unit tests without a renderer.
 *
 * @link {@link SlotRegistry}
 */

/**
 * @description Composition shape of a slot.
 * @summary Five kinds cover the supported composition models:
 * - `single` renders one occupant (the lowest live priority);
 * - `keyed` dispatches by an explicit `key`;
 * - `list` renders ordered entries (deduped by `id`);
 * - `chain` lets entries elect themselves through a `select` predicate;
 * - `hoc` nests layers around the owner's content, deduped by `(key, id)`.
 * @typedef {('single'|'keyed'|'list'|'chain'|'hoc')} SlotKind
 */
export type SlotKind = "single" | "keyed" | "list" | "chain" | "hoc";

/**
 * @description Theme/identity scope of a slot or declaration.
 * @summary `root` and `session` are reserved; any other string is a
 * harness-defined scope. Registrations default to the target slot's scope,
 * then `root`.
 * @typedef {('root'|'session'|string)} SlotScope
 * @memberOf module:for-angular/slots/contract
 */
export type SlotScope = "root" | "session" | (string & {});

/**
 * @description Opaque component handle registered into a slot.
 * @summary The pure registry never inspects the component; the Angular outlet
 * narrows it to an Angular `Type`. Keeping it opaque lets the registry be used
 * with any renderer.
 * @typedef {unknown} SlotComponent
 */
export type SlotComponent = unknown;

/**
 * @description Context handed to a chain `select` predicate.
 * @summary Carries the slot name, the candidate entry snapshot and the active
 * scope so a predicate can decide which entry claims the render position.
 * @interface SlotElectContext
 */
export interface SlotElectContext {
  readonly name: string;
  readonly entry: SlotEntrySnapshot;
  readonly scope: SlotScope;
}

/**
 * @description Election predicate used by `chain` slots.
 * @summary Returns a non-null value to elect its entry. The first non-null
 * result, in priority then registration order, wins.
 * @typedef {Function} SlotSelector
 */
export type SlotSelector<T = unknown> = (
  context: SlotElectContext
) => T | null | undefined;

/**
 * @description Declared runtime specification for one slot key.
 * @summary A declaration is both render authorization and routing metadata:
 * registering into an undeclared key throws, and the spec's `kind` decides
 * which registration fields are required.
 * @interface SlotSpec
 */
export interface SlotSpec {
  readonly kind: SlotKind;
  readonly scope?: SlotScope;
  readonly description?: string;
}

/**
 * @description Human-readable contribution metadata.
 * @summary Optional label and free-form data carried through to renderers and
 * inspection tools without affecting routing.
 * @interface SlotRegistration
 */
export interface SlotRegistration {
  /**
   * Target slot key. Must already be declared.
   */
  readonly name: string;
  /**
   * Component handle rendered by the outlet.
   */
  readonly component: SlotComponent;
  /**
   * Dispatch key for `keyed` and optional layer key for `hoc` slots.
   */
  readonly key?: string;
  /**
   * Stable identity for `list` and `hoc` entries; also the dedupe cell.
   */
  readonly id?: string;
  /**
   * Secondary ordering inside one priority band (list and hoc).
   */
  readonly order?: number;
  /**
   * Shadowing priority. Lowest renders; ties in one cell are rejected.
   * Defaults to `0`.
   */
  readonly priority?: number;
  /**
   * Display label for menus and inspection snapshots.
   */
  readonly label?: string;
  /**
   * Child slot declarations owned by this entry. Disposing the entry
   * collapses them recursively.
   */
  readonly children?: Readonly<Record<string, SlotSpec>>;
  /**
   * Theme/identity scope. Defaults to the target slot's scope, then `root`.
   */
  readonly scope?: SlotScope;
  /**
   * Theme token used to isolate styles from other themes in the same scope.
   */
  readonly theme?: string;
  /**
   * Originating plugin/module name for diagnostics.
   */
  readonly registrant?: string;
  /**
   * Chain election predicate. Required for `chain` slots.
   */
  readonly select?: SlotSelector;
  /**
   * Arbitrary data forwarded to the rendered component as inputs.
   */
  readonly data?: Readonly<Record<string, unknown>>;
}

/**
 * @description Immutable snapshot of a registered slot entry.
 * @summary Returned by every read API so callers cannot mutate the ledger.
 * @interface SlotEntrySnapshot
 */
export interface SlotEntrySnapshot {
  readonly name: string;
  readonly component: SlotComponent;
  readonly key?: string;
  readonly id?: string;
  readonly order?: number;
  readonly priority: number;
  readonly label?: string;
  readonly scope: SlotScope;
  readonly theme?: string;
  readonly registrant?: string;
  readonly children?: Readonly<Record<string, SlotSpec>>;
  readonly select?: SlotSelector;
  readonly data?: Readonly<Record<string, unknown>>;
}

/**
 * @description Nested inspection snapshot for one slot and its declared tree.
 * @summary `entries` is the raw ledger in priority/order sequence, `active`
 * is the deduped winner set the outlet renders, and `children` nests every
 * slot declared by one of this slot's entries.
 * @interface SlotNodeSnapshot
 */
export interface SlotNodeSnapshot {
  readonly name: string;
  readonly kind: SlotKind;
  readonly scope: SlotScope;
  readonly declaredBy?: string;
  readonly entries: readonly SlotEntrySnapshot[];
  readonly active: readonly SlotEntrySnapshot[];
  readonly children: readonly SlotNodeSnapshot[];
}
