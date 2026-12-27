/**
 * @module lib/engine/NgxRenderingEngine
 * @description Angular rendering engine for Decaf model-driven UIs.
 * @summary Implements NgxRenderingEngine which converts model decorator metadata
 * into Angular components, manages component registration, and orchestrates
 * dynamic component creation, input hydration and per-tree render sessions.
 * Node output dispatch is node-scoped: an emitted output key (raw output name; the change output
 * `'changeEvent'` also resolves `ComponentEventNames.Change`) with a resolved callback in the
 * node's own `events`/`handlers` registries runs bound to that node and is consumed; submit keys
 * stay root-owned and every unhandled output bubbles to the session sink unchanged.
 * @link {@link NgxRenderingEngine}
 */

/*
 * MIGRATION NOTES — decisions taken while porting from `for-angular`, to revisit as the port advances.
 * Remove each entry once the underlying divergence is resolved; do not let these casts calcify.
 *
 * 1. `child.props as IFormComponentProperties` in `fromFieldDefinition` (addControlFromProps call).
 *    A `FieldDefinition.props` here is `AngularFieldDefinition`, an open record, while
 *    `NgxFormService.addControlFromProps` demands the closed `IFormComponentProperties`
 *    (name, path, type, value). Upstream compiles because its `props` type is narrower.
 *    Consolidate by tightening `AngularFieldDefinition` — or by having the field definition
 *    carry `IFormComponentProperties` directly — rather than by widening the service signature.
 *
 * 2. `asLength(props.pages)` in `render`, where upstream reads `(props.pages ?? 0) >= 1`.
 *    Local `pages` is `number | IPagedComponentProperties[]`; upstream's is a plain number.
 *    `asLength` is the same helper `NgxFormService` already applies to this field, so both
 *    sides agree today. Once `pages` settles on one shape, drop the helper at the comparison.
 *
 * 3. `getModal` returns `modal as unknown as IDecafModal`: `IDecafModal` (`@decaf-ts/ui-decorators`)
 *    types the contract around plain `DecafComponent` properties (`isOpen: boolean`), while the
 *    local signal-based `DcfModalComponent` exposes `isOpen()` as a `ModelSignal` and
 *    intentionally does not declare `implements IDecafModal` — declaring it cannot compile
 *    without reverting the whole signal convention. The instance is structurally compatible at
 *    runtime, so the cast stands for as long as upstream `ui-decorators` types the contract
 *    around plain properties.
 *
 * 4. DECISION (2026-09-23, BUG-22-09-2026-08) — DIVERGES FROM UPSTREAM. `NgxFormService.getFormData`
 *    coerces a checkbox by the model's declared property type (`Metadata.type(...)?.name`, the
 *    model passed in by the submitting form): `String` -> string, `Boolean` -> `true`/`false`.
 *    Upstream keeps a string as is and defaults anything else to `false`; `DemoModel.agree` is
 *    therefore `boolean` here but `string` upstream. Since 2026-09-28 the type is resolved at
 *    submit time instead of being stamped as a `designType` prop on every field at render time.
 *    Roll back by restoring the upstream checkbox branch in `getFormData` and putting
 *    `DemoModel.agree` and the seeds back to `string` / `'true'`. Full entry:
 *    `workdocs/ai/project/decisions.md` D-001.
 *
 * Rule for the rest of the migration: a cast is a marker, not a fix. When a ported file and a
 * local type disagree, prefer correcting the local type; only cast to keep the port moving, and
 * record the reason here.
 */

import {
  ApplicationRef,
  ComponentMirror,
  ComponentRef,
  createComponent,
  createEnvironmentInjector,
  EnvironmentInjector,
  Injector,
  reflectComponentType,
  runInInjectionContext,
  TemplateRef,
  Type,
  ViewContainerRef,
} from '@angular/core';
import { AbstractControl, FormArray, FormGroup } from '@angular/forms';
import { BaseError, CrudOperations, InternalError, OperationKeys } from '@decaf-ts/db-decorators';
import { type Constructor, Metadata } from '@decaf-ts/decoration';
import { Model, ModelKeys } from '@decaf-ts/decorator-validation';
import {
  ComponentEventNames,
  DecafComponent,
  DecafSpinnerOptions,
  DecafToastOptions,
  HTML5InputTypes,
  IDecafModal,
  IDecafRouter,
  IDecafSpinner,
  IDecafToast,
  getUIAttributeKey,
  RenderingEngine,
  type ResolvedFieldDefinition,
  UIKeys,
  type UIFunctionLike,
} from '@decaf-ts/ui-decorators';
import type { ModalOptions } from '@ionic/angular';
import { Unsubscribable } from 'rxjs';
import type { IListMetadata } from '../components/list/theme';
import { NgxFormService, NgxRouterService } from '../services';
import { AngularEngineKeys, BaseComponentProps } from '../shared/constants';
import {
  asLength,
  getLogger,
  isDefinitionVisibilityHidden,
  isFormOperation,
  resolveDefinitionVisibility,
} from '../shared/helpers';
import type { AngularDynamicOutput, IFormComponentProperties } from '../shared/interfaces';
import type { AngularFieldDefinition, FormParent, KeyValue, MapperEntry, ToastOptions } from '../shared/types';
import { getNgxSpinner } from '../utils/NgxSpinner';
import { getNgxToast } from '../utils/NgxToast';
import type {
  IDcfModelSupport,
  IDcfRenderRequest,
  IDcfRenderResult,
  IDcfRenderSession,
  IDcfRenderSource,
} from './interfaces';
import type { AngularFieldDef, DynamicComponentEntry, NodeContext, RenderDefinition } from './types';
import {
  FORM_FALLBACK_TAG as ENGINE_FORM_FALLBACK_TAG,
  LIST_CONTAINER_TAG as ENGINE_LIST_CONTAINER_TAG,
  GLOBAL_CONTEXT_KEYS,
} from './types';
import { resolveEvent, resolveHandler, runRenderHooks, writeRegistry } from './uidecorators/DecafComponent';
import { uiDecorationOf, uiListModelOf, uiModelOf, uiPropertiesOf } from './uidecorators/readers';

export type { DynamicComponentEntry } from './types';

/**
 * @description Reads the current decoration metadata revision for cache invalidation.
 * @summary `Metadata.revision` increments whenever decoration metadata changes, so
 * caches keyed on this value discard entries built from an earlier revision.
 * Returns `NaN` when `Metadata.revision` is missing or non-finite, so cached
 * revisions never compare equal and every entry rebuilds (fail-safe).
 * @return {number} The current metadata revision, or `NaN` when unavailable or non-finite.
 * @function metadataRevisionOf
 * @private
 * @memberOf module:lib/engine/NgxRenderingEngine
 */
function metadataRevisionOf(): number {
  const revision = (Metadata as unknown as { readonly revision?: unknown }).revision;
  return typeof revision === 'number' && Number.isFinite(revision) ? revision : NaN;
}

/**
 * @description Resolves the decorated constructor of a model source.
 * @summary Instances contribute their class, registered names resolve through `Model.get`,
 * lazy loaders (functions without prototype) and unregistered names resolve to `undefined` —
 * the decoration is then unknown to the caller.
 * @param {Model | Constructor<Model> | string} model - Model instance, registered name or constructor.
 * @return {Constructor<Model> | undefined} The constructor carrying the decoration, if readable.
 * @function modelConstructorOf
 * @memberOf module:lib/engine/NgxRenderingEngine
 */
function modelConstructorOf(model: Model | Constructor<Model> | string): Constructor<Model> | undefined {
  if (!model) return undefined;
  if (typeof model === 'function') return 'prototype' in model ? (model as Constructor<Model>) : undefined;
  if (typeof model === 'string') return Model.get(model) as Constructor<Model> | undefined;
  return model.constructor as Constructor<Model>;
}

/**
 * @description Internal per-tree render session.
 * @summary Holds every transient render value (operation, override, model, injector, parent props,
 * optional root form group, created references, subscriptions) so concurrent or nested renders never share state.
 * @class RenderSession
 * @implements {IDcfRenderSession}
 * @memberOf module:lib/engine/NgxRenderingEngine
 */
class RenderSession implements IDcfRenderSession {
  /**
   * @description Session currently executing a synchronous dispatch.
   * @summary Ambient context backing `NgxRenderingEngine.router()`: while a session-bound handler
   * runs, `router()` resolves services from that session's injector, so a handler belonging to
   * tree A can never receive tree B's router, no matter how many trees rendered since.
   */
  private static dispatching?: RenderSession;

  /**
   * @description Runs `fn` with `session` as the ambient dispatch context.
   * @summary Restores the previous context afterwards, so nested dispatches unwind correctly.
   * @param {RenderSession} session - Session exposed while `fn` runs.
   * @param {function(): T} fn - Work executed inside the dispatch context.
   * @template T - Result type of `fn`.
   * @return {T} The result of `fn`.
   */
  static runInDispatch<T>(session: IDcfRenderSession, fn: () => T): T {
    const previous = RenderSession.dispatching;
    RenderSession.dispatching = session as RenderSession;
    try {
      return fn();
    } finally {
      RenderSession.dispatching = previous;
    }
  }

  /**
   * @description The session currently dispatching, when any.
   * @summary Internal accessor so engine instance methods can read the ambient context without
   * touching the private static field.
   * @return {RenderSession | undefined} The dispatching session.
   */
  static currentDispatch(): RenderSession | undefined {
    return this.dispatching;
  }

  /** @description Component references created for this render tree and destroyed with the session. */
  readonly componentRefs: ComponentRef<unknown>[] = [];
  /** @description Subscriptions owned by this render tree and released during session teardown. */
  readonly subscriptions: Unsubscribable[] = [];
  /** @description Model instance associated with the render tree, when rendering a model source. */
  model?: Model;
  /** @description Optional root form parent shared by this render tree. */
  formGroup?: FormParent;
  /** @description Parent properties inherited by nested definitions during materialization. */
  parentProps?: KeyValue;
  /** @description Request globals inherited by every descendant of this tree. */
  globals?: KeyValue;
  /** @description Callback receiving output events emitted by materialized components. */
  sink?: (event: { component: string; name: string; event: unknown }) => void;
  /** @description Whether this session has completed teardown. */
  private _destroyed = false;

  /** @description Creates a session scoped to one materialized render tree.
   * @param {CrudOperations | string | undefined} operation - CRUD operation inherited by the tree.
   * @param {Injector} injector - Angular injector used by the tree.
   */
  constructor(
    readonly operation: CrudOperations | string | undefined,
    readonly injector: Injector
  ) {}

