/**
 * @module lib/engine/decorators
 * @description Dynamic component and Decaf service/repository decorators and resolvers.
 * @summary Registers dynamic Angular components and resolves Decaf services or repositories from
 * the framework registries for use inside standalone Angular classes. Exports `Dynamic`,
 * `injectService`, `injectRepository`, and the `isModelLoader` type guard.
 */
import { reflectComponentType, Type } from '@angular/core';
import { Repository as CoreRepository, Service as CoreService, ModelService } from '@decaf-ts/core';
import { InternalError } from '@decaf-ts/db-decorators';
import { apply, Constructor, metadata, Metadata } from '@decaf-ts/decoration';
import { Model } from '@decaf-ts/decorator-validation';
import { AngularEngineKeys } from '../shared/constants';
import type { DecafRepository } from '../shared/types';
import { NgxRenderingEngine } from './NgxRenderingEngine';
import type { ModelLoader } from './uidecorators/types';
// replaced by uidecorators/@uipage (2026-09-29)
// import type { RecordedUiRoute, UiRouteConfig } from './types';

/**
 * @description Registers an Angular component for dynamic rendering.
 * @summary Reads the component selector from Angular metadata, falling back to JIT annotations when needed,
 * and registers the component with `NgxRenderingEngine` when a selector is available. It also records the
 * dynamic-component metadata flag on the class.
 * @returns {Function} A class decorator for an Angular component.
 * @function Dynamic
 * @mermaid
 * sequenceDiagram
 *   participant C as Angular Component Class
 *   participant D as Dynamic Decorator
 *   participant A as Angular Metadata
 *   participant E as NgxRenderingEngine
 *   C->>D: Apply class decorator
 *   D->>A: reflectComponentType(class)
 *   alt Selector unavailable
 *     D->>C: Read JIT annotations
 *   end
 *   opt Selector available
 *     D->>E: registerComponent(selector, class)
 *   end
 *   D->>C: Record dynamic metadata flag
 * @category Decorators
 */
export function Dynamic() {
  return apply(
    (original: object) => {
      let selector: string | undefined;
      try {
        const metadata = reflectComponentType(original as Type<unknown>);
        selector = metadata?.selector;
      } catch {
        // Ignored when JIT resources are unresolved during module load
      }

      if (!selector) {
        try {
          const annotations = (original as Record<string, unknown>)['__annotations__'] as
            { selector?: string }[] | undefined;
          if (annotations?.[0]?.selector) {
            selector = annotations[0].selector;
          }
        } catch {
          // Ignored
        }
      }

      if (selector) {
        try {
          NgxRenderingEngine.registerComponent(selector, original as Type<unknown>);
        } catch {
          // In test environments or hot reloading, already registered is fine
        }
      }
    },
    metadata(Metadata.key(AngularEngineKeys.REFLECT, AngularEngineKeys.DYNAMIC), true)
  );
}

/**
 * @description Checks whether a value is a Decaf model constructor.
 * @param {unknown} value - Value to inspect.
 * @returns {boolean} Whether `value` is a constructor whose prototype extends `Model`.
 * @function isModelConstructor
 * @private
 */
function isModelConstructor(value: unknown): value is Constructor<unknown> {
  return typeof value === 'function' && value.prototype instanceof Model;
}

/**
 * @description Checks whether a value is a lazy model loader.
 * @summary A loader is a function without a `prototype`; `ModelLoader` returns a promise for a model constructor.
 * @param {unknown} model - Candidate model source.
 * @returns {boolean} Whether `model` is a lazy model loader.
 * @function isModelLoader
 * @memberOf module:lib/engine/decorators
 */
export function isModelLoader(model: unknown): model is ModelLoader {
  return typeof model === 'function' && !('prototype' in model);
}

/**
 * @description Resolves a decaf {@link CoreService} or {@link ModelService} for use as an Angular property initializer.
 * @summary Angular analogue of for-nest's `@Service()` parameter decorator, adapted to Angular's `inject()` property
 * initializer pattern (e.g. `private svc = injectService(MyService)`). Resolves from decaf's `Injectables` registry
 * rather than Angular's DI tree, so no Angular provider registration is required.
 *
 * - `injectService(SomeModel)` returns the `ModelService<SomeModel>` singleton via {@link ModelService.forModel}.
 * - `injectService(SomeServiceClass)` or `injectService('alias')` returns the matching decaf {@link CoreService}
 *   via {@link CoreService.get}.
 *
 * @param {string | Constructor} key - Model constructor (resolves a `ModelService`), service constructor, or registry alias.
 * @returns {ModelService | CoreService} The model service for a model constructor, or the registered service for a service constructor or alias.
 * @throws {InternalError} When `key` is nullish.
 * @function injectService
 * @example
 * ```typescript
 * @Component({ template: '' })
 * class ProductComponent {
 *   private modelService = injectService(Product);
 *   private authService = injectService(AuthService);
 *   private aliasService = injectService('auth');
 * }
 * ```
 * @category Decorators
 */
