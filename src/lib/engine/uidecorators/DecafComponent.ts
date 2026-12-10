import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import { LoggedClass } from '@decaf-ts/logging';
import {
  DecafEventHandler,
  DecafTranslateService,
  UIEventHandler,
  UIEventProperty,
  UIFunctionLike,
  isClassConstructor,
} from '@decaf-ts/ui-decorators';
import type { Signal } from '@angular/core';

/**
 * @description Resolved callbacks of a component, keyed by handler or event name.
 * @summary The one type behind the `events` and `handlers` registries, shared by the base class and
 * by the overrides of the local directives. The upstream component keeps a plain record; the local
 * directives expose that record through an Angular model signal.
 * @typedef CallbackRegistry
 * @memberOf module:lib/engine/uidecorators/DecafComponent
 */
export type CallbackRegistry = Record<string, UIFunctionLike>;

/**
 * @description A registry as a component member holds it: the {@link CallbackRegistry} record, or
 * the signal that exposes it.
 * @summary The local directives expose their registries through an Angular model signal, so the
 * base class declares each registry with this type.
 * @typedef CallbackRegistrySource
 * @memberOf module:lib/engine/uidecorators/DecafComponent
 */
export type CallbackRegistrySource = CallbackRegistry | Signal<CallbackRegistry>;

/**
 * @description Resolves one event factory into its callback.
 * @summary The factory is invoked once. When it returns a class, the member named like the event key is the
 * callback (none when the class has no such member). Any other result keeps the original function, so an
 * inline arrow receives the hook arguments later, exactly like upstream. DIVERGENCE vs upstream (owner decision
 * 2026-10-07): a factory returning a promise (`async () => Class`) also resolves the class; when the promise
 * settles with neither a class nor a function, the original function is the callback, as it is upstream.
 * @param key - Event name, also the class member that handles it.
 * @param fn - Event factory declared by the decorator.
 * @return The callback, or undefined when the resolved class has no member for the key.
 */
export function resolveEvent(key: string, fn: UIFunctionLike): UIFunctionLike | undefined {
  const evt = fn();
  if (evt && typeof (evt as { then?: unknown }).then === 'function') {
    return async function (this: unknown, ...args: unknown[]): Promise<unknown> {
      const resolved = await evt;
      if (isClassConstructor<Record<string, UIFunctionLike | undefined>>(resolved)) {
        return new resolved()[key]?.apply(this, args);
      }
      return ((typeof resolved === 'function' ? resolved : fn) as UIFunctionLike).apply(this, args);
    };
  }
  if (isClassConstructor<Record<string, UIFunctionLike | undefined>>(evt)) {
    return new evt()[key] as UIFunctionLike | undefined;
  }
  return fn;
}

/**
 * @description Resolves one handler declaration into its callback.
 * @summary A handler class is instantiated and its member named like the key is the callback; when the class
 * has no such member, `handle` is used. Plain functions are kept as is. The callback is unbound: callers bind it
 * to the component when they invoke it.
 * @param key - Handler name, also the class member that handles it.
 * @param fn - Handler declared by the decorator (class or function).
 * @return The callback.
 */
export function resolveHandler(key: string, fn: UIFunctionLike): UIFunctionLike {
  if (!isClassConstructor<DecafEventHandler>(fn)) return fn;
  const clazz = new fn() as DecafEventHandler;
  return (key in clazz ? clazz[key as keyof DecafEventHandler] : clazz.handle) as UIFunctionLike;
}

/**
 * @description Writes resolved callbacks into an `events` or `handlers` registry.
 * @summary The registry is a plain record in the upstream component and an Angular model signal in the local
 * directive, so both shapes are accepted: a signal-backed registry is merged through its `update`, a plain
 * record is assigned key by key.
 * @param registry - Registry to write into.
 * @param resolved - Callbacks keyed by event name.
 */
export function writeRegistry(registry: unknown, resolved: UIEventProperty): void {
  if (typeof registry === 'function' && 'update' in registry) {
    (registry as { update(fn: (value: UIEventProperty) => UIEventProperty): void }).update(
      (current: UIEventProperty) => ({ ...current, ...resolved })
    );
  } else if (registry && typeof registry === 'object') {
    Object.assign(registry, resolved);
  }
}