  /** @description Reports whether session resources have been released. */
  get destroyed(): boolean {
    return this._destroyed;
  }

  /** @description Adds a component reference to the session's destruction list.
   * @param {ComponentRef<unknown>} ref - Component reference owned by the render tree.
   * @return {void} Registers the reference.
   */
  track(ref: ComponentRef<unknown>): void {
    this.componentRefs.push(ref);
  }

  /** @description Removes a component reference from session ownership.
   * @param {ComponentRef<unknown>} ref - Component reference transferred to another owner.
   * @return {void} Removes the reference when it is registered.
   */
  untrack(ref: ComponentRef<unknown>): void {
    const index = this.componentRefs.indexOf(ref);
    if (index >= 0) this.componentRefs.splice(index, 1);
  }

  /** @description Registers a subscription for teardown with the session.
   * @param {Unsubscribable} subscription - Subscription created for this render tree.
   * @return {void} Stores the subscription.
   */
  addSubscription(subscription: Unsubscribable): void {
    this.subscriptions.push(subscription);
  }

  /** @description Registers cleanup work to run when the session is destroyed.
   * @param {function(): void} teardown - Cleanup callback associated with the render tree.
   * @return {void} Stores the teardown callback.
   */
  addTeardown(teardown: () => void): void {
    this.teardowns.push(teardown);
  }

  /** @description Cleanup callbacks executed in reverse registration order. */
  private readonly teardowns: (() => void)[] = [];

  /** @description Releases subscriptions, components, custom teardowns and the form reference.
   * @summary Teardown is idempotent, destroys child component references in reverse creation order,
   * and continues cleanup when an individual release throws.
   * @return {void} Completes session resource cleanup.
   */
  destroy(): void {
    if (this._destroyed) return;
    this._destroyed = true;
    for (const subscription of this.subscriptions) {
      try {
        subscription.unsubscribe();
      } catch {
        // A dead emitter must never break teardown of the remaining subscriptions.
      }
    }
    this.subscriptions.length = 0;
    // Children are destroyed before parents: reverse creation order keeps DOM teardown
    // deterministic and lets a parent's ngAfterContent hooks see a consistent tree.
    for (let i = this.componentRefs.length - 1; i >= 0; i--) {
      try {
        this.componentRefs[i].destroy();
      } catch {
        // An already-destroyed ref must never block the remaining teardown.
      }
    }
    this.componentRefs.length = 0;
    for (let i = this.teardowns.length - 1; i >= 0; i--) {
      try {
        this.teardowns[i]();
      } catch {
        // Teardown callbacks must not block the remaining cleanup.
      }
    }
    this.formGroup = undefined;
  }
}

/**
 * @description Angular implementation of the RenderingEngine for Decaf components.
 * @summary Converts model decorator metadata into dynamically created Angular components with
 * input binding, child rendering and visibility control per CRUD operation. Transient render
 * state is owned by a per-tree {@link IDcfRenderSession}; only component registration and
 * per-model list metadata are shared.
 * @class NgxRenderingEngine
 * @mermaid
 * sequenceDiagram
 *   participant Caller
 *   participant Engine
 *   participant Angular
 *   Caller->>Engine: renderRequest(request)
 *   Engine->>Engine: normalize source and resolve definition
 *   Engine->>Engine: build render session
 *   Engine->>Angular: create dynamic component tree
 *   Angular-->>Engine: component output
 *   Engine-->>Caller: return IDcfRenderResult
 * @extends {RenderingEngine<AngularFieldDefinition, AngularDynamicOutput>}
 * @example
 * ```typescript
 * const engine = NgxRenderingEngine.get();
 * const output = engine.render(myModel, {}, viewContainerRef, injector, templateRef);
 * ```
 * @memberOf module:lib/engine/NgxRenderingEngine
 */
export class NgxRenderingEngine extends RenderingEngine<AngularFieldDefinition, AngularDynamicOutput> {
  /**
   * @description Root environment injector kept for the lifetime of the application.
   * @summary Set at bootstrap or captured from the first render, so overlay helpers (spinner,
   * toast) can create components without the caller injecting anything. Later render-session
   * injectors do not replace it.
   */
  private static envInjector: EnvironmentInjector;

  /**
   * @description Registry of dynamic components indexed by selector.
   * @summary Stores the constructors available to metadata-driven component creation. Shared by
   * design — only transient render state is sessionized.
   */
  /**
   * @description Props key holding the `@hideOn` operations stamped by `toFieldDefinition` for the legacy AD-024 rule.
   * @summary Engine-internal: read only by `isLegacyReadonly`; never an authored prop.
   */
  static readonly HIDDEN_ON_KEY = 'hiddenOn';

  private static readonly _components = new Map<string, DynamicComponentEntry>();

  /** @description Cached immutable-by-convention list item metadata, keyed by decorated model class. */
  private static readonly listItemMetadata = new WeakMap<Constructor<Model>, IListMetadata>();

  /**
   * @description Cached `@hideOn` operation lists keyed by owning model constructor and property name.
   * @summary Each entry records the `Metadata.revision` it was read under, so metadata
   * changes rebuild the operation map instead of serving stale operations.
   * @private
   */
  private static readonly hiddenOperationsCache = new WeakMap<
    Constructor<Model>,
    { revision: number; operations: Map<string, string[] | undefined> }
  >();

  /**
   * @description Cached `@uichild` property key lists keyed by model constructor.
   * @summary Each entry records the `Metadata.revision` used to collect the keys, so a
   * metadata change rebuilds the list instead of reusing stale child properties.
   * @private
   */
  private static readonly childPropertyCache = new WeakMap<
    Constructor<Model>,
    { revision: number; keys: string[] }
  >();

  /**
   * @description Returns a defensive copy of the cached `@hideOn` operations for a child property.
   * @summary Reads `Metadata.get(owner, getUIAttributeKey(name, UIKeys.HIDDEN))` and
   * memoizes an internal copy of the result per owner constructor and property name,
   * invalidated by `Metadata.revision`. Non-array values normalize to `undefined`;
   * `undefined` results are cached too so repeated renders do not re-read metadata.
   * Both the cached array and each returned array are separate copies, so caller
   * mutations cannot poison later renders.
   * @param {Constructor<Model>} owner - Owning model constructor.
   * @param {string} name - Child element property name.
   * @return {string[]|undefined} A fresh copy of the hidden operations, or `undefined` when none are declared.
   * @private
   */
  private static hiddenOperationsFor(owner: Constructor<Model>, name: string): string[] | undefined {
    const revision = metadataRevisionOf();
    let entry = NgxRenderingEngine.hiddenOperationsCache.get(owner);
    if (!entry || entry.revision !== revision) {
      entry = { revision, operations: new Map<string, string[] | undefined>() };
      NgxRenderingEngine.hiddenOperationsCache.set(owner, entry);
    }
    if (entry.operations.has(name)) {
      const cached = entry.operations.get(name);
      return cached ? [...cached] : undefined;
    }
    const value = Metadata.get(owner, getUIAttributeKey(name, UIKeys.HIDDEN));
    const operations = Array.isArray(value) ? [...(value as string[])] : undefined;
    entry.operations.set(name, operations);
    return operations ? [...operations] : undefined;
  }

  /**
   * @description Returns a defensive copy of the cached `@uichild` property keys for a model constructor.
   * @summary Walks `uiPropertiesOf(ctor)` once per constructor and metadata revision and
   * keeps only properties whose decoration includes `UIKeys.CHILD`, so `definitionModel`
   * does not re-inspect every property on each render. The cached array is never
   * exposed; every call returns a fresh copy so caller mutations cannot poison the cache.
   * @param {Constructor<Model>} ctor - Model constructor to inspect.
   * @return {string[]} A fresh copy of the cached child property names.
   * @private
   */
  private static childPropertiesFor(ctor: Constructor<Model>): string[] {
    const revision = metadataRevisionOf();
    let entry = NgxRenderingEngine.childPropertyCache.get(ctor);
    if (!entry || entry.revision !== revision) {
      const keys: string[] = [];
      for (const key of uiPropertiesOf(ctor)) {
        const decorations = uiDecorationOf(ctor, key);
        if (UIKeys.CHILD in decorations) keys.push(key);
      }
      entry = { revision, keys };
      NgxRenderingEngine.childPropertyCache.set(ctor, entry);
    }
    return [...entry.keys];
  }

  /** @description Fixed selector used when a model declares list mode. */
  static readonly LIST_CONTAINER_TAG = ENGINE_LIST_CONTAINER_TAG;
  /**
   * @description Fallback form renderer for CRUD operations on list-only models.
   * @type {string}
   */
  static readonly FORM_FALLBACK_TAG = ENGINE_FORM_FALLBACK_TAG;

  /**
   * @description Host component references created by {@link NgxRenderingEngine.createHostComponent}, keyed by instance.
   * @summary Lets overlay components (the modal) tear their own host down on dismissal without
   * widening the engine helper signatures to expose the {@link ComponentRef}.
   * @private
   */
  private static readonly hostRefs = new WeakMap<object, ComponentRef<unknown>>();

  /**
   * @description Permanent root environment injector, or `undefined` before bootstrap.
   * @summary Read by overlay helpers (spinner, toast) to create components without a caller injector.
   */
  static get environment(): EnvironmentInjector {
    return NgxRenderingEngine.envInjector;
  }

  /** @description Stores the permanent root environment injector (see {@link NgxRenderingEngine.environment}). */
  static set environment(injector: EnvironmentInjector) {
    NgxRenderingEngine.envInjector = injector;
  }

  /**
   * @description Returns the shared engine instance, booting one when necessary.
   * @summary The engine is stateless — all transient render state lives in sessions — so a
   * single shared instance is safe for every renderer.
   * @return {NgxRenderingEngine} The shared engine instance.
   */
  static instance(): NgxRenderingEngine {
    try {
      return NgxRenderingEngine.get() as unknown as NgxRenderingEngine;
    } catch {
      return new NgxRenderingEngine();
    }
  }

  constructor() {
    super(AngularEngineKeys.FLAVOUR);
  }