export function injectService<M extends Model<boolean>>(model: Constructor<M>): ModelService<M>;
export function injectService<S extends CoreService>(service: Constructor<S>): S;
export function injectService<S extends CoreService>(alias: string): S;
export function injectService(key: string | Constructor<unknown>): unknown {
  if (key == null) throw new InternalError(`injectService() requires a model class, service class, or alias string`);
  if (typeof key === 'string') return CoreService.get(key);
  if (isModelConstructor(key)) return ModelService.forModel(key as Constructor<Model>);
  return CoreService.get(key);
}

/**
 * @description Resolves a decaf {@link CoreRepository} for a Model for use as an Angular property initializer.
 * @summary Angular analogue of for-nest's `@Repository()` parameter decorator, adapted to Angular's `inject()`
 * property initializer pattern (e.g. `private repo = injectRepository(Product)`). Resolves via
 * {@link CoreRepository.forModel} from decaf's registry rather than Angular's DI tree.
 *
 * @template M extends Model
 * @param {Constructor<M>} model - Model class to resolve a repository for.
 * @param {string} [flavour] - Optional adapter flavour or alias forwarded to {@link CoreRepository.forModel}.
 * @returns {DecafRepository<M>} The repository resolved for `model` and `flavour`.
 * @throws {InternalError} When `model` is nullish.
 * @function injectRepository
 * @example
 * ```typescript
 * @Component({ template: '' })
 * class ProductComponent {
 *   private repo = injectRepository(Product);
 *   private pgRepo = injectRepository(Product, 'postgres');
 * }
 * ```
 * @category Decorators
 */
export function injectRepository<M extends Model>(model: Constructor<M>, flavour?: string): DecafRepository<M> {
  if (model == null) throw new InternalError(`injectRepository() requires a model class`);
  return CoreRepository.forModel(model, flavour);
}

// replaced by uidecorators/@uipage (2026-09-29)
// /**
//  * @description Metadata key under which `@UiRoute` configs are recorded.
//  * @summary Stored per class through the {@link Metadata} store, as an array of
//  * {@link RecordedUiRoute} entries in field declaration order.
//  * @memberOf module:lib/engine/decorators
//  */
// export const UIROUTE_METADATA_KEY = Metadata.key('uiroutes', 'routes');
//
// /**
//  * @description Records a route config on the decorated class field.
//  * @summary Property decorator applied to fields of a plain class. Each application stores
//  * `{ prop, config }` in the class {@link Metadata} under {@link UIROUTE_METADATA_KEY}, in field
//  * declaration order (the order TypeScript applies property decorators). {@link provideDecafRoutes}
//  * reads the recorded configs and transforms them into Angular routes.
//  * @param {UiRouteConfig} config - Route configuration: every Angular `Route`/`IDcfRouteOptions` field
//  * plus `model`, `views`, `operation`, `handlers` and `showMenu`.
//  * @return {PropertyDecorator} The property decorator.
//  * @function UiRoute
//  * @memberOf module:lib/engine/decorators
//  * @example
//  * export class AppRoutes {
//  *   @UiRoute({ path: '', redirectTo: 'dashboard', pathMatch: 'full' })
//  *   root!: UiRouteConfig;
//  *
//  *   @UiRoute({
//  *     path: 'Categories',
//  *     model: 'CategoryModel',
//  *     menu: { label: 'menu.categories', icon: 'ti-tag' },
//  *     views: { list: { tag: 'ngx-decaf-list', props: { createButton: true } } },
//  *   })
//  *   categories!: UiRouteConfig;
//  * }
//  */
// export function UiRoute(config: UiRouteConfig): PropertyDecorator {
//   return (target: object, propertyKey: string | symbol) => {
//     const clazz = (typeof target === 'function' ? target : target.constructor) as Constructor;
//     const recorded = ((Metadata.get(clazz, UIROUTE_METADATA_KEY) as RecordedUiRoute[] | undefined) ?? []).slice();
//     recorded.push({ prop: String(propertyKey), config });
//     Metadata.set(clazz, UIROUTE_METADATA_KEY, recorded);
//   };
// }
