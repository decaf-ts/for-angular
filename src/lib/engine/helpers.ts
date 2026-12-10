/**
 * @module lib/engine/helpers
 * @description Repository and db adapter resolution helpers for the rendering engine.
 * @summary Provides {@link getDbAdapterFlavour}, which reports the db adapter flavour currently
 * registered for the application, and {@link getModelAndRepository}, which resolves a model name
 * or instance into its registered constructor, repository, primary key and primary key type, and
 * optionally binds those onto a directive.
 * @link {@link getModelAndRepository}
 */

import { isSignal, type WritableSignal } from '@angular/core';
import { Constructor, Metadata } from '@decaf-ts/decoration';
import { Model, Primitives } from '@decaf-ts/decorator-validation';
import type { DcfBaseDirective } from '../directives/base/base.directive';
import type { DcfRepositoryDirective } from '../directives/repository/repository.directive';
import { DB_ADAPTER_FLAVOUR_TOKEN, DB_ADAPTER_PROVIDER_TOKEN } from '../shared/constants';
import { getLogger, getOnWindow } from '../shared/helpers';
import { IRepositoryModelProps } from '../shared/interfaces';
import { DecafRepository, KeyValue } from '../shared/types';
import { injectRepository } from './decorators';
// replaced by uidecorators/@uipage (2026-09-29)
import { getDbAdapterEnvInjector } from '../shared/providers';

/*
 * MIGRATION NOTES
 * 1. Upstream assigns `clazz.repository` directly. `DcfRepositoryDirective` redeclares
 *    `repository` as a getter only, so the repository is written through its `context` setter,
 *    which is the same backing field the getter reads. Revisit if the getter/setter pair is ever
 *    restored in full.
 * 2. Upstream binds onto a single directive type that owns every field. Here `DcfBaseDirective`
 *    and `DcfRepositoryDirective` are deliberately separate, so presentation-only components do
 *    not inherit repository APIs. `bindIfPresent` writes a field only when the directive has it,
 *    through `.set()` for signals and by assignment for the plain fields `DcfRepositoryDirective`
 *    must keep for `DecafComponent` (`model`, `pk`).
 */

/**
 * @description Writes a value onto a directive property, but only when that property exists.
 * @summary Lets one resolver populate directives that expose different subsets of the repository
 * fields. Signals are written through `.set()`, plain fields and setters by assignment. A missing
 * property is skipped rather than created, so a directive never gains fields it does not declare.
 * @param {object} target - The directive to write onto
 * @param {string} key - Property name to write
 * @param {unknown} value - Value to write
 * @return {void}
 * @memberOf module:lib/engine/helpers
 */
function bindIfPresent(target: object, key: string, value: unknown): void {
  if (!(key in target)) return;
  const record = target as Record<string, unknown>;
  const current = record[key];
  if (isSignal(current) && 'set' in current) {
    (current as WritableSignal<unknown>).set(value);
    return;
  }
  record[key] = value;
}

/**
 * @description Resolves the currently registered db adapter's flavour.
 * @summary Prefers the real DI token (via the injector {@link provideDecafDbAdapter} captures
 * at bootstrap); falls back to the `window` global for callers that run before Angular
 * bootstraps (e.g. Storybook's app config).
 * @return {string} The active db adapter flavour, or an empty string if none is registered yet.
 * @memberOf module:lib/engine/helpers
 */
export function getDbAdapterFlavour(): string {
  // The bootstrap injector dies with its TestBed between spec files; fall back to the
  // window-registered flavour instead of throwing NG0205 through repository resolution.
  try {
    const adapter = getDbAdapterEnvInjector()?.get(DB_ADAPTER_PROVIDER_TOKEN, null);
    return (adapter?.flavour ?? getOnWindow(DB_ADAPTER_FLAVOUR_TOKEN) ?? '') as string;
  } catch {
    return (getOnWindow(DB_ADAPTER_FLAVOUR_TOKEN) ?? '') as string;
  }
}

/**
 * @description Retrieves the repository instance for a given model.
 * @summary Creates or retrieves a DecafRepository instance for the specified model. This function
 * resolves the model by name or class, locates the registered database adapter, and returns
 * a fully initialized repository instance for performing CRUD operations, alongside the model's
 * primary key and the primitive type that key is declared with. When a directive is supplied via
 * `clazz`, the resolved values are also written onto it, so a component can be wired to its model
 * and repository in a single call. Resolution failures are logged and reported as `undefined`
 * rather than thrown, so callers can degrade gracefully when a model is not registered.
 * @param {Model | string} model - The model class or model name string
 * @param {DcfBaseDirective | DcfRepositoryDirective} [clazz] - Directive to populate with the resolved
 * repository, model, primary key, model name and primary key type. Only the properties the directive
 * actually has are written, so a presentation-only directive receives just its model
 * @return {IRepositoryModelProps<Model> | undefined} The resolved repository and model metadata,
 * or `undefined` when the model is not found or not registered with the @model decorator
 * @memberOf module:lib/engine/helpers
 * @example
 * // Get repository by model class
 * const userProps = getModelAndRepository(User);
 *
 * // Get repository by model name
 * const productProps = getModelAndRepository('Product');
 *
 * // Resolve and bind the result onto a directive in one call
 * getModelAndRepository('Product', this);
 *
 * // Use repository for queries
 * const products = await productProps?.repository.select().execute();
 */
export function getModelAndRepository<M extends Model>(
  model: M | string,
  clazz?: DcfBaseDirective | DcfRepositoryDirective<Model>
): IRepositoryModelProps<Model> | undefined {
  if (!model) return undefined;
  try {
    const name = typeof model === Primitives.STRING ? (model as string) : (model as Model).constructor.name;
    const constructor = Model.get(name.charAt(0).toUpperCase() + name.slice(1));
    if (!constructor) return undefined;
    const repository = injectRepository(constructor, getDbAdapterFlavour());
    const instance = new constructor() as Model;
    const pk = Model.pk(repository.class as Constructor<Model>);
    if (!pk) return undefined;
    const pkType =
      Metadata.type(repository.class, pk)?.name ??
      (Model as unknown as { pkProps?: (c: Constructor<Model>) => { type?: { name?: string } } }).pkProps?.(
        repository.class as Constructor<Model>
      )?.type?.name ??
      'string';
    if (clazz) {
      bindIfPresent(clazz, 'context', repository as DecafRepository<Model>);
      bindIfPresent(clazz, 'model', instance);
      bindIfPresent(clazz, 'pk', pk);
      bindIfPresent(clazz, 'modelName', name);
      bindIfPresent(clazz, 'pkType', pkType);
    }
    return { repository, model: instance, modelName: name, pk, pkType };
  } catch (error: unknown) {
    getLogger(getModelAndRepository).warn((error as Error)?.message || (error as string));
    return undefined;
  }
}