  /**
   * @description Resolves the Decaf router from the calling render session.
   * @summary Retrieves the Angular router service that implements the Decaf navigation contract.
   * The router is never resolved from a global "latest tree" lookup: it comes from the injector
   * passed explicitly, or — when called inside a session-bound handler (an output dispatched
   * through the engine) — from that dispatching session's injector. A handler belonging to tree A
   * therefore always receives tree A's router, even after newer trees render. No first-injector
   * or last-live-session capture exists anywhere in this path.
   * @param {Injector} [injector] - Injector to resolve from; required outside a session dispatch.
   * @return {IDecafRouter} The `NgxRouterService` of the calling session.
   * @throws {InternalError} When no session context or injector can scope the resolution.
   */
  override router(injector?: Injector): IDecafRouter {
    const source = injector ?? RenderSession.currentDispatch()?.injector;
    if (!source)
      throw new InternalError(
        'NgxRenderingEngine.router() cannot resolve a router outside a render-session context; pass the tree injector or call it from a session-bound handler.'
      );
    try {
      return source.get(NgxRouterService);
    } catch (e: unknown) {
      throw new InternalError(`NgxRenderingEngine.router() failed to resolve NgxRouterService: ${e}`);
    }
  }

  /**
   * @description Returns the shared toast helper.
   * @summary Resolves the singleton toast facade configured with the requested initial options.
   * @param {ToastOptions} options - Partial configuration applied on first creation only, merged
   * over the toast defaults
   * @return {Promise<IDecafToast>} The `NgxToast` singleton.
   */
  override async getToast(options: ToastOptions): Promise<IDecafToast> {
    return getNgxToast(options);
  }

  /**
   * @description Returns the shared loading-overlay helper.
   * @summary Resolves the singleton spinner facade configured with the requested initial options.
   * @param {DecafSpinnerOptions} options - Configuration applied on first creation only
   * @return {Promise<IDecafSpinner>} The `NgxSpinner` singleton.
   */
  override async getSpinner(options: DecafSpinnerOptions): Promise<IDecafSpinner> {
    return getNgxSpinner(options);
  }

  /**
   * @description Translates a field type between the model side and the view side.
   * @summary Delegates to `RenderingEngine.translate`, except on the model side (`toView = false`)
   * for the `month`, `week`, `time` and `file` HTML input types: `month` maps to `date`, so the generic
   * type validation expects the `Date` the parser produces (BUG-14-12-2026-05), while `week`, `time` and
   * `file` map to `string`, so the generic type validation expects the strings the parser produces
   * (BUG-14-12-2026-06, BUG-22-12-2026-10: a file value is a data URL or a JSON string of them).
   * TEMPORARY (BUG-14-12-2026-05, BUG-14-12-2026-06, BUG-22-12-2026-10): move the `month`/`week`/`time`/`file` mappings to
   * `@decaf-ts/ui-decorators` as soon as this branch is merged into main; then revert this override
   * to the package call (delete it).
   * @param {string} key - The type to translate.
   * @param {boolean} [toView=true] - Direction of translation (true for model to view, false for view to model).
   * @return {string} The translated type.
   */
  override translate(key: string, toView: boolean = true): string {
    if (!toView) {
      if (key === HTML5InputTypes.MONTH) return super.translate(HTML5InputTypes.DATE, false);
      if (key === HTML5InputTypes.WEEK || key === HTML5InputTypes.TIME || key === HTML5InputTypes.FILE)
        return super.translate(HTML5InputTypes.TEXT, false);
    }
    return super.translate(key, toView);
  }

  /**
   * @description Creates, prepares and presents a modal component.
   * @summary Resolves the modal class through the `@Dynamic` registry by the `'ngx-decaf-modal'`
   * selector (no static import of the modal component: decoration-time registration must not sit
   * behind a static back-import), defaults `globals.operation` to `OperationKeys.CREATE` when the
   * caller supplied none, awaits `create(options)` so the instance is presented once the promise
   * resolves, and returns the real instance — consumers such as `UserRequestHandler` mutate
   * `modal.confirm`/`modal.cancel` on the returned object, so no wrapper facade is returned.
   * @template C - Decaf component contract the props are partial of.
   * @param {Partial<C>} props - Properties applied to the created modal instance.
   * @param {Partial<ModalOptions>} [options={}] - Options forwarded to the modal's `create`.
   * @param {EnvironmentInjector} [injector] - Injector used for component creation.
   * @return {Promise<IDecafModal>} The created and presented modal instance.
   * @throws {InternalError} When no component is registered under `'ngx-decaf-modal'`.
   */
  override async getModal<C extends DecafComponent<Model>>(
    props: Partial<C>,
    options: Partial<ModalOptions> = {},
    injector: EnvironmentInjector = NgxRenderingEngine.environment
  ): Promise<IDecafModal> {
    const inputs = { ...props } as KeyValue;
    const globals = (inputs['globals'] || {}) as KeyValue;
    if (!globals['operation']) inputs['globals'] = { ...globals, operation: OperationKeys.CREATE };
    const modal = NgxRenderingEngine.createComponent('ngx-decaf-modal', inputs, injector) as KeyValue;
    await modal['create'](options);
    return modal as unknown as IDecafModal;
  }

  /**
   * @description Reads the fixed operation declared in a model's `@uimodel` decoration.
   * @summary A `props.operation` value fixes a model to one CRUD operation. Models without
   * the decoration and unregistered names resolve to `undefined`.
   * @param {Model | Constructor<Model>} model - Model instance or constructor.
   * @return {string | undefined} The fixed operation, or `undefined` when none is declared.
   * @static
   */
  static getDecoratedOperation(model: Model | Constructor<Model>): string | undefined {
    const ctor = modelConstructorOf(model);
    if (!ctor) return undefined;
    try {
      return uiModelOf(ctor)?.props?.['operation'];
    } catch {
      return undefined;
    }
  }

  /**
   * @description Resolves the registered name of a model source.
   * @summary Normalizes model instances and constructors to their constructor name. Name strings
   * pass through unchanged so repository resolution can report missing registrations at its owning layer.
   * @param {Model | Constructor<unknown> | string} model - Model instance, constructor or registered name.
   * @return {string | undefined} Resolved model name, or `undefined` for an unsupported source.
   * @static
   */
  static modelNameOf(model: Model | Constructor<unknown> | string): string | undefined {
    if (typeof model === 'string') return model;
    if (typeof model === 'function') return model.name;
    return modelConstructorOf(model)?.name;
  }

  /**
   * @description Resolves whether a model declares form and list rendering support.
   * @summary Returns both decoration flags when the model source resolves. Undefined marks an
   * unreadable source such as an unknown registered name or a lazy loader.
   * @param {Model | Constructor<Model> | string} model - Model instance, constructor or registered name.
   * @return {IDcfModelSupport | undefined} Decoration support, or undefined when unreadable.
   * @static
   */
  static modelSupport(model: Model | Constructor<Model> | string): IDcfModelSupport | undefined {
    const ctor = modelConstructorOf(model);
    if (!ctor) return undefined;
    try {
      return { form: !!uiModelOf(ctor), list: !!uiListModelOf(ctor) };
    } catch {
      return undefined;
    }
  }

  /**
   * @description Resolves the operation for a model source.
   * @summary An explicit operation wins. Form-only models default to CREATE; models with a list
   * decoration and unknown models retain the supplied operation unchanged.
   * @param {Model | Constructor<Model> | string | undefined} model - Model instance, constructor or registered name.
   * @param {CrudOperations | string} [operation] - Explicit operation, when supplied.
   * @return {CrudOperations | string | undefined} The effective operation.
   * @static
   */
  static resolveOperation(
    model: Model | Constructor<Model> | string | undefined,
    operation?: CrudOperations | string
  ): CrudOperations | string | undefined {
    if (operation || !model) return operation;
    const support = NgxRenderingEngine.modelSupport(model);
    return support?.form && !support.list ? OperationKeys.CREATE : operation;
  }

  /**
   * @description Resolves the list item tag and mapper declared by a model's decorations.
   * @summary Reads list metadata only in the engine and caches it per constructor. Returned
   * objects and mapper records are copied so consumers cannot mutate the cached decoration data.
   * @param {Model | Constructor<Model> | string} model - Model instance, registered name or constructor.
   * @return {IListMetadata | undefined} Item metadata, or undefined when the model is unresolved.
   * @static
   */
  static toItemDefinition(model: Model | Constructor<Model> | string): IListMetadata | undefined {
    const ctor = modelConstructorOf(model);
    if (!ctor) return undefined;
    let metadata = NgxRenderingEngine.listItemMetadata.get(ctor);
    if (!metadata) {
      const listModel = uiListModelOf(ctor);
      const tag = listModel?.item?.tag ?? 'ngx-decaf-list-item';
      const mapper: Record<string, MapperEntry> = {};
      for (const key of uiPropertiesOf(ctor)) {
        const listProp = uiDecorationOf(ctor, key)[UIKeys.UILISTPROP] as
          { name?: string; props?: { sequence?: number | string; valueParserFn?: UIFunctionLike } } | undefined;
        if (!listProp?.name) continue;
        const props = listProp.props ?? {};
        const valueParserFn = typeof props.valueParserFn === 'function' ? props.valueParserFn : undefined;
        if (valueParserFn || (props.sequence !== undefined && listProp.name === key)) {
          mapper[listProp.name] = {
            ...(listProp.name !== key ? { property: key } : {}),
            ...(props.sequence !== undefined ? { sequence: props.sequence } : {}),
            ...(valueParserFn ? { valueParserFn } : {}),
          };
        } else {
          mapper[listProp.name] = key;
        }
      }
      metadata = { tag, mapper };
      NgxRenderingEngine.listItemMetadata.set(ctor, metadata);
    }
    const mapper = Object.entries(metadata.mapper).reduce<Record<string, MapperEntry>>((copy, [key, entry]) => {
      copy[key] = typeof entry === 'string' ? entry : { ...entry };
      return copy;
    }, {});
    return { tag: metadata.tag, mapper };
  }

  /**
   * @description Resolves the component selected for a model-backed source.
   * @summary An explicit tag wins; otherwise CRUD operations select the model's `@uimodel`
   * tag (or the fallback form for list-only models), and list mode selects the fixed list
   * container for models with `@uilistmodel`.
   * @param {Model | Constructor<Model>} model - Model instance or constructor.
   * @param {Object} [opts] - Selection options.
   * @param {string | Type<unknown>} [opts.explicitTag] - Explicit renderer tag, with highest precedence.
   * @param {string} [opts.operation] - CRUD operation, when active.
   * @return {string | Type<unknown> | undefined} Selected selector or component type, or `undefined`
   * when the model has no readable UI decoration.
   * @static
   */
  static resolveModelComponent(
    model: Model | Constructor<Model>,
    opts: {
      explicitTag?: string | Type<unknown>;
      operation?: string;
    } = {}
  ): string | Type<unknown> | undefined {
    if (opts.explicitTag) return opts.explicitTag;
    const ctor = modelConstructorOf(model);
    if (!ctor) return undefined;
    const support = NgxRenderingEngine.modelSupport(ctor);
    if (!support) return undefined;
    const tag = uiModelOf(ctor)?.tag;
    if (opts.operation && (tag || (support.list && !support.form))) {
      return tag ?? NgxRenderingEngine.FORM_FALLBACK_TAG;
    }
    if (support.list) return NgxRenderingEngine.LIST_CONTAINER_TAG;
    return tag;
  }