/**
 * @description Runs the `render` hooks of a component: handlers first, then events.
 * @summary Same as the upstream `beforeInitialize`: each hook is awaited and bound to the component, and is
 * called as `(component, name, value)`. Registries are read from the instance, as a signal or a plain record.
 * @param instance - Component whose resolved registries hold the hooks.
 * @param name - Component name handed to the hooks.
 * @param value - Component value handed to the hooks.
 */
export async function runRenderHooks(instance: unknown, name: unknown, value: unknown): Promise<void> {
  const component = instance as Record<string, unknown>;
  for (const key of ['handlers', 'events']) {
    const registry = typeof component[key] === 'function' ? component[key]() : component[key];
    const hook = registry?.['render'];
    if (typeof hook === 'function') await hook.bind(instance)(instance, name, value);
  }
}

/**
 * @description Base class for all Decaf UI components
 * @summary Base class for all Decaf UI components, providing common state management,
 * logging, localization, navigation hooks, CRUD context metadata, and
 * repository integration used by higher-level decorators and renderers.
 */
export abstract class DecafComponent<M extends Model> extends LoggedClass {
  model: unknown;

  /**
   * @description Primary key value of the current model instance.
   * @summary Specifies the primary key value for the current model record being displayed or
   * manipulated by the component. This identifier is used for CRUD operations that target
   * specific records, such as read, update, and delete operations. The value corresponds to
   * the field designated as the primary key in the model definition.
   */
  modelId?: unknown;

  /**
   * @description Pre-built filtering expression applied to repository queries.
   * @summary Supply a custom `AttributeOption` to control how records are constrained. When omitted,
   * the directive derives a condition from `filterBy` or `pk`, comparing it against `modelId`.
   */
  filter!: unknown;

  /**
   * @description Model field used when generating the default condition.
   * @summary Indicates which key should be compared to `modelId` when `filter` is not provided.
   * Defaults to the configured primary key so overrides are only needed for custom lookups.
   */
  filterBy!: unknown;

  /**
   * @description The CRUD operation type to be performed on the model.
   * @summary Specifies which operation (Create, Read, Update, Delete) this component instance
   * should perform. This determines the UI behavior, form configuration, and available actions.
   * The operation affects form validation, field availability, and the specific repository
   * method called during data submission.
   *
   * @type {OperationKeys}
   */
  operation?: unknown;

  /**
   * @description Router instance for programmatic navigation.
   * @summary Injected Router service used for programmatic navigation between routes
   * in the application. This service enables navigation to different views and operations,
   * handles route parameters, and manages the browser's navigation history.
   * @protected
   */
  router?: unknown;

  /**
   * @description Name identifier for the component instance.
   * @summary Provides a string identifier that can be used to name or label the component
   * instance. This name can be used for debugging purposes, logging, or to identify specific
   * component instances within a larger application structure. It serves as a human-readable
   * identifier that helps distinguish between multiple instances of the same component type.
   */
  name!: unknown;

  /**
   * @description Parent component identifier for hierarchical component relationships.
   * @summary Specifies the identifier of the parent component in a hierarchical component structure.
   * This property establishes a parent-child relationship between components, allowing for
   * proper nesting and organization of components within a layout. It can be used to track
   * component dependencies and establish component hierarchies for rendering and event propagation.
   */
  childOf!: unknown;

  /**
   * @description Unique identifier for the component instance.
   * @summary A unique identifier automatically generated for each component instance.
   * This UID is used for DOM element identification, component tracking, and debugging purposes.
   * By default, it generates a random 16-character value, but it can be explicitly set via input.
   */
  uid?: unknown;

  /**
   * @description Primary key field name for the data model.
   * @summary Specifies which field in the model should be used as the primary key.
   * This is typically used for identifying unique records in operations like update and delete.
   * If not explicitly set, it defaults to the repository's configured primary key or 'id'.
1   */
  pk!: unknown;

  /**
   * @description Translation service for application internationalization.
   * @summary Injected service that provides translation capabilities for UI text.
   * Used to translate button labels, validation messages, and other text content based
   * on the current locale setting, enabling multilingual support throughout the application.
   * @protected
   */
  translateService!: DecafTranslateService | unknown;

