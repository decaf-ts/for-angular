/**
 * @module lib/engine/interfaces
 * @description Public contracts for renderer and route-engine state.
 * @summary Defines model support, route view configuration, render sessions and component
 * materialization interfaces shared by the page and renderer layers.
 */
import type { ComponentRef, Injector, TemplateRef, Type, ViewContainerRef } from '@angular/core';
import type { RouteReuseStrategy, RouterFeatures } from '@angular/router';
import type { CrudOperations } from '@decaf-ts/db-decorators';
import type { Constructor } from '@decaf-ts/decoration';
import type { Model } from '@decaf-ts/decorator-validation';
import type { Unsubscribable } from 'rxjs';
import type { DcfPageComponent } from '../components/page/page.component';
import type { IDcfRouteOptions as IDcfAngularRouteOptions, IDecafMenuConfig } from '../shared/interfaces';
import type { ComponentProp, FormParent, HandlerLike, KeyValue } from '../shared/types';
import type { RenderDefinition } from './types';
import type { ModelLoader } from './uidecorators/types';

/**
 * @description Decoration support available for one readable model source.
 * @interface IDcfModelSupport
 * @memberOf module:lib/engine/interfaces
 */
export interface IDcfModelSupport {
  /** @description Whether the model declares a `@uimodel` form. */
  /** @type {boolean} */
  form: boolean;
  /** @description Whether the model declares a `@uilistmodel` list. */
  /** @type {boolean} */
  list: boolean;
}

/**
 * @description Options accepted by {@link provideDecafRoutes}.
 * @summary Configures the router features applied on top of the mandatory
 * `withComponentInputBinding()`, the `RouteReuseStrategy` (Ionic's by default, `false` to omit),
 * the menu configuration forwarded to `provideDecafMenu`, and the lazy loader used for the
 * default agnostic page (the lib ships no default page component yet, so consumers must supply
 * it).
 * @interface IDcfRouteOptions
 * @memberOf module:lib/engine/types
 */
export interface IDcfRoutesOptions {
  /** @description Menu configuration forwarded to `provideDecafMenu`. */
  menu?: IDecafMenuConfig;
  /** @description Extra router features appended after `withComponentInputBinding()`. */
  features?: RouterFeatures[];
  /** @description `RouteReuseStrategy` class (default `IonicRouteStrategy`); `false` omits it. */
  reuseStrategy?: Type<RouteReuseStrategy> | false;
  /**
   * @description Optional override of the default page, used as `loadComponent` on routable
   * routes that declare none. Defaults to the library's lazy `DcfPageComponent`.
   */
  pageComponent?: () => Promise<Type<unknown>>;
}

/** @description Source definition that asks the renderer to resolve and render a model. */
export interface IDcfModelSource {
  /** @description Discriminant identifying this source as model-backed. */
  kind: 'model';
  /** @description Model instance to render or model name to resolve through the engine. */
  model: Model | string;
}

/** @description Source definition that asks the renderer to instantiate a component directly. */
export interface IDcfComponentSource {
  /** @description Discriminant identifying this source as component-backed. */
  kind: 'component';
  /** @description Component selector or Angular component type to instantiate. */
  component: string | Type<unknown>;
  /** @description Initial properties assigned to the component inputs. */
  props?: KeyValue;
  /** @description Child render definitions materialized beneath the component. */
  children?: RenderDefinition[];
}

/** @description Either a model-backed source or a direct component source. */
export type IDcfRenderSource = IDcfModelSource | IDcfComponentSource;

/** @description Complete set of inputs used to start a rendering session. */
export interface IDcfRenderRequest {
  /** @description Model or component definition that determines what the engine renders. */
  source: IDcfRenderSource;
  /** @description CRUD operation applied to the rendered model, when applicable. */
  operation?: CrudOperations | string;
  /** @description Optional explicit tag override for a model-backed source. */
  tag?: string | Type<unknown>;
  /** @description Root handlers that override matching decorated keys before engine resolution. */
  handlers?: Record<string, HandlerLike>;
  /** @description Additional values made available to renderers as global inputs. */
  globals?: Record<string, unknown>;
  /** @description View container that owns dynamically created component views. */
  vcr?: ViewContainerRef;
  /** @description Injector used to create the rendered component tree. */
  injector: Injector;
  /** @description Optional DOM nodes or template used as rendering content. */
  template?: Node[] | TemplateRef<unknown>;
  /** @description Parent form context inherited by rendered form controls. */
  parentForm?: FormParent;
}