  /**
   * @description Renders a normalized render request through the unified pipeline.
   * @summary Normalizes the source (model or direct component), applies the selection precedence,
   * builds a per-tree session, prepares the definition tree (form state when applicable), materializes
   * the root node and returns a structured {@link IDcfRenderResult}. Child definitions are returned
   * unmaterialized so each descendant goes through the same pipeline (recursively, via the public
   * renderer component or {@link NgxRenderingEngine.renderNode}).
   * @param {IDcfRenderRequest} request - The normalized render request.
   * @return {IDcfRenderResult} The materialized root result with pending child definitions.
   * @throws {InternalError} When the request is invalid or rendering fails.
   */
  renderRequest(request: IDcfRenderRequest): IDcfRenderResult {
    const injector = request.injector;
    let activeSession: RenderSession | undefined;
    // Session-safe resolution: the request injector is never captured statically, so a later
    // session (or a router() lookup) can never resolve services from a destroyed tree's context.
    try {
      const source: IDcfRenderSource = request.source;
      let operation = request.operation ?? (request.globals?.['operation'] as string | undefined);
      let sourceModel: Model | undefined;
      if (source.kind === 'model') {
        if (!source.model) throw new InternalError('Render request received an empty model source.');
        sourceModel =
          typeof source.model === 'string' ? this.buildModelInstance(source.model) : (source.model as Model);
        operation = NgxRenderingEngine.resolveOperation(sourceModel, operation);
      }
      const session = new RenderSession(operation, injector);
      activeSession = session;
      session.globals = request.globals as KeyValue | undefined;
      let fieldDef: AngularFieldDef;
      if (source.kind === 'model') {
        const model = sourceModel as Model;
        session.model = model;
        const collectionChildValues: KeyValue = {};
        const definitionModel = this.definitionModel(model, collectionChildValues);
        fieldDef = this.toFieldDefinition(definitionModel, {
          ...(request.globals ?? {}),
          ...(operation !== undefined ? { operation } : {}),
        }) as AngularFieldDef;
        for (const [key, value] of Object.entries(collectionChildValues)) {
          const child = fieldDef.children?.find(
            (definition) => definition.props?.['name'] === key || definition.props?.['childOf'] === key
          );
          if (child) {
            const childModel = Array.isArray(value) ? value.find((entry) => entry instanceof Model) : undefined;
            const mapper = childModel ? NgxRenderingEngine.toItemDefinition(childModel)?.mapper : undefined;
            child.props = { ...child.props, _data: value, ...(mapper ? { mapper } : {}) };
          }
        }
      } else {
        if (!source.component) throw new InternalError('Render request received an empty component source.');
        const props: KeyValue = {
          ...(request.globals ?? {}),
          ...(source.props ?? {}),
        };
        fieldDef = {
          props,
          children: source.children as unknown as AngularFieldDef[] | undefined,
        } as unknown as AngularFieldDef;
        fieldDef.tag = '';
        if (typeof source.component === 'string') fieldDef.tag = source.component;
        else fieldDef.component = { constructor: source.component };
      }

      // Route handlers act like @uihandlers. Merge after toFieldDefinition so route keys win
      // while decorator-only keys stay available for the normal engine resolution path.
      if (request.handlers && Object.keys(request.handlers).length > 0) {
        fieldDef.props = {
          ...fieldDef.props,
          handlers: {
            ...((fieldDef.props['handlers'] as KeyValue | undefined) ?? {}),
            ...request.handlers,
          },
        };
      }

      // An explicit tag selects the model-backed renderer; otherwise model metadata and operation do.
      // A direct component source already supplies its component and skips model resolution.
      if (source.kind === 'component') {
        if (!fieldDef.tag && !fieldDef.component)
          throw new InternalError('No component definition could be resolved for the render request.');
      } else {
        const selected = NgxRenderingEngine.resolveModelComponent(session.model as Model, {
          explicitTag: request.tag,
          operation,
        });
        if (!selected) throw new InternalError('No component definition could be resolved for the render request.');
        if (typeof selected === 'string') fieldDef.tag = selected;
        else fieldDef.component = { constructor: selected };
      }

      // Execution context: the original operation stays in the definition properties untouched.
      if (operation !== undefined) fieldDef.props = { ...fieldDef.props, [BaseComponentProps.OPERATION]: operation };

      const rootVisibility = resolveDefinitionVisibility(fieldDef as unknown as KeyValue, {
        inheritedIncludeHidden: request.globals?.['includeHidden'] === true,
        operation,
      });
      const props = fieldDef.props as Partial<IFormComponentProperties>;
      const isArray = asLength(props.pages) >= 1 || props.multiple === true;
      const formGroup =
        request.parentForm ??
        (!rootVisibility.shouldSkip && isFormOperation(operation)
          ? isArray
            ? new FormArray<FormGroup>([])
            : new FormGroup({})
          : undefined);
      session.formGroup = formGroup;
      session.parentProps = undefined;
      const result = this.materializeDefinition(fieldDef, {
        vcr: request.vcr,
        injector,
        tpl: request.template ?? [],
        session,
      });
      if (formGroup && result.instance && 'formGroup' in (result.instance as KeyValue)) {
        (result.instance as KeyValue)['formGroup'] = formGroup;
      }
      if (formGroup) result.formGroup = formGroup;
      return result;
    } catch (e: unknown) {
      activeSession?.destroy();
      if (e instanceof BaseError) throw e;
      const name = activeSession?.model?.constructor.name ?? 'request';
      const stack = e instanceof Error ? ` :: ${e.stack?.split('\n').slice(1, 4).join(' | ')}` : '';
      throw new InternalError(`Failed to render Model ${name}: ${e}${stack}`);
    }
  }

  /**
   * @description Materializes a prepared child definition through the same pipeline as a root.
   * @summary Applies operation-based visibility, builds final inputs, creates and hydrates the
   * component and returns its pending child definitions. Used by the public renderer component to
   * recursively materialize descendants.
   * @param {AngularFieldDef} fieldDef - The prepared definition to materialize.
   * @param {Object} ctx - Materialization context.
   * @param {ViewContainerRef} [ctx.vcr] - Insertion point; when omitted the node is created on a detached host.
   * @param {Injector} ctx.injector - Injector for creation.
   * @param {TemplateRef<unknown> | Node[]} [ctx.tpl] - Projected content.
   * @param {CrudOperations | string} [ctx.operation] - Original operation (execution role).
   * @param {Model} [ctx.model] - Model associated with the tree.
   * @return {IDcfRenderResult} The materialized node result.
   */
  renderNode(
    fieldDef: RenderDefinition,
    ctx: {
      vcr?: ViewContainerRef;
      injector: EnvironmentInjector;
      tpl?: TemplateRef<unknown> | Node[];
      operation?: CrudOperations | string;
      model?: Model;
      /**
       * @description Global properties inherited by every descendant of this tree.
       * @summary Only consumed for a session created here; a supplied session carries its own.
       */
      globals?: Record<string, unknown>;
      /**
       * @description Owning session to reuse, keeping one session per nested tree.
       * @summary When supplied, the session's operation/override policy is authoritative and no
       * new session is created: the whole tree shares one teardown owner.
       */
      session?: IDcfRenderSession;
    }
  ): IDcfRenderResult {
    if (!NgxRenderingEngine.environment) NgxRenderingEngine.environment = ctx.injector;
    const session = ctx.session ?? new RenderSession(ctx.operation, ctx.injector);
    if (!ctx.session && fieldDef.children?.length && isFormOperation(session.operation)) {
      const nodeVisibility = resolveDefinitionVisibility(fieldDef as unknown as KeyValue, {
        inheritedIncludeHidden: ctx.globals?.['includeHidden'] === true,
        operation: session.operation,
      });
      if (!nodeVisibility.shouldSkip) session.formGroup = new FormGroup({});
    }
    session.model = ctx.model ?? session.model;
    if (!ctx.session) session.globals = ctx.globals as KeyValue | undefined;
    if (ctx.operation !== undefined && !ctx.session)
      fieldDef.props = { ...fieldDef.props, [BaseComponentProps.OPERATION]: ctx.operation };
    else if (session.operation !== undefined && fieldDef.props[BaseComponentProps.OPERATION] === undefined)
      fieldDef.props = { ...fieldDef.props, [BaseComponentProps.OPERATION]: session.operation };
    return this.materializeDefinition(fieldDef, {
      vcr: ctx.vcr,
      injector: ctx?.injector ?? NgxRenderingEngine.environment,
      tpl: ctx.tpl ?? [],
      session,
    });
  }