  /**
   * @description Angular change detection service for manual change detection control.
   * @summary Injected service that provides manual control over change detection cycles.
   * This is essential for ensuring that programmatic DOM changes (like setting accordion
   * attributes) are properly reflected in the component's state and trigger appropriate
   * view updates when modifications occur outside the normal Angular change detection flow.
   * @protected
   */
  protected changeDetectorRef?: unknown;

  /**
   * @description Controls field visibility based on CRUD operations.
   * @summary Can be a boolean or an array of operation keys where the field should be hidden.
   */
  hidden?: unknown;

  /**
   * @description Label for the file upload field.
   * @summary Provides a user-friendly label for the file upload input.
   */
  label?: unknown;

  /**
   * @description Whether the field is read-only.
   */
  readonly?: unknown;

  /**
   * @description Flag to enable or disable dark mode support for the component.
   * @summary When enabled, the component will automatically detect the system's dark mode
   * preference using the media service and apply appropriate styling classes. This flag
   * controls whether the component should respond to dark mode changes and apply the
   * dark palette class to its DOM element. By default, dark mode support is disabled.
   * @protected
   */
  protected enableDarkMode: unknown = true;

  /**
   * @description Flag to enable or disable dark mode support for the component.
   * @summary When enabled, the component will automatically detect the system's dark mode
   * preference using the media service and apply appropriate styling classes. This flag
   * controls whether the component should respond to dark mode changes and apply the
   * dark palette class to its DOM element. By default, dark mode support is disabled.
   * @protected
   */
  protected isDarkMode: unknown = false;

  /**
   * @description Current locale identifier for component internationalization.
   * @summary Specifies the locale code (e.g., 'en-US', 'pt-BR') used for translating UI text
   * and formatting data according to regional conventions. This property can be set to override
   * the default application locale for this specific component instance, enabling per-component
   * localization when needed.
   */
  locale?: unknown;

  /**
   * @description Configuration for list item rendering behavior.
   * @summary Defines how list items should be rendered in the component.
   * This property holds a configuration object that specifies the tag name
   * and other properties needed to render list items correctly. The tag property
   * identifies which component should be used to render each item in a list.
   * Additional properties can be included to customize the rendering behavior.
   */
  item: unknown = { tag: '' };

  /**
   * @description Dynamic properties configuration for runtime customization.
   * @summary Contains key-value pairs of dynamic properties that can be applied to the component
   * at runtime. This flexible configuration object allows for dynamic property assignment without
   * requiring explicit input bindings for every possible configuration option. Properties from
   * this object are parsed and applied to the component instance through the parseProps method,
   * enabling customizable component behavior based on external configuration.
   */
  props: unknown = {};

  /**
   * @description Base route path for component navigation.
   * @summary Defines the base route path used for navigation actions related to this component.
   * This is often used as a prefix for constructing navigation URLs when transitioning between
   * different operations or views. The route helps establish the component's position in the
   * application's routing hierarchy.
   */
  route?: unknown = '';

  /**
   * @description Controls whether borders are displayed around the component.
   * @summary Boolean flag that determines if the component should be visually outlined with borders.
   * When true, borders are shown to visually separate the component from surrounding content.
   */
  borders: unknown = false;

  /**
   * @description Component name identifier for logging and localization contexts.
   * @summary Stores the component's name which is used as a key for logging contexts
   * and as a base for locale resolution.
   * @protected
   */
  protected componentName?: string;

  /**
   * @description Root key for component locale context resolution.
   * @summary Defines the base key used to resolve localization contexts for this component.
   * If not explicitly provided, it defaults to the component's name. This key is used to
   * load appropriate translation resources and locale-specific configurations.
   * @protected
   */
  protected localeRoot?: string;

  /**
   * @description Current value of the component.
   * @summary Can be a string, number, date, or array of string or objects.
   */
  value?: unknown;

  /**
   * @description Reference to CRUD operation constants for template usage.
   * @summary Exposes the OperationKeys enum to the component template, enabling
   * conditional rendering and behavior based on operation types. This protected
   * readonly property ensures that template logic can access operation constants
   * while maintaining encapsulation and preventing accidental modification.
   * @protected
   * @readonly
   * @return {OperationKeys} The enum itself, for comparisons in the template.
   */
  protected get OperationKeys(): typeof OperationKeys {
    return OperationKeys;
  }