/** @description Mutable lifecycle context shared by all components in one render tree. */
export interface IDcfRenderSession {
  /** @description CRUD operation inherited by components in this session. */
  readonly operation?: CrudOperations | string;
  /** @description Injector associated with the render tree. */
  readonly injector: Injector;
  /** @description Model resolved for the render tree, when model rendering is used. */
  model?: Model;
  /** @description Root form parent shared by the render tree, when present. */
  formGroup?: FormParent;
  /** @description Properties inherited by child components. */
  parentProps?: KeyValue;
  /** @description Shared values exposed as global renderer inputs. */
  globals?: KeyValue;
  /** @description Event sink used by the owning renderer directive to forward child events. */
  sink?: (event: { component: string; name: string; event: unknown }) => void;
  /** @description Component references created by the session and destroyed with it. */
  readonly componentRefs: ComponentRef<unknown>[];
  /** @description RxJS subscriptions owned by the session. */
  readonly subscriptions: Unsubscribable[];
  /** @description Whether session teardown has already completed. */
  readonly destroyed: boolean;
  /** @description Registers a component reference for session-managed destruction. */
  track(ref: ComponentRef<unknown>): void;
  /** @description Removes a component reference from session-managed destruction. */
  untrack(ref: ComponentRef<unknown>): void;
  /** @description Registers a subscription for session-managed unsubscription. */
  addSubscription(subscription: Unsubscribable): void;
  /** @description Registers custom teardown work for session destruction. */
  addTeardown(teardown: () => void): void;
  /** @description Releases the session's component references, subscriptions, and teardowns. */
  destroy(): void;
}

/** @description Materialized component and resolved inputs returned by a render operation. */
export interface IDcfRenderResult {
  /** @description Angular component type selected for materialization. */
  componentType?: Type<unknown>;
  /** @description Angular reference for the created component, when materialized. */
  componentRef?: ComponentRef<unknown>;
  /** @description Component instance returned by materialization. */
  instance?: unknown;
  /** @description Final input values resolved for the component. */
  inputs: KeyValue;
  /** @description Child component definitions associated with the result. */
  children: RenderDefinition[];
  /** @description Effective CRUD operation for the result. */
  operation?: CrudOperations | string;
  /** @description Form group associated with the rendered component, when available. */
  formGroup?: FormParent;
  /** @description Session that owns resources created for this result. */
  session: IDcfRenderSession;
}

/** @description Route view configured with an optional model source, tag override and props. */
export interface IDcfUiRouteView {
  /** @description Renderer tag used to materialize the route view, when explicitly selected. */
  tag?: string;

  /** @description Model source accepted in route configuration. */
  model?: string | Constructor<Model> | Model | ModelLoader;

  /** @description Properties passed to the selected renderer. */
  props?: KeyValue;

  /** @description Global input values for the selected renderer. */
  globals?: KeyValue;

  /** @description Renderer configuration used for list operations. */
  list?: IDcfUiRouteView;

  /** @description Renderer configuration used for CRUD operations. */
  crud?: IDcfUiRouteView;
}

/** @description Resolved route view passed by the page to the renderer. */
export interface IDcfPageView extends IDcfUiRouteView {
  /** @description Resolved model name or instance accepted by the renderer. */
  model?: string | Model;
}

/**
 * @description Route configuration consumed by the Decaf Angular model-page transformation.
 * @summary Extends Angular route configuration with model identity and view configuration.
 * Either `views: { list, crud }` or top-level `list`/`crud` shorthand is accepted. When both
 * declare the same view, shorthand fields override matching `views` fields; nested props merge
 * with shorthand values winning matching keys. The route transformer emits one merged `views`
 * object for the page.
 * @interface IDcfUiRouteConfig
 * @memberOf module:lib/engine/interfaces
 */
export interface IDcfUiRouteConfig extends Omit<IDcfAngularRouteOptions, 'children'> {
  /** @description Registered model name, constructor or lazy constructor loader for this route. */
  model?: string | Constructor<Model> | ModelLoader;
  /** @description Optional list and CRUD renderer tags and their input props. */
  views?: IDcfPageView;
  /** @description List view shorthand merged over `views.list` when both are declared. */
  list?: IDcfUiRouteView;
  /** @description CRUD view shorthand merged over `views.crud` when both are declared. */
  crud?: IDcfUiRouteView;
  /** Forces (`true`) or suppresses (`false`) the CRUD children expansion; unset keeps the decoration-driven decision. */
  isCrud?: boolean;
  /** @description CRUD operation selected for the route. */
  operation?: CrudOperations;
  /** @description Model identifier supplied to the model page. */
  modelId?: string;
  /** @description Event handlers available to the rendered page; class values resolve in the engine. */
  handlers?: Record<string, HandlerLike>;
  /** @description Whether the shell lateral menu is visible for this route; deepest defined route value wins. */
  showMenu?: boolean;
  /** @description Whether the shell header is visible for this route, independent of `showMenu`; defaults to true and deepest defined route value wins. */
  showHeader?: boolean;
  /** @description Nested route configs or component constructor used for child routes. */
  children?: IDcfUiRouteConfig[] | Constructor<unknown>;
  /** @description Inputs assigned to the generated page component. */
  page?: ComponentProp<DcfPageComponent>;
  /**
   * @description CRUD operations the route blocks.
   * @summary Tolerated here; `@uiguard` is the recommended place for access rules and wins over
   * this value.
   */
  blockOperations?: unknown;
  /** @description Access requirement read by the app guard; prefer `@uiguard`, which wins. */
  requires?: unknown;
  /** @description Roles read by the app guard; prefer `@uiguard`, which wins. */
  roles?: unknown;
  /** @description Namespaces read by the app guard; prefer `@uiguard`, which wins. */
  namespaces?: unknown;

  [k: string]: unknown;
}