  /**
   * @description Builds the definition tree for a node: visibility, inheritance, form registration.
   * @summary The parent never propagates handlers. A child gets handlers from its linked model
   * class and its declared `@uichild` props. Readonly propagation from parent/operation, form control
   * registration for editable children, and `pages` inheritance remain. Returns child definitions
   * ready for materialization.
   * @param {AngularFieldDef} fieldDef - The node definition whose children are prepared.
   * @param {KeyValue} inputs - The node's final inputs.
   * @param {NodeContext} ctx - The node context carrying the session.
   * @return {AngularFieldDef[]} Prepared child definitions.
   * @private
   */
  private prepareChildren(
    fieldDef: AngularFieldDef,
    inputs: KeyValue,
    ctx: NodeContext,
    inheritedHidden: boolean = false,
    inheritedIncludeHidden: boolean = false
  ): AngularFieldDef[] {
    const session = ctx.session;
    const children = fieldDef.children ?? [];
    if (!children.length) return [];

    if (!session.parentProps && inputs['pages']) session.parentProps = { pages: inputs['pages'] };
    const parentOperation = fieldDef.props[BaseComponentProps.OPERATION] as OperationKeys | undefined;
    const parentReadonly =
      parentOperation === OperationKeys.READ ||
      parentOperation === OperationKeys.DELETE ||
      !!fieldDef.props[UIKeys.READ_ONLY];
    // Global context flows down the whole tree: allowed global keys fill only the gaps the child
    // definition did not define, so child-local values always win (child props > globals).
    const inherited = NgxRenderingEngine.pickInheritableGlobals(session.globals);

    const prepared: AngularFieldDef[] = [];
    for (const child of children) {
      if (inherited) child.props = { ...inherited, ...(child.props ?? {}) };
      const visibility = resolveDefinitionVisibility(child as unknown as KeyValue, {
        inheritedHidden,
        inheritedIncludeHidden: inheritedIncludeHidden || session.globals?.['includeHidden'] === true,
      });
      if (visibility.shouldSkip) continue;
      if (visibility.shouldRenderHidden) {
        child.props = { ...child.props, visibility: { hidden: true }, includeHidden: true };
      } else if (visibility.includeHidden && child.props?.['includeHidden'] !== true) {
        child.props = { ...child.props, includeHidden: true };
      }

      // Legacy AD-024 rule (deliberate local divergence, not supported natively by ui-decorators 1.5.0;
      // pending discussion with Tiago - see INCLUDE-HIDDEN.md): `@hideOn(CREATE)` read from model metadata
      // makes the field read-only outside CREATE, unless its `@uielement` declares `readonly: false`.
      const childOperation =
        child.props?.[BaseComponentProps.OPERATION] === undefined
          ? session.operation
          : (child.props[BaseComponentProps.OPERATION] as OperationKeys | undefined);
      const readonly =
        parentReadonly ||
        (childOperation === OperationKeys.UPDATE &&
          NgxRenderingEngine.isLegacyReadonly(child.props as KeyValue, childOperation));
      if (readonly || !session.formGroup) {
        if (readonly) {
          child.props = {
            ...child.props,
            readonly: true,
            operation:
              child.props?.[BaseComponentProps.OPERATION] === undefined
                ? session.operation
                : child.props[BaseComponentProps.OPERATION],
          };
        }
      } else {
        NgxFormService.addControlFromProps(
          session.formGroup,
          child.props as IFormComponentProperties,
          {
            ...inputs,
            ...(session.parentProps ?? {}),
          } as IFormComponentProperties,
          NgxRenderingEngine.isDisplayOnly(child as AngularFieldDef)
        );
      }
      prepared.push(child);
    }
    return prepared;
  }

  /**
   * @description Materializes one definition node.
   * @summary Resolves the component, applies operation-based visibility and readonly defaults,
   * builds inputs, creates the component (inside `vcr` when supplied) and hydrates it through the
   * engine-owned hydration contract.
   * @param {AngularFieldDef} fieldDef - The definition to materialize.
   * @param {NodeContext} ctx - The node context carrying the session.
   * @param {boolean} [create=true] - Whether to create the component instance.
   * @return {IDcfRenderResult} The node result with pending child definitions.
   * @private
   */
  private materializeDefinition(fieldDef: AngularFieldDef, ctx: NodeContext, create: boolean = true): IDcfRenderResult {
    const session = ctx.session;
    const operation =
      fieldDef.props[BaseComponentProps.OPERATION] === undefined
        ? session.operation
        : (fieldDef.props[BaseComponentProps.OPERATION] as CrudOperations | string | undefined);
    const inputs: KeyValue = { ...fieldDef.props };
    const result: IDcfRenderResult = {
      componentType: undefined,
      inputs,
      children: [],
      operation,
      session,
    };

    const visibility = resolveDefinitionVisibility(fieldDef as unknown as KeyValue, {
      inheritedIncludeHidden: session.globals?.['includeHidden'] === true,
      operation,
    });
    if (visibility.shouldSkip) {
      return result;
    }
    if (visibility.shouldRenderHidden) {
      inputs['visibility'] = { hidden: true };
      inputs['includeHidden'] = true;
    }

    const component = (fieldDef.component ?? NgxRenderingEngine.components(fieldDef.tag)).constructor;
    const componentMetadata = reflectComponentType(component);
    if (!componentMetadata) throw new InternalError(`Metadata for component ${fieldDef.tag} not found.`);
    result.componentType = component;

    // Legacy AD-024 rule (deliberate local divergence, not supported natively by ui-decorators 1.5.0;
    // pending discussion with Tiago - see INCLUDE-HIDDEN.md): `@hideOn(CREATE)` read from model metadata
    // renders the field as read-only text outside CREATE, unless its `@uielement` declares `readonly: false`.
    // To adopt upstream Variant-B, remove this branch and `isLegacyReadonly`.
    if (NgxRenderingEngine.isLegacyReadonly(inputs, operation)) {
      fieldDef.props = { ...fieldDef.props, readonly: true, type: HTML5InputTypes.TEXT };
      inputs['readonly'] = true;
      inputs['type'] = HTML5InputTypes.TEXT;
    }
    delete inputs[NgxRenderingEngine.HIDDEN_ON_KEY];

    if (fieldDef.rendererId) inputs['rendererId'] = fieldDef.rendererId;

    const inputNames = new Set(componentMetadata.inputs.map(({ propName }) => propName));
    // Keep a node's explicit model; use the session model only when the node has none.
    if (inputNames.has(ModelKeys.MODEL) && inputs[ModelKeys.MODEL] == null && session.model !== undefined) {
      inputs[ModelKeys.MODEL] = session.model;
    }
    // One session per nested tree: components that render descendants forward the owning session
    // so every nested renderer materializes through the same teardown owner.
    if (inputNames.has('session')) inputs['session'] = session;

    result.children = this.prepareChildren(
      fieldDef,
      inputs,
      ctx,
      visibility.shouldRenderHidden,
      visibility.includeHidden
    );
    if (inputNames.has(AngularEngineKeys.CHILDREN)) inputs[AngularEngineKeys.CHILDREN] = result.children;

    if (create) {
      let componentRef: ComponentRef<unknown>;
      if (ctx.vcr) {
        ctx.vcr.clear();
        componentRef = ctx.vcr.createComponent(component, {
          environmentInjector: (ctx?.injector || NgxRenderingEngine.environment) as EnvironmentInjector,
          projectableNodes: [NgxRenderingEngine.resolveProjectableNodes(ctx.tpl, session)],
        });
      } else {
        const hostInjector = createEnvironmentInjector([], session.injector as EnvironmentInjector);
        componentRef = runInInjectionContext(hostInjector, function (): ComponentRef<unknown> {
          const host = document.createElement('div');
          const ref = createComponent(component, {
            environmentInjector: hostInjector,
            hostElement: host,
            projectableNodes: [NgxRenderingEngine.resolveProjectableNodes(ctx.tpl, session)],
          });
          NgxRenderingEngine.attachHost(host);
          const appRef = session.injector.get(ApplicationRef, null, { optional: true });
          if (appRef && !ref.hostView.destroyed) appRef.attachView(ref.hostView);
          session.addTeardown(function (): void {
            if (appRef && !ref.hostView.destroyed) appRef.detachView(ref.hostView);
            host.remove();
          });
          return ref;
        });
        // Session-owned detached materialization resource: the injector created for the detached
        // host joins the session teardown, so it is destroyed exactly once with the tree.
        session.addTeardown(function (): void {
          hostInjector.destroy();
        });
      }
      session.track(componentRef);
      NgxRenderingEngine.hydrate(componentRef, inputs, componentMetadata);
      if (visibility.shouldRenderHidden) {
        const host = componentRef.location.nativeElement as HTMLElement | undefined;
        if (host) {
          host.hidden = true;
          host.classList.add('dcf-hidden');
        }
      }
      // Generic bubbling: every engine-materialized node forwards its declared outputs to the
      // session sink, so descendant events reach the root renderer without per-component
      // re-emission. Teardown removes only the session's own subscriptions.
      NgxRenderingEngine.bindEvents(componentRef.instance, (event) => session.sink?.(event), session);
      NgxRenderingEngine.bindRegistries(componentRef.instance, inputs, session);
      result.componentRef = componentRef;
      result.instance = componentRef.instance;
    }
    return result;
  }

  /**
   * @description Creates a component, inside `vcr` when possible, otherwise on a detached host.
   * @summary Chooses view-container creation when metadata is available and otherwise creates a host component.
   * @template C - Component instance type
   * @param {Type<unknown> | string} component - Component class or registered selector
   * @param {KeyValue} [inputs={}] - Inputs to set
   * @param {Injector} [injector] - Injector for creation
   * @param {ComponentMirror<unknown>} [metadata] - Reflected component metadata
   * @param {ViewContainerRef} [vcr] - Target view container
   * @param {Node[]} [template] - Nodes to project
   * @return {C} The created component instance
   */
  static createComponent<C>(
    component: Type<unknown> | string,
    inputs: KeyValue = {},
    injector: Injector = NgxRenderingEngine.environment,
    metadata?: ComponentMirror<unknown>,
    vcr?: ViewContainerRef,
    template?: Node[]
  ): C {
    if (vcr && metadata && injector)
      return NgxRenderingEngine.createViewComponent<C>(component, inputs, metadata, vcr, injector, template ?? []);
    return NgxRenderingEngine.createHostComponent<C>(component, inputs, injector);
  }

  /**
   * @description Creates a component inside an Angular view container and hydrates its inputs.
   * @summary Resolves the component type, projects template nodes, applies the engine hydration
   * contract and returns the instance.
   * @template C - Component instance type
   * @param {Type<unknown> | string} component - Component class or registered selector.
   * @param {KeyValue} inputs - Inputs to set on the component.
   * @param {ComponentMirror<unknown>} metadata - Reflected component metadata.
   * @param {ViewContainerRef} vcr - Target view container.
   * @param {Injector} injector - Environment injector used by Angular.
   * @param {Node[]} [template=[]] - Nodes to project into the component.
   * @return {C} The created component instance
   */
  static createViewComponent<C>(
    component: Type<unknown> | string,
    inputs: KeyValue,
    metadata: ComponentMirror<unknown>,
    vcr: ViewContainerRef,
    injector: Injector = NgxRenderingEngine.environment,
    template: Node[] = []
  ): C {
    const cmp = vcr.createComponent(NgxRenderingEngine.resolveComponent(component), {
      environmentInjector: injector as EnvironmentInjector,
      projectableNodes: [template],
    });
    NgxRenderingEngine.hydrate(cmp, inputs, metadata);
    return cmp.instance as C;
  }

  /**
   * @description Creates an environment injector that provides a component.
   * @summary Wraps the supplied injector, or the active render/root injector, in a child
   * environment injector that registers the component. The supplied injector stays per-call and
   * does not replace the permanent root.
   * @param {Type<unknown>} component - Component class to provide.
   * @param {Injector} injector - Parent injector for the component provider.
   * @return {EnvironmentInjector} The injector providing the component.
   */
  static injectProviders(component: Type<unknown>, injector?: EnvironmentInjector): EnvironmentInjector {
    if (!injector) {
      injector = NgxRenderingEngine.environment ?? RenderSession.currentDispatch()?.injector;
    }
    if (!injector) throw new InternalError('Rendering engine injector is unavailable before Angular bootstrap.');
    return createEnvironmentInjector([component], injector as EnvironmentInjector);
  }

