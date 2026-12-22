/**
 * @module app/handlers/BuilderDashboardHandler
 * @description Handler for the dashboard-builder model route: localStorage persistence and restore
 * of the saved composition.
 * @summary The builder delegates storage to its consumer (`src/builders/dashboard/README.md`,
 * "Persistence shape"): Save emits the serialized `DashDocument` through `submitEventEmit` and
 * whole-dashboard delete emits it with the `DELETE` role. This handler is that consumer for the
 * demo route: it writes the document under `dashboard-builder:composition`, clears the key on
 * whole-dashboard delete, and on render captures the builder and restores a stored composition in
 * view mode. The engine resolves handler members unbound and calls them bound to the rendered
 * component, so the shared capture lives in a static and the instance methods never read `this`.
 */
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { Model } from '@decaf-ts/decorator-validation';
import { NgxEventHandler } from 'src/lib/handlers';
import type { DcfModelDirective } from '../../lib/directives/model/model.directive';
import type { DashDocument, DashPlacement } from '../../builders/dashboard/builder-dashboard.types';
import type { BuilderDashboardMode } from '../../builders/dashboard/theme';

/** @description Writable signal surface the handler drives. */
interface IWritable<T> {
  (): T;
  set(value: T): void;
}

/** @description Builder members the handler detects and drives. */
interface IBuilderDashboard {
  placements: IWritable<DashPlacement[]>;
  mode: IWritable<BuilderDashboardMode>;
  cols: IWritable<number | string[]>;
  saveEvent: unknown;
  restoreDocument: unknown;
}

/**
 * @description Whether a value is a persisted dashboard composition.
 * @param {unknown} value - Candidate payload.
 * @return {boolean} True when the value carries a string `name` and an array `placements`.
 */
function isDashDocument(value: unknown): value is DashDocument {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<DashDocument>;
  return typeof candidate.name === 'string' && Array.isArray(candidate.placements);
}

/**
 * @description Whether a rendered component is the builder dashboard.
 * @summary Kind is read from the component's shape: writable `placements`/`mode`/`cols` signals
 * plus the `saveEvent` output and `restoreDocument` method.
 * @param {unknown} component - Rendered component instance.
 * @return {boolean} True when the component exposes the builder surface.
 */
function isBuilder(component: unknown): component is IBuilderDashboard {
  if (!component || typeof component !== 'object') return false;
  const target = component as Partial<IBuilderDashboard>;
  const writable = (value: unknown): boolean => typeof value === 'function' && 'set' in value;
  return (
    writable(target.placements) &&
    writable(target.mode) &&
    writable(target.cols) &&
    'saveEvent' in target &&
    'restoreDocument' in target
  );
}

/**
 * @description Persists the dashboard composition in localStorage and restores it on route entry.
 * @class BuilderDashboardHandler
 * @extends {NgxEventHandler}
 * @memberOf module:app/handlers/BuilderDashboardHandler
 */
export class BuilderDashboardHandler extends NgxEventHandler {
  /** @description localStorage key holding the saved {@link DashDocument}. */
  static readonly STORAGE_KEY = 'dashboard-builder:composition';

  /** @description Builder captured by the render hook. */
  static builder?: IBuilderDashboard;

  /**
   * @description Reads the stored composition, ignoring storage errors and invalid payloads.
   * @return {DashDocument | undefined} The stored document, or undefined when absent or invalid.
   */
  static load(): DashDocument | undefined {
    try {
      const raw = globalThis.localStorage?.getItem(BuilderDashboardHandler.STORAGE_KEY);
      if (!raw) return undefined;
      const parsed: unknown = JSON.parse(raw);
      return isDashDocument(parsed) ? parsed : undefined;
    } catch {
      return undefined;
    }
  }

  /**
   * @description Writes the composition to localStorage, ignoring storage errors.
   * @param {DashDocument} document - Serialized dashboard composition.
   * @return {void}
   */
  static save(document: DashDocument): void {
    try {
      globalThis.localStorage?.setItem(BuilderDashboardHandler.STORAGE_KEY, JSON.stringify(document));
    } catch {
      // storage unavailable or over quota: persistence is best-effort in the demo app
    }
  }

  /**
   * @description Removes the stored composition key, ignoring storage errors.
   * @return {void}
   */
  static clear(): void {
    try {
      globalThis.localStorage?.removeItem(BuilderDashboardHandler.STORAGE_KEY);
    } catch {
      // storage unavailable: nothing to clear
    }
  }

  /**
   * @description Captures the builder and restores a saved composition in view mode.
   * @summary Called bound to the component. A new component instance replaces the static capture
   * (resetting it for a fresh render) and restores the stored document through the public
   * signals: positive-integer `cols`, the saved `placements` and `view` mode. Without a stored
   * document the edit mode is left untouched.
   * @param {unknown} component - Rendered component instance.
   * @return {Promise<void>} Resolves after the restore.
   */
  override async render(component: unknown): Promise<void> {
    if (!isBuilder(component)) return;
    if (BuilderDashboardHandler.builder === component) return;
    BuilderDashboardHandler.builder = component;
    const saved = BuilderDashboardHandler.load();
    if (!saved) return;
    if (Number.isInteger(saved.cols) && saved.cols > 0) component.cols.set(saved.cols);
    component.placements.set(saved.placements);
    component.mode.set('view');
  }

  /**
   * @description Persists or clears the composition from the builder's submit event.
   * @summary Handles the `SubmitEvent` key through the `handle` fallback. On `DELETE` the stored
   * key is removed and the captured builder resets to an empty edit canvas; any other role with a
   * {@link DashDocument}-shaped payload stores it and switches the captured builder to view mode.
   * Storage is owned here (the route has no repository), so `clazz.submit` is never called.
   * @param {unknown} _event - Submit event envelope.
   * @param {unknown} data - Submitted payload (`DashDocument` on save).
   * @param {T} [_instance] - Model directive binding target.
   * @param {...unknown} args - Dispatch arguments; the first is the operation role.
   * @return {Promise<void>} Resolves after storage and view state are applied.
   */
  override async handle<T extends DcfModelDirective<Model>>(
    _event: unknown,
    data?: unknown,
    _instance?: T,
    ...args: unknown[]
  ): Promise<void> {
    const role = args[0];
    const builder = BuilderDashboardHandler.builder;
    if (role === OperationKeys.DELETE) {
      BuilderDashboardHandler.clear();
      builder?.placements.set([]);
      builder?.mode.set('edit');
      return;
    }
    if (!isDashDocument(data)) return;
    BuilderDashboardHandler.save(data);
    builder?.mode.set('view');
  }
}