  /**
   * @description Initialization status flag for the component.
   * @summary Tracks whether the component has completed its initialization process.
   * This flag is used to prevent duplicate initialization and to determine if
   * certain operations that require initialization can be performed.
   * @default false
   */
  protected initialized: unknown = false;

  /** @description Event callback registry populated by {@link parseEvents}. */
  public events: CallbackRegistrySource = {};

  /** @description Decorator handler registry populated by {@link parseHandlers}. */
  public handlers: CallbackRegistrySource = {};

  /** @description Creates an uninitialized component base. */
  protected constructor() {
    super();
  }

  /** @description Logs a component render request. */
  async render(...args: unknown[]): Promise<void> {
    this.log.for(this.render).info(`render for ${this.componentName} with ${JSON.stringify(args)}`);
  }

  async refresh(...args: unknown[]): Promise<void> {
    this.log.for(this.refresh).info(`Refresh called with args: ${args}`);
  }

  /**
   * Asynchronously initializes the component with the provided arguments.
   * This method sets the `initialized` property to `true` once the initialization is complete.
   *
   * @param args - A variable number of arguments of unknown types that can be used for initialization.
   * @returns A promise that resolves when the initialization is complete.
   */

  async initialize(...args: unknown[]): Promise<void> {
    this.initialized = true;
  }

  /**
   * Translates content based on the provided arguments.
   * Logs the translation request with the component name and arguments.
   *
   * @param args - A variable number of arguments used for translation.
   * @returns A promise that resolves with the translation result.
   */
  /** @description Logs a translation request for the component. */
  async translate(...args: unknown[]): Promise<unknown> {
    this.log.for(this.translate).info(`translate for ${this.componentName} with ${JSON.stringify(args)}`);
    return undefined;
  }

  /** @description Logs a preview request. */
  preview: object = async (...args: unknown[]): Promise<void> => {
    this.log.for(this.preview).debug(`Preview called with args: ${args}`);
  };

  // async process(...args: unknown[]): Promise<any> {
  //   this.log.for(this.process).debug(`Process called with args: ${args}`);
  // }

  // async batchOperation(...args: unknown[]): Promise<any> {
  //   this.log
  //     .for(this.batchOperation)
  //     .debug(`BatchOperation called with args: ${args}`);
  // }

  /**
   * Submits data or performs an action associated with the component.
   *
   * @param args - A variable number of arguments of any type to be passed to the submit operation.
   * @returns A promise that resolves with the result of the submit operation.
   */
  async submit(...args: unknown[]): Promise<unknown> {
    this.log.for(this.submit).info(`submit for ${this.componentName} with ${JSON.stringify(args)}`);
    return undefined;
  }

  /**
   * @description Normalizes handler definitions into executable functions.
   * @summary A handler class is instantiated and its method named like the key becomes the registered
   * handler; when the class has no such member, `handle` is used. Plain functions are stored as is.
   * The registered functions are unbound: the render hook binds them to the component when it calls them.
   * @param handlers - Dictionary of handler names mapped to functions or handler constructors.
   * @param instance - Component that receives the resolved handlers.
   * @return The resolved handlers keyed by name.
   */
  protected parseHandlers(handlers: UIEventProperty, instance: DecafComponent<Model>): UIEventProperty {
    const result: UIEventProperty = {};
    Object.entries(handlers).forEach(([key, fn]) => {
      result[key] = resolveHandler(key, fn as UIFunctionLike);
    });
    writeRegistry((instance as unknown as Record<string, unknown>)['handlers'], result);
    return result;
  }

  /**
   * @description Registers event callbacks on the component instance.
   * @summary Each value is a factory resolved by {@link resolveEvent}; the callbacks are written into the
   * `events` registry of the instance.
   * @param events - Dictionary of event names mapped to function factories.
   * @param instance - Component that receives the resolved events.
   * @return The resolved events keyed by name.
   */
  protected parseEvents(events: UIEventProperty, instance: DecafComponent<Model>): UIEventProperty {
    const result: UIEventProperty = {};
    Object.entries(events).forEach(([key, fn]) => {
      const handler = resolveEvent(key, fn as UIFunctionLike);
      if (handler) result[key] = handler;
    });
    writeRegistry((instance as unknown as Record<string, unknown>)['events'], result);
    return result;
  }
}