  /**
   * @description Appends a detached host element to the first available root:
   * `ngx-decaf-shell`, `ion-app`, then `document.body`.
   * @param {HTMLElement} host - Host element to attach.
   * @return {void}
   * @private
   */
  private static attachHost(host: HTMLElement): void {
    (
      document.body.querySelector('ngx-decaf-shell') ??
      document.body.querySelector('ion-app') ??
      document.body
    ).appendChild(host);
  }

  /**
   * @description Creates a component on a new host element appended to the first available root:
   * `ngx-decaf-shell`, `ion-app`, then `document.body`.
   * @summary Unmapped inputs are warned in development mode. The host view is attached to
   * `ApplicationRef` when available so it joins app-wide change detection.
   * @template C - Component instance type
   * @param {Type<unknown> | string} component - Component class or registered selector
   * @param {KeyValue} [props={}] - Inputs to set
   * @param {Injector} [injector] - Parent injector; defaults to the permanent engine injector
   * @return {C} The created component instance
   */
  static createHostComponent<C>(
    component: Type<unknown> | string,
    props: KeyValue = {},
    injector: Injector = NgxRenderingEngine.environment
  ): C {
    // Keep pre-bootstrap host creation usable; normal app overlays use the captured root injector.
    const parent = injector ?? Injector.create({ providers: [], parent: Injector.NULL });
    const envInjector = createEnvironmentInjector([], parent as EnvironmentInjector);
    const type = NgxRenderingEngine.resolveComponent(component);
    const metadata = reflectComponentType(type);
    if (!metadata) throw new InternalError(`Metadata for component ${type.name} not found.`);

    return runInInjectionContext(envInjector, () => {
      const host = document.createElement('div');
      const cmp = createComponent(type, { environmentInjector: envInjector, hostElement: host });

      NgxRenderingEngine.hydrate(cmp, props, metadata);
      NgxRenderingEngine.attachHost(host);
      const appRef = parent.get(ApplicationRef, null, { optional: true });
      if (appRef && !cmp.hostView.destroyed) appRef.attachView(cmp.hostView);
      NgxRenderingEngine.hostRefs.set(cmp.instance as object, cmp);
      return cmp.instance as C;
    });
  }

  /**
   * @description Destroys a host component created by {@link NgxRenderingEngine.createHostComponent}.
   * @summary Detaches the host view from `ApplicationRef`, removes the host element from the DOM
   * and destroys the component reference. Instances not created through the host path (template or
   * view container) are ignored, so callers may invoke this unconditionally.
   * @param {unknown} instance - The component instance to tear down.
   * @return {void}
   */
  static destroyHostComponent(instance: unknown): void {
    const cmp = NgxRenderingEngine.hostRefs.get(instance as object);
    if (!cmp || cmp.hostView.destroyed) return;
    NgxRenderingEngine.hostRefs.delete(instance as object);
    const appRef = cmp.injector.get(ApplicationRef, null, { optional: true });
    if (appRef) appRef.detachView(cmp.hostView);
    cmp.location.nativeElement.remove();
    cmp.destroy();
  }

  /**
   * @description Returns the field definition generated from a model's decorators.
   * @summary Converts model metadata and global properties into the field contract consumed by Angular rendering.
   * @param {Model} model - Model to inspect
   * @param {Record<string, unknown>} globalProps - Global props merged into the definition
   * @return {ResolvedFieldDefinition<AngularFieldDefinition>} The field definition, with a boolean `props.visibility.hidden` at every depth
   */
  getDecorators(model: Model, globalProps: Record<string, unknown>): ResolvedFieldDefinition<AngularFieldDefinition> {
    return this.toFieldDefinition(this.definitionModel(model), globalProps);
  }

  /**
   * @description Builds the field definition and stamps the `@hideOn` operations of each element child.
   * @summary `@decaf-ts/ui-decorators` 1.5.0 strips authored `props.hidden` from its output, so the
   * legacy AD-024 rule (see `INCLUDE-HIDDEN.md`) reads the `@hideOn` operations from the model
   * metadata (`getUIAttributeKey(prop, UIKeys.HIDDEN)`) while the owning model is still known, and
   * stores them under `props[NgxRenderingEngine.HIDDEN_ON_KEY]`. ui-decorators recurses through this
   * method for `@uichild` models, so every depth is stamped with its own owner class. Hidden metadata
   * reads are memoized per owner constructor and `Metadata.revision`; the returned definition is
   * still materialized per render.
   * @param {M} model - Model being converted
   * @param {Record<string, unknown>} [globalProps] - Global props
   * @param {boolean} [generateId] - Whether ui-decorators generates ids
   * @return {ResolvedFieldDefinition<AngularFieldDefinition>} The resolved definition
   * @protected
   */
  protected override toFieldDefinition<M extends Model>(
    model: M,
    globalProps?: Record<string, unknown>,
    generateId?: boolean
  ): ResolvedFieldDefinition<AngularFieldDefinition> {
    const definition = super.toFieldDefinition(model, globalProps, generateId);
    const owner = (model as Model | undefined)?.constructor as Constructor<Model> | undefined;
    if (!owner) return definition;
    for (const child of definition.children ?? []) {
      const name = (child.props as KeyValue | undefined)?.['name'];
      if (typeof name !== 'string' || !name) continue;
      const operations = NgxRenderingEngine.hiddenOperationsFor(owner, name);
      if (Array.isArray(operations) && operations.length)
        child.props = { ...child.props, [NgxRenderingEngine.HIDDEN_ON_KEY]: [...operations] };
    }
    return definition;
  }

  /**
   * @description Applies the legacy AD-024 read-only rule to a field.
   * @summary DELIBERATE LOCAL DIVERGENCE from upstream, which `@decaf-ts/ui-decorators` 1.5.0 no longer
   * supports natively (it strips authored `props.hidden`); pending discussion with Tiago, see
   * `INCLUDE-HIDDEN.md`. A field whose `@hideOn` operations include CREATE is hidden on CREATE and
   * shown as read-only text in any other operation. An explicit `readonly: false` in its `@uielement`
   * props wins: the field stays editable with its declared type.
   * @param {KeyValue | undefined} props - Field props carrying `props[NgxRenderingEngine.HIDDEN_ON_KEY]`.
   * @param {CrudOperations | string | undefined} operation - Operation the field renders in.
   * @return {boolean} `true` when the field must be forced to read-only text.
   */
  static isLegacyReadonly(props: KeyValue | undefined, operation: CrudOperations | string | undefined): boolean {
    const hiddenOn = props?.[NgxRenderingEngine.HIDDEN_ON_KEY];
    return (
      operation !== undefined &&
      operation !== OperationKeys.CREATE &&
      Array.isArray(hiddenOn) &&
      hiddenOn.includes(OperationKeys.CREATE) &&
      props?.[UIKeys.READ_ONLY] !== false
    );
  }

  /**
   * @description Creates the model view used to derive a decorated field definition.
   * @summary Array-valued `@uichild` properties hold fieldset data, not a child schema. The
   * ui-decorators renderer expects a model instance there, so derive the schema from its declared
   * child model while leaving the actual model and its collection untouched for form and persistence.
   * The `@uichild` property key list is memoized per constructor and metadata revision; array-valued
   * child data is still cloned away from the derived view.
   * @param {Model} model - Model whose decorated definition is requested.
   * @return {Model} Original model, or a shallow view with collection-valued child data omitted.
   * @private
   */
  private definitionModel(model: Model, collectionChildValues?: KeyValue): Model {
    let definitionModel = model;
    for (const key of NgxRenderingEngine.childPropertiesFor(model.constructor as Constructor<Model>)) {
      if (!Array.isArray((model as KeyValue)[key])) continue;
      if (collectionChildValues) collectionChildValues[key] = (model as KeyValue)[key];
      if (definitionModel === model) {
        definitionModel = Object.assign(Object.create(Object.getPrototypeOf(model)), model) as Model;
      }
      (definitionModel as KeyValue)[key] = undefined;
    }
    return definitionModel;
  }

  /**
   * @description Renders a model into an Angular component output.
   * @summary Builds the field definition, creates its form state and renders its component tree.
   * @template M - Model type
   * @param {M} model - Model to render
   * @param {Record<string, unknown>} globalProps - Global props passed to the component
   * @param {ViewContainerRef} vcr - View container for component creation
   * @param {Injector} injector - Injector for dependency injection
   * @param {TemplateRef<unknown>} tpl - Template for content projection
   * @return {AngularDynamicOutput} The component output
   * @throws {InternalError} When rendering fails
   */
  override render<M extends Model>(
    model: M,
    globalProps: Record<string, unknown>,
    vcr: ViewContainerRef,
    injector: Injector = NgxRenderingEngine.environment,
    tpl: TemplateRef<unknown>
  ): AngularDynamicOutput {
    const result = this.renderRequest({
      source: { kind: 'model', model },
      globals: globalProps,
      vcr,
      injector,
      template: tpl,
    });
    const output = NgxRenderingEngine.toLegacyOutput(result);
    // Legacy contract: the caller owns the view container, so the created tree must survive this
    // call. The root ref ownership transfers to the caller's container.
    const rootRef = result.componentRef;
    if (rootRef) result.session.untrack(rootRef);
    result.session.destroy();
    return output;
  }

  /**
   * @description Adapts an internal {@link IDcfRenderResult} to the legacy output contract.
   * @summary The legacy `AngularDynamicOutput.component` property historically carried the class
   * and, after creation, the instance; the adapter preserves that externally visible behavior
   * while the internal result stays unambiguous.
   * @param {IDcfRenderResult} result - Internal result to adapt.
   * @return {AngularDynamicOutput} The legacy-compatible output.
   */
  static toLegacyOutput(result: IDcfRenderResult): AngularDynamicOutput {
    return {
      component: ((result.instance ?? result.componentType) as Type<unknown>) ?? undefined,
      inputs: result.inputs,
      injector: result.session.injector,
      children: result.children.map((child) => {
        const def = child as unknown as AngularFieldDef;
        return {
          component: (def['component']
            ? def['component'].constructor
            : NgxRenderingEngine.components(def['tag'] as string).constructor) as Type<unknown>,
          inputs: { ...(def['props'] as KeyValue) },
        };
      }),
      formGroup: result.formGroup as never,
    };
  }

  /**
   * @description Marks the engine as initialized. Idempotent.
   * @summary Sets the inherited initialization flag so rendering consumers can safely treat the engine as ready.
   * @return {Promise<void>}
   */
  override async initialize(): Promise<void> {
    this.initialized = true;
  }

  /**
   * @description Tells whether a child is a display element rather than a field.
   * @summary A component that declares a `formControl` input is a field: the engine delivers the control through
   * that input. Any other component (badge, card, chart, section...) only displays, so its control is marked and
   * left out of the form data while it holds no value. A component that cannot be resolved (unregistered tag) is
   * treated as a field. A custom field declares `formControl` as an input (preferred) or as an initialized public property;
   * a public property also makes it a field, once the component is created (`hydrate` calls `NgxFormService.markAsField`).
   * @param {AngularFieldDef} definition - Child definition (`component` instance, else the registry entry of `tag`)
   * @return {boolean} `true` when the component has no `formControl` input
   * @private
   * @static
   */
  private static isDisplayOnly(definition: AngularFieldDef): boolean {
    const type = (definition.component ?? NgxRenderingEngine._components.get(definition.tag))?.constructor;
    const inputs = type ? reflectComponentType(type as Type<unknown>)?.inputs : undefined;
    return !!inputs && !inputs.some(({ propName }) => propName === 'formControl');
  }

  /**
   * @description Registers a component under a selector.
   * @summary Adds a selector-to-constructor entry to the dynamic registry and rejects duplicate selectors unless override is true.
   * @param {string} name - Selector to register under
   * @param {Type<unknown>} constructor - Component class
   * @param {boolean} [override=false] - Whether to allow overwriting an existing registration
   * @throws {InternalError} When the selector is already registered and override is false
   */
  static registerComponent(name: string, constructor: Type<unknown>, override = false): void {
    if (!override && NgxRenderingEngine._components.has(name))
      throw new InternalError(`Component already registered under ${name}`);
    NgxRenderingEngine._components.set(name, { constructor });
  }

  /**
   * @description Retrieves all registered components, or the one registered under `selector`.
   * @summary Returns a registry snapshot or validates and returns one matching dynamic component entry.
   * @param {string} [selector] - Selector whose registered entry should be returned.
   * @return {DynamicComponentEntry | DynamicComponentEntry[]} Matching entry or all registered entries.
   * @throws {InternalError} When `selector` is not registered
   */
  /** @description Returns a snapshot of every component registered with the dynamic engine.
   * @return {DynamicComponentEntry[]} Registered component entries.
   */
  static components(): DynamicComponentEntry[];
  /** @description Resolves the component entry registered under a selector.
   * @param {string} selector - Registered selector to retrieve.
   * @return {DynamicComponentEntry} The matching entry.
   * @throws {InternalError} When no component is registered under the selector.
   */
  static components(selector: string): DynamicComponentEntry;
  /** @description Reads the dynamic component registry using the optional selector filter.
   * @param {string} [selector] - Selector whose registered entry should be returned.
   * @return {DynamicComponentEntry | DynamicComponentEntry[]} Matching entry or registry snapshot.
   */
  static components(selector?: string): DynamicComponentEntry | DynamicComponentEntry[] {
    if (selector === undefined) return [...NgxRenderingEngine._components.values()];
    const entry = NgxRenderingEngine._components.get(selector);
    if (!entry) throw new InternalError(`No Component registered under ${selector}`);
    return entry;
  }

  /**
   * @description Engine-owned hydration of dynamic properties onto a created component.
   * @summary Single place applying render-definition properties to a dynamic instance:
   * 1. declared Angular inputs are applied through `ComponentRef.setInput()`;
   * 2. the `props` input's nested entries are spread onto matching declared inputs;
   * 3. `handlers` and `events` merge with the instance's current maps;
   * 4. writable signals supported by the instance receive `.set(value)`;
   * 5. supported public fields receive direct assignment (never overwriting methods);
   * 6. the `props` input itself receives only the keys hydration did not consume, so
   * `DcfBaseDirective.parseProps()` never reapplies engine-hydrated values;
   * 7. unknown properties are reported in development and skipped in production.
   * @param {ComponentRef<unknown>} componentRef - The created component reference.
   * @param {KeyValue} inputs - The inputs/properties to apply.
   * @param {ComponentMirror<unknown>} metadata - Reflected component metadata.
   * @return {void}
   */
  static hydrate(componentRef: ComponentRef<unknown>, inputs: KeyValue, metadata: ComponentMirror<unknown>): void {
    const instance = componentRef.instance as KeyValue;
    const inputNames = new Set(metadata.inputs.map(({ propName }) => propName));
    const unmapped: string[] = [];
    const applied = new Set<string>();

    const spread = (source: KeyValue, parentKey?: string): void => {
      for (const [key, value] of Object.entries(source)) {
        if (value && typeof value === 'object' && !Array.isArray(value)) spread(value as KeyValue, key);
        else if (inputNames.has(key)) {
          componentRef.setInput(key, NgxRenderingEngine.mergedValue(instance, key, value));
          applied.add(parentKey ?? key);
        }
      }
    };

    for (const [key, value] of Object.entries(inputs)) {
      if (key === 'props' && value && typeof value === 'object') {
        spread(value as KeyValue);
        continue;
      }
      if (inputNames.has(key)) {
        componentRef.setInput(key, NgxRenderingEngine.mergedValue(instance, key, value));
        applied.add(key);
        continue;
      }
      if (NgxRenderingEngine.applyToInstance(instance, key, value)) {
        applied.add(key);
        if (key === 'formControl' && value) NgxFormService.markAsField(value as AbstractControl);
        continue;
      }
      if (key !== 'events' && key !== 'handlers') unmapped.push(key);
    }

    // The directive's own `props` input keeps only unconsumed keys: generic hydration happened
    // here once, so `DcfBaseDirective.initialize()` must not reapply the same values.
    if (inputs['props'] && typeof inputs['props'] === 'object' && inputNames.has('props')) {
      const remaining: KeyValue = {};
      for (const [key, value] of Object.entries(inputs['props'] as KeyValue)) {
        if (!applied.has(key)) remaining[key] = value;
      }
      componentRef.setInput('props', remaining);
    }

    if (unmapped.length)
      getLogger(NgxRenderingEngine).debug(
        `Unmapped input properties for component ${String(componentRef.componentType?.name ?? instance?.constructor?.name)}: ${unmapped.join(', ')}`
      );
  }

  /**
   * @description Merges handler/event maps with the instance's current values.
   * @summary For `handlers` and `events`, combines the incoming map with the instance's existing
   * map so inherited handlers survive; other values pass through unchanged.
   * @param {KeyValue} instance - Target instance.
   * @param {string} key - Property name.
   * @param {unknown} value - Incoming value.
   * @return {unknown} The value to apply.
   * @private
   */
  private static mergedValue(instance: KeyValue, key: string, value: unknown): unknown {
    if ((key === BaseComponentProps.HANDLERS || key === UIKeys.EVENTS) && value && typeof value === 'object') {
      const current = NgxRenderingEngine.readCurrent(instance, key);
      return { ...(typeof current === 'object' && current ? current : {}), ...(value as KeyValue) };
    }
    return value;
  }

  /**
   * @description Reads a property's current value through a signal when needed.
   * @param {KeyValue} instance - Target instance.
   * @param {string} key - Property name.
   * @return {unknown} The current (unwrapped) value.
   * @private
   */
  private static readCurrent(instance: KeyValue, key: string): unknown {
    const target = instance?.[key];
    return target && typeof target === 'function' && 'set' in target ? target() : target;
  }

  /**
   * @description Applies one value to a non-input instance property.
   * @summary Writable signals receive `.set(value)`; supported public fields receive direct
   * assignment. Methods are never overwritten. Returns whether the value was applied.
   * @param {KeyValue} instance - Target instance.
   * @param {string} key - Property name.
   * @param {unknown} value - Value to apply.
   * @return {boolean} Whether the property was applied.
   * @private
   */
  private static applyToInstance(instance: KeyValue, key: string, value: unknown): boolean {
    if (!instance || !(key in instance)) return false;
    // Getter-only accessors (e.g. `activeFormGroup`) are derived state: assigning throws in strict
    // mode and aborts the rest of hydration, so they are reported as unmapped instead.
    if (NgxRenderingEngine.isReadonlyAccessor(instance, key)) return false;
    const target = instance[key];
    if (target && typeof target === 'function' && !('set' in target)) return false;
    if (target && typeof target === 'function' && 'set' in target) {
      (target as { set: (v: unknown) => void }).set(NgxRenderingEngine.mergedValue(instance, key, value));
      return true;
    }
    if (typeof target === 'function') return false;
    if (key === BaseComponentProps.HANDLERS || key === UIKeys.EVENTS) {
      instance[key] = NgxRenderingEngine.mergedValue(instance, key, value);
      return true;
    }
    instance[key] = value;
    return true;
  }

  /**
   * @description Tells whether a property resolves to a getter without a setter.
   * @summary Walks the prototype chain to the first descriptor declaring `key`; only an accessor
   * with a `get` and no `set` counts as read-only.
   * @param {KeyValue} instance - Target instance.
   * @param {string} key - Property name.
   * @return {boolean} Whether the property is a getter-only accessor.
   * @private
   */
  private static isReadonlyAccessor(instance: KeyValue, key: string): boolean {
    for (let proto: object | null = instance; proto; proto = Object.getPrototypeOf(proto)) {
      const descriptor = Object.getOwnPropertyDescriptor(proto, key);
      if (descriptor) return !!descriptor.get && !descriptor.set;
    }
    return false;
  }

  /**
   * @description Builds an empty model instance from a registered model name.
   * @param {string} modelName - Registered model name.
   * @return {Model} The new model instance.
   * @throws {InternalError} When the name is not a registered model.
   * @private
   */
  private buildModelInstance(modelName: string): Model {
    const clazz = Model.get(modelName);
    if (!clazz) throw new InternalError(`No model registered under ${modelName}`);
    return new (clazz as new (args?: unknown) => Model)();
  }

  /**
   * @description Resolves the `handlers` and `events` metadata of a node and wires what depends on them.
   * @summary Engine-owned (moved from `DcfBaseDirective.resolveRegistries` and the render hook of its
   * `beforeInitialize`, so it also applies to components that do not extend the base directive). Decorator
   * handlers/events and request-level handlers enter through node props or inputs; the engine merges them
   * with the instance registries and resolves them here:
   * 1. `handlers` and `events` are merged (props bag, node inputs, the instance registry) and resolved by
   *    `resolveHandler` and `resolveEvent`; the callbacks are written back into the instance registries;
   * 2. the `render` hooks run, handlers first and then events, each bound to the component as
   *    `(component, name, value)`, like the upstream `beforeInitialize`;
   * 3. NEW vs upstream (owner decision 2026-10-07): `events.handleClick` replaces the `handleClick` of the
   *    instance, which is what the component template calls. It runs bound to the component as
   *    `(component, event, prop, uid, model)`, the convention the table uses for its cells, and owns the
   *    click from then on: if it wants the component default it calls `component.clickEvent.emit()` itself.
   *
   * REVERT DATA (2026-10-07, review if render hooks or clicks misbehave): before this move the same logic lived
   * in `DcfBaseDirective` at commit 0fbd6e9 (`resolveRegistries`, called from `initialize` before `parseProps`,
   * plus the `for (const registry of [this.handlers(), this.events()])` render hook at the end of
   * `beforeInitialize`). Known behavior differences to check: (a) the hook is no longer awaited by the component
   * `initialize`, because materialization is synchronous, so a render handler that must finish before
   * `initialized` flips now races it; (b) the hook no longer re-runs on `popstate` (the base effect used to call
   * `beforeInitialize` again); (c) the hook now runs before `propsMapperFn` and before leftover `props` are
   * applied by `parseProps`, which used to run first; (d) a component created outside the engine with
   * `setInput('handlers', { x: Class })` no longer resolves handler classes: `crud-form.component.spec` was
   * adapted to pass resolved functions. To revert: restore `base.directive.ts` from commit 0fbd6e9 and delete
   * this method with its call in `materializeDefinition`.
   * @param {unknown} instance - Created component instance.
   * @param {KeyValue} inputs - Inputs of the node, carrying its `handlers`, `events`, `props` and `name`.
   * @param {IDcfRenderSession} session - Session owning the tree; its model is handed to the click handler.
   * @return {void}
   */
  private static bindRegistries(instance: unknown, inputs: KeyValue, session: IDcfRenderSession): void {
    const target = instance as KeyValue;
    const bag = (inputs['props'] ?? {}) as KeyValue;
    const current = (registry: unknown): KeyValue =>
      typeof registry === 'function' && 'update' in registry
        ? ((registry as unknown as () => KeyValue)() ?? {})
        : ((registry as KeyValue) ?? {});
    const resolve = (
      key: 'handlers' | 'events',
      fn: (name: string, value: UIFunctionLike) => UIFunctionLike | undefined
    ): KeyValue => {
      const resolved: KeyValue = {};
      for (const [name, value] of Object.entries(Object.assign({}, bag[key], inputs[key], current(target[key])))) {
        if (typeof value !== 'function') continue;
        const callback = fn(name, value as UIFunctionLike);
        if (callback) resolved[name] = callback;
      }
      writeRegistry(target[key], resolved);
      return resolved;
    };
    const handlers = resolve('handlers', resolveHandler);
    const events = resolve('events', resolveEvent);

    const read = (key: string): unknown =>
      typeof target[key] === 'function' ? (target[key] as () => unknown)() : target[key];
    const name = String(read('name') ?? inputs['name'] ?? '');
    if (!isDefinitionVisibilityHidden(inputs)) {
      // skipped on purpose for hidden fields; to let `includeHidden` fields run the hook, remove this condition; pending discussion with Tiago (upstream runs it).
      void runRenderHooks(target, name, read('value')).catch((error: unknown) =>
        getLogger(NgxRenderingEngine).error('Failed to run render hook', error as Error)
      );
    }

    const click = events['handleClick'] as UIFunctionLike | undefined;
    if (typeof click !== 'function' || typeof target['handleClick'] !== 'function') return;
    const model = session.model && typeof session.model === 'object' ? session.model : undefined;
    target['handleClick'] = (event: unknown): Promise<unknown> =>
      Promise.resolve(click.bind(target)(target, event, name, String(inputs['modelId'] ?? ''), model))
        .then((result) => (typeof result === 'function' ? result() : result))
        .catch((error: unknown) => getLogger(NgxRenderingEngine).error('Failed to handle click event', error as Error));
  }

  /**
   * @description Subscribes to a component's event outputs for the session's lifetime.
   * @summary Discovers `EventEmitter` and Angular `OutputEmitterRef` properties on the instance
   * and dispatches each emission. Node-scoped dispatch runs first: the emitted output key is
   * resolved against the node's own `events`/`handlers` registries (already resolved into the
   * instance by `bindRegistries`, so they are consulted at emission time), trying the raw output
   * key first and then, only for the `'changeEvent'` output, `ComponentEventNames.Change`
   * (`'ChangeEvent'`) — two lookups, no mapping table. Other outputs never fall back to the
   * change key. Events and handlers are checked in that order for each candidate key. A resolved callback is
   * invoked bound to the node as `(node, event, name)` (mirroring the `handleClick` conventions,
   * `name` is the node's `name` signal, the model property key) and consumes the emission: nothing
   * is forwarded to `handler`. Submit keys (`ComponentEventNames.Submit` and the raw output key
   * `'submitEvent'`) are never node-dispatched because the submit contract is root-owned. Every
   * unhandled output — and every submit output — bubbles to `handler` unchanged, as before.
   * Subscriptions are tracked on the session so teardown unsubscribes only what this session
   * created — the emitters themselves are never unsubscribed.
   * @param {unknown} instance - The dynamic component instance.
   * @param {Function} handler - Bubbled-event sink callback invoked with `{ component, name, event }`.
   * @param {IDcfRenderSession} session - The owning render session.
   * @return {void}
   */
  static bindEvents(
    instance: unknown,
    handler: (event: { component: string; name: string; event: unknown }) => void,
    session: IDcfRenderSession
  ): void {
    if (!instance) return;
    const source = instance as KeyValue;
    const componentName = String(source.constructor?.name ?? '');
    const isSubmitKey = (key: string): boolean => key === 'submitEvent' || key === ComponentEventNames.Submit;
    const nodeCallback = (emittedKey: string): UIFunctionLike | undefined => {
      if (isSubmitKey(emittedKey)) return undefined;
      const events = (NgxRenderingEngine.readCurrent(source, 'events') ?? {}) as KeyValue;
      const handlers = (NgxRenderingEngine.readCurrent(source, 'handlers') ?? {}) as KeyValue;
      // The raw output key is tried first; the change output also accepts the
      // ComponentEventNames.Change spelling, and other outputs never fall back to it.
      const candidates = emittedKey === 'changeEvent' ? [emittedKey, ComponentEventNames.Change] : [emittedKey];
      for (const candidate of candidates) {
        if (isSubmitKey(candidate)) continue;
        const callback = events[candidate] ?? handlers[candidate];
        if (typeof callback === 'function') return callback as UIFunctionLike;
      }
      return undefined;
    };
    for (const key of Object.keys(source)) {
      const value = source[key];
      if (!value || typeof value !== 'object') continue;
      if (typeof (value as { subscribe?: unknown }).subscribe !== 'function') continue;
      const emitter = value as { subscribe(fn: (e: unknown) => void): Unsubscribable };
      const outputRef = value as {
        destroyRef?: unknown;
        destroyed?: unknown;
        listeners?: unknown;
        emit?: (event: unknown) => void;
      };
      if (
        outputRef.destroyRef &&
        typeof outputRef.destroyed === 'boolean' &&
        'listeners' in value &&
        typeof outputRef.emit === 'function'
      ) {
        const emit = outputRef.emit.bind(value);
        outputRef.emit = (event: unknown): void => {
          if (!session.destroyed) emit(event);
        };
      }
      const subscription = emitter.subscribe((event: unknown) => {
        if (session.destroyed) return;
        // Dispatch context: handler code (and the session sink) runs with this session ambient,
        // so service resolution through the engine (router()) is scoped to the calling tree.
        RenderSession.runInDispatch(session, () => {
          const callback = nodeCallback(key);
          if (callback) {
            const name = String(NgxRenderingEngine.readCurrent(source, 'name') ?? '');
            Promise.resolve(callback.bind(source)(source, event, name))
              .then((result) => (typeof result === 'function' ? result() : result))
              .catch((error: unknown) =>
                getLogger(NgxRenderingEngine).error('Failed to handle node event', error as Error)
              );
            return;
          }
          handler({ component: componentName, name: key, event });
        });
      });
      session.addSubscription(subscription);
    }
  }

  /** @description Resolves a component type directly or through the selector registry.
   * @param {Type<unknown> | string} component - Component constructor or registered selector.
   * @return {Type<unknown>} Component type used for Angular materialization.
   * @throws {InternalError} When the selector is not registered.
   */
  private static resolveComponent(component: Type<unknown> | string): Type<unknown> {
    return typeof component === 'string' ? NgxRenderingEngine.components(component).constructor : component;
  }

  /**
   * @description Resolves real Angular projectable nodes for a materialized node.
   * @summary `Node[]` templates pass through untouched. A `TemplateRef` is instantiated once and
   * the embedded view is attached to `ApplicationRef` so its bindings keep updating; its root
   * nodes are handed to `createComponent` as `projectableNodes`, which moves them into the
   * created component's `<ng-content>` slots. The embedded view joins the session teardown, so a
   * re-render or destroy releases it together with the rest of the tree.
   * @param {TemplateRef<unknown> | Node[]} [tpl] - Projected content of the render request.
   * @param {RenderSession} session - Owning render session.
   * @return {Node[]} The nodes to project (possibly empty).
   * @private
   */
  private static resolveProjectableNodes(
    tpl: TemplateRef<unknown> | Node[] | undefined,
    session: IDcfRenderSession
  ): Node[] {
    if (!tpl) return [];
    if (Array.isArray(tpl)) return tpl as Node[];
    const view = tpl.createEmbeddedView(null);
    const appRef = session.injector.get(ApplicationRef, null, { optional: true });
    if (appRef && !view.destroyed) appRef.attachView(view);
    session.addTeardown((): void => {
      if (appRef && !view.destroyed) appRef.detachView(view);
      if (!view.destroyed) view.destroy();
    });
    return view.rootNodes as Node[];
  }

  /**
   * @description Picks the inheritable context keys from request globals.
   * @summary Returns `undefined` when nothing inheritable remains, so callers skip the merge.
   * @param {KeyValue} [globals] - Request globals.
   * @return {KeyValue | undefined} The allowed global context subset.
   * @private
   */
  private static pickInheritableGlobals(globals?: KeyValue): KeyValue | undefined {
    if (!globals) return undefined;
    const picked: KeyValue = {};
    for (const key of GLOBAL_CONTEXT_KEYS) if (key in globals) picked[key] = globals[key];
    return Object.keys(picked).length ? picked : undefined;
  }
}
