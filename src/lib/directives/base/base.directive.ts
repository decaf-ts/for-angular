/**
 * @module lib/directives/DcfBaseDirective
 * @description Base directive for Decaf Angular components.
 * @summary Abstract foundation providing shared reactive state, dark mode management, event routing, property mapping, and lifecycle hooks.
 */

import {
  ChangeDetectorRef,
  type ComponentRef,
  computed,
  Directive,
  effect,
  ElementRef,
  EnvironmentInjector,
  inject,
  input,
  InputSignal,
  InputSignalWithTransform,
  isSignal,
  ModelSignal,
  model as ngModel,
  OnDestroy,
  output,
  Renderer2,
  Signal,
  signal,
  untracked,
  viewChild,
  WritableSignal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationStart, Router } from '@angular/router';
import { CrudOperations, OperationKeys, PrimaryKeyType } from '@decaf-ts/db-decorators';
import { Model, ModelConstructor } from '@decaf-ts/decorator-validation';
import { UIKeys, type UIVisibilityProps } from '@decaf-ts/ui-decorators';
import { debounceTime, fromEvent, shareReplay, Subject } from 'rxjs';
import type { IDcfRenderSession } from '../../engine/interfaces';
import { injectRepository } from '../../engine/decorators';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { DecafComponent, type CallbackRegistry, runRenderHooks } from '../../engine/uidecorators/DecafComponent';
import { getLocaleContext } from '../../i18n';
import { NgxRouterService, NgxTranslateService } from '../../services';
import { NgxMediaService } from '../../services/media/media.service';
import { AngularEngineKeys, BaseComponentProps, WindowColorSchemes } from '../../shared/constants';
import { generateRandomValue, getWindow } from '../../shared/helpers';
import type { IBaseCustomEvent, ICrudFormEvent } from '../../shared/interfaces';
import type { KeyValue, MapperLike, PropsMapperFn, WindowColorScheme } from '../../shared/types';
import { isOperationAllowed } from './helpers';

/**
 * @description Abstract base directive for Decaf Angular components.
 * @summary Supplies shared reactive inputs, model and form state, translation and routing access,
 * dark-mode synchronization, event outputs, dynamic property mapping and lifecycle hooks.
 * @class DcfBaseDirective
 * @example
 * ```typescript
 * class ProductComponent extends DcfBaseDirective {}
 * ```
 * @mermaid
 * sequenceDiagram
 *   Component->>DcfBaseDirective: initialize()
 *   DcfBaseDirective->>DcfBaseDirective: parseProps() and beforeInitialize()
 *   DcfBaseDirective-->>Component: Mark initialized and detect changes
 */

@Directive({ host: { '[attr.id]': 'uid()' } })
export abstract class DcfBaseDirective extends DecafComponent<Model> implements OnDestroy {
  /**
   * @description Whether a hidden node/subtree should still be created hidden and participate in form controls.
   */
  readonly includeHidden = input<boolean>(false);

  /**
   * @description Contract-v2 resolved visibility decision (`{ hidden: boolean }`).
   * @summary Build time: the engine writes the resolved decision (`componentRef.setInput`, which writes
   * model signals like inputs). After render it stays writable so a handler can show or hide the field
   * live (`sibling.visibility.set({ hidden: true })`); `isHidden` and the field template react to the
   * signal. It is the single show/hide mechanism for fields; `hidden`/`visibility` authored metadata is
   * still resolved by `resolveDefinitionVisibility` at build time.
   * @type {ModelSignal<UIVisibilityProps | undefined>}
   */
  readonly visibility = ngModel<UIVisibilityProps | undefined>(undefined);

  /**
   * @description Owning render session of the tree that created this node.
   * @summary Supplied by the engine when it materializes the node (`NgxRenderingEngine` writes the
   * session into every declared `session` input) and forwarded to descendants by the templates that
   * render them, so the whole tree shares one teardown owner and one form group. Consumers read it
   * for the root form group and for {@link findElement}; a node rendered outside the engine (direct
   * `TestBed.createComponent` usage) receives nothing and the input stays `undefined`.
   * @type {InputSignal<IDcfRenderSession | undefined>}
   */
  readonly session = input<IDcfRenderSession | undefined>(undefined);

  /**
   * @description Explicit page title override.
   * @summary When set, {@link DcfPageDirective.pageTitle} returns it verbatim instead of
   * resolving the `${locale}.*` i18n key. Empty by default, keeping the locale-driven title.
   * The transform maps `undefined` back to the default: routed pages receive `undefined` for
   * inputs the route does not carry (L-076), which would otherwise erase the default.
   * @type {InputSignal<string>}
   * @default ''
   */
  readonly title = input('', { transform: (value?: string) => value ?? '' });

  /**
   * @description Controls whether the page title is translated.
   * @summary Route input binding can write `undefined` when the route does not provide this value;
   * the transform preserves the default `true` while still honoring explicit `false` and `true`.
   * @type {InputSignal<boolean>}
   * @default true
   */
  readonly translatable = input(true, {
    transform: (value: boolean | undefined) => value ?? true,
  });

  /** @description Optional title resolved for display by consumers of the base directive. */
  finalTile?: string;

  /**
   * @description Reference to the component's native DOM element.
   * @summary Resolves the view child named `component` for DOM-related behavior after the view is rendered.
   * @type {Signal<ElementRef | undefined>}
   */
  viewComponent = viewChild<ElementRef>('component');

  /**
   * @description Internal reactive signal snapshot of component props.
   * @summary Stores the most recently initialized property map independently from the public `props` model signal.
   * @type {WritableSignal<KeyValue>}
   */
  propsSignal?: WritableSignal<KeyValue> = signal<KeyValue>({});

  /**
   * @description Name identifier for the component instance.
   * @summary Supplies the logical component name used by handlers, locale resolution, and component metadata.
   * @type {InputSignal<string>}
   */
  override name = input<string>('');

  /**
   * @description Additional CSS class names for styling.
   * @summary Contains caller-provided classes appended to the component's base class by `elementClass`.
   * @type {InputSignal<string>}
   */
  className = input<string>('');

  /**
   * @description Base CSS class name for the component.
   * @summary Contains the stable class prefix combined with `className` for host styling.
   * @type {InputSignal<string>}
   */
  baseClassName = input<string>('');

  /**
   * @description Filter parameters for data fetching.
   * @summary Holds caller-supplied query parameters that derived data directives can use during repository requests.
   * @type {ModelSignal<KeyValue>}
   */
  params = ngModel({});

  /**
   * @description Optional mapper function for request parameters.
   * @summary Provides a callback that can transform parameter values before a derived directive performs a request.
   * @type {InputSignal<Function>}
   */
  paramsMapper = input<((...args: unknown[]) => unknown) | undefined>();

  /**
   * @description The CRUD operation type to be performed.
   * @summary Tracks the operation currently associated with the component, or an empty string when none is selected.
   * @type {ModelSignal<CrudOperations | ''>}
   */
  override operation: ModelSignal<string> = ngModel<string>('');

  /**
   * @description Available CRUD operations for this component instance.
   * @summary Lists the operations that the component may expose, defaulting to the read operation.
   * @type {InputSignal<CrudOperations[]>}
   */
  operations: InputSignalWithTransform<CrudOperations[], CrudOperations[] | undefined> = input<
    CrudOperations[],
    CrudOperations[] | undefined
  >([OperationKeys.READ], { transform: (operations) => operations ?? [OperationKeys.READ] });

  /**
   * @description CRUD operations hidden by the active route.
   * @summary Stores route-level operations that the page must not offer to the UI. A routed
   * component may receive `undefined` when no route data key exists, so readers normalize it to
   * an empty list.
   * @type {InputSignal<CrudOperations[]>}
   * @default []
   */
  blockOperations = input<CrudOperations[]>([]);

  /**
   * @description Data model or model name for component operations.
   * @summary The data model that this component will use for CRUD operations. This can be provided
   * as a Model instance, a model constructor, or a string representing the model's registered name.
   * When set, this property provides the component with access to the model's schema, validation rules,
   * and metadata needed for rendering and data operations.
   * @type {ModelSignal<Model | string | undefined>}
   */
  override model: ModelSignal<Model | string | undefined> = ngModel<Model | string | undefined>(undefined);

  /**
   * @description The name of the model class to operate on.
   * @summary Identifies which registered model class this component should work with.
   * This name is used to resolve the model constructor from the global model registry
   * and instantiate the appropriate repository for data operations. The model must
   * be properly registered using the @Model decorator for resolution to work.
   *
   * @type {ModelSignal<string>}
   */
  modelName: ModelSignal<string> = ngModel<string>('');

  /**
   * @description Field mapping configuration object or function.
   * @summary Supplies mappings used to resolve displayed or submitted values from component data.
   * @type {ModelSignal<MapperLike|undefined>}
   */
  mapper = ngModel<MapperLike | undefined>(undefined);

  /**
   * @description Primary key identifier for the current model.
   * @summary Stores the identifier used when an operation targets one specific model record.
   * @type {ModelSignal<PrimaryKeyType>}
   */
  override modelId = ngModel<PrimaryKeyType>('');

  /**
   * @description Dynamic properties configuration for runtime customization.
   * @summary Holds properties that `parseProps` applies to matching signals or fields on the directive instance.
   * @type {ModelSignal<KeyValue>}
   */
  override props = ngModel<KeyValue>({});

  /**
   * @description Unique identifier for the component instance.
   * @summary Provides the host element identifier generated for this directive when no identifier is supplied.
   * @type {InputSignal<string>}
   */
  override uid = input(generateRandomValue(8, true));

  /**
   * @description Indicates whether the component is rendered inside a modal.
   * @summary Controls whether component-level refresh events are suppressed for modal children.
   * @type {InputSignal<boolean>}
   */
  isModalChild = input(false);

  /**
   * @description Identifier of the parent component in hierarchical structures.
   * @summary Identifies the parent component when the rendering tree associates child content with it.
   * @type {InputSignal<string | undefined>}
   */
  override childOf = input<string | undefined>();

  /**
   * @description Sub-type identifier for specialized rendering.
   * @summary Identifies the specialized rendering variant selected by component configuration.
   * @type {InputSignal<string | undefined>}
   */
  subType = input<string | undefined>();

  /**
   * @description Row position in a grid layout.
   * @summary Stores the configured row coordinate used by layout-aware derived components.
   * @type {InputSignal<string>}
   */
  row = input('');

  /**
   * @description Column position in a grid layout.
   * @summary Stores the configured column coordinate used by layout-aware derived components.
   * @type {InputSignal<string>}
   */
  col = input('');

  /**
   * @description Current locale identifier for internationalization.
   * @summary Holds the resolved locale context used by translation and locale-aware rendering.
   * @type {ModelSignal<string>}
   */
  override locale = ngModel<string>('');

  /**
   * @description Flag indicating whether the component has completed initialization.
   * @summary Prevents repeated initialization work and exposes lifecycle state to derived components.
   * @type {ModelSignal<boolean>}
   */
  override initialized = ngModel<boolean>(false);

  /**
   * @description Indicates whether a data refresh operation is in progress.
   * @summary Tracks refresh state so consumers can render loading behavior around data operations.
   * @type {ModelSignal<boolean>}
   */
  refreshing = ngModel<boolean>(false);

  /**
   * @description Label text for component display.
   * @summary Contains the optional label presented by a derived component.
   * @type {InputSignal<string | undefined>}
   */
  override label = input<string | undefined>();

  /**
   * @description Backing value supplied to the component instance.
   * @summary Holds the value rendered or edited by the component and is cleared during destruction or navigation.
   * @type {ModelSignal<unknown>}
   */
  override value = ngModel<unknown>();

  // /**
  //  * @description Configuration for item rendering behavior.
  //  * @summary Stores item metadata, including the rendering tag used by list-oriented components.
  //  * @type {ModelSignal<KeyValue>}
  //  */
  // item = ngModel<KeyValue>({ tag: '' });

  /**
   * @description Controls whether visual borders are displayed around the component.
   * @summary Mirrors upstream `NgxComponentDirective.borders` (default `false`). Derived
   * components may widen the signal to accept `undefined` (tri-state: unset follows the
   * component default). The effective value after model definitions are merged is {@link borders}.
   * @type {InputSignal<boolean | undefined>}
   */
  override borders = input<boolean | undefined>(false);

  /**
   * @description Props merged with the decorator props of the bound model.
   * @summary Mirrors upstream `setModelDefinitions`: the rendering engine's field definition of the
   * `model` signal (the engine-injected root model) supplies the base props and the component's own
   * remaining `props` override them. Reactive over `model()` and `props()`; empty decorator props when
   * the model is not a `Model` instance.
   * @type {Signal<KeyValue>}
   */
  protected readonly modelProps = computed<KeyValue>(() => {
    const model = this.model();
    const decorated = model instanceof Model ? NgxRenderingEngine.instance().getDecorators(model, {}).props : undefined;
    return Object.assign({}, decorated || {}, this.props());
  });

  // /**
  //  * @description Effective `borders`: upstream `parseProps` writes a declared prop over the input.
  //  */
  // protected readonly borders = computed<boolean>(
  //   () => (this.modelProps()['borders'] as boolean | undefined) ?? this.borders()
  // );

  /**
   * @description Controls whether automatic dark mode styling is enabled.
   * @summary Enables or disables the effect that applies the system color scheme to the component element.
   * @type {InputSignal<boolean>}
   */
  override enableDarkMode = input<boolean>(true);

  /**
   * @description Reflects whether dark mode is currently active.
   * @summary Publishes the effective dark-mode state after system preference handling.
   * @type {ModelSignal<boolean>}
   */
  override isDarkMode = ngModel<boolean>(false);

  /**
   * @description Event handler registry for custom actions.
   * @summary Maps event or lifecycle names to callbacks invoked by shared and derived directive behavior.
   * @type {ModelSignal<CallbackRegistry>}
   */
  override handlers = ngModel<CallbackRegistry>({});

  /**
   * @description Event listener registry for custom lifecycle events.
   * @summary Maps UI event names to callbacks invoked when matching component events are dispatched.
   * @type {ModelSignal<CallbackRegistry>}
   */
  override events = ngModel<CallbackRegistry>({});

  /**
   * @description Async property mapper function definitions.
   * @summary Provides asynchronous callbacks that can derive and assign directive properties before initialization.
   * @type {InputSignal<PropsMapperFn<DcfBaseDirective> | undefined>}
   */
  propsMapperFn = input<PropsMapperFn<DcfBaseDirective> | undefined>();

  /**
   * @description Base route path for component navigation.
   * @summary Stores the current router URL without its leading slash for route-aware components.
   * @type {ModelSignal<string>}
   */
  override route = ngModel<string>('');

  /**
   * @description Active color scheme for the component.
   * @summary Keeps the light or dark window color scheme selected by the latest dark-mode check.
   * @type {WindowColorScheme}
   */
  protected colorSchema: WindowColorScheme = WindowColorSchemes.light;

  /**
   * @description Whether the directive has entered the destroy phase.
   * @summary Set as the first step of {@link ngOnDestroy} and consulted by async continuations
   * (initialization, fetches) before writing model signals, so a late resumption never emits on
   * destroyed OutputRefs (NG0953).
   * @type {boolean}
   */
  protected isDestroyed: boolean = false;

  /**
   * @description Angular change detector reference for change detection control.
   * @summary Provides explicit marking and detection used after asynchronous initialization work.
   * @type {ChangeDetectorRef}
   */
  protected override readonly changeDetectorRef: ChangeDetectorRef = inject(ChangeDetectorRef);

  /**
   * @description Translation service for application internationalization.
   * @summary Resolves translation keys and interpolation values for this directive's consumers.
   * @type {NgxTranslateService}
   */
  override translateService: NgxTranslateService = inject(NgxTranslateService);

  /**
   * @description Angular router service for programmatic navigation.
   * @summary Exposes the active Angular router used to read navigation state and route changes.
   * @type {Router}
   */
  override router: Router = inject(Router);

  /**
   * @description Environment injector for dynamic component dependency resolution.
   * @summary Supplies the injection context needed by derived dynamic-rendering behavior.
   * @type {EnvironmentInjector}
   */
  protected injector: EnvironmentInjector = inject(EnvironmentInjector);

  /**
   * @description Angular Renderer2 service for platform-agnostic DOM operations.
   * @summary Provides renderer-based DOM updates without coupling directive logic to a browser API.
   * @type {Renderer2}
   */
  protected renderer: Renderer2 = inject(Renderer2);

  /**
   * @description Media service for responsive layout and dark mode detection.
   * @summary Supplies system media state and class toggling used by the dark-mode effect.
   * @type {NgxMediaService}
   */
  protected mediaService: NgxMediaService = inject(NgxMediaService);

  /**
   * @description Router abstraction service for route utilities and navigation.
   * @summary Provides application-specific routing operations alongside the Angular router.
   * @type {NgxRouterService}
   */
  routerService: NgxRouterService = inject(NgxRouterService);

  /**
   * @description CRUD operation key constants exposed for templates.
   * @summary Makes shared operation key definitions available to directive templates and subclasses.
   * @type {OperationKeys}
   * @return {OperationKeys} The enum itself, for comparisons in the template.
   */
  protected override get OperationKeys(): typeof OperationKeys {
    return OperationKeys;
  }

  /**
   * @description Output event emitted when component data refreshes.
   * @summary Publishes refresh metadata to consumers when the directive is not a modal child.
   * @type {OutputEmitterRef<IBaseCustomEvent | unknown>}
   */
  refreshEvent = output<IBaseCustomEvent | unknown>();

  /**
   * @description Output event emitted when the component is clicked.
   * @summary Publishes click payloads after the shared click subject applies its debounce window.
   * @type {OutputEmitterRef<IBaseCustomEvent | unknown>}
   */
  clickEvent = output<IBaseCustomEvent | unknown>();

  /**
   * @description Output event emitted for custom child component interactions.
   * @summary Publishes events that do not have a matching handler or that are intentionally forwarded to the parent.
   * @type {OutputEmitterRef<IBaseCustomEvent | ICrudFormEvent | unknown>}
   */
  listenEvent = output<IBaseCustomEvent | ICrudFormEvent | unknown>();

  /**
   * @description Internal subject for debouncing click events.
   * @summary Receives raw click payloads and forwards them to `clickEvent` after 100 milliseconds without a newer payload.
   * @type {Subject<unknown>}
   */
  clickSubject$: Subject<unknown> = new Subject<unknown>();

  /**
   * @description Shared observable of browser history popstate events.
   * @summary Replays the latest navigation event while sharing one event subscription among directive consumers.
   * @type {Observable<PopStateEvent>}
   */
  private popState$ = fromEvent<PopStateEvent>((getWindow() ?? globalThis) as unknown as EventTarget, 'popstate').pipe(
    shareReplay({ bufferSize: 1, refCount: true })
  );

  /**
   * @description Signal reflecting browser popstate events.
   * @summary Exposes the latest history event so an effect can rerun pre-initialization after browser navigation.
   * @type {Signal<PopStateEvent | null>}
   */
  readonly popStateSignal = toSignal(this.popState$, {
    initialValue: null,
  });

  constructor() {
    super();

    this.clickSubject$.pipe(debounceTime(100), takeUntilDestroyed()).subscribe((event) => this.clickEventEmit(event));

    effect(() => {
      const event = this.popStateSignal();
      if (event) {
        untracked(() => {
          // The engine runs the render hooks when it creates the node; coming back through the history
          // (popstate) the component is not recreated, so the hooks run again here, after the props mapper.
          this.beforeInitialize(this)
            .then(() =>
              this.visibility()?.hidden === true
                ? // skipped on purpose for hidden fields; to let `includeHidden` fields run the hook, remove this condition; pending discussion with Tiago (upstream runs it).
                  undefined
                : runRenderHooks(this, this.name(), this.value())
            )
            .catch((err: unknown) => {
              this.log.for(this.beforeInitialize).error('Failed to handle popstate', err as Error);
            });
        });
      }
    });

    effect(() => {
      const m = this.model();
      const n = this.name();
      untracked(() => {
        if (m || n) {
          this.getLocale();
        }
      });
    });

    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationStart && this.value()) {
        // Reset value on navigation start rather than prematurely triggering ngOnDestroy lifecycle
        this.value.set(undefined);
      }
    });

    effect(() => {
      if (!this.enableDarkMode()) return;
      const isDark = this.mediaService.isDarkModeSignal();
      const comp = this.viewComponent();
      untracked(() => this.checkDarkMode(isDark, comp));
    });
  }

  /**
   * @description Consumer theme override input.
   * @summary Public signal input every concrete component declares as
   * `readonly theme = input<Partial<I<X>Theme>>()`; consumers pass `[theme]="{ slot: '...' }"`
   * (or `@uielement` props / engine `setInput('theme', ...)`) to override only the given slots.
   * @type {InputSignal<object | undefined> | object}
   * @memberOf DcfBaseDirective
   * @summary The `object` arm keeps secondary-entry components (out of scope of this spec)
   * compiling with their existing public class-map `theme` member.
   */
  abstract readonly theme: InputSignal<object | undefined> | object;

  /**
   * @description Effective class-slot map of the component's theme.
   * @summary Concrete components declare it as
   * `protected readonly resolvedTheme = computed(() => mergeTheme(<x>Theme, this.theme()))`,
   * merging the consumer `theme` override over the component's own `theme.ts` constant. Templates
   * and class code read theme slots from this computed.
   * @type {Signal<object>}
   * @memberOf DcfBaseDirective
   */
  protected abstract readonly resolvedTheme: Signal<object>;

  /**
   * @description Resolved composite CSS classes for the host element.
   * @summary Combines the configured base and additional class names into the trimmed class string used for styling.
   * @return {string} Composite CSS class string.
   */
  get elementClass(): string {
    return `${this.baseClassName()} ${this.className()}`.trim();
  }

  /**
   * @description Current locale identifier for the component.
   * @summary Resolves the component locale context through `getLocale` and returns the stored locale key.
   * @return {string} Current resolved locale context.
   */
  get localeContext(): string {
    return this.getLocale();
  }

  /**
   * @description Resolves the host DOM element of a component rendered in the same render tree.
   * @summary Looks up the session's tracked component references: a `string` target matches the
   * first entry whose instance `name()` signal equals it (the engine sets a node's name from the
   * model property key); any other target matches the entry whose `instance === target`. This is
   * the supported way for a render hook (or any leaf instance) to reach a sibling's host element,
   * since `viewComponent` only resolves a `#component` ref declared by the template that owns it.
   * Synchronous. From an ancestor hook a child may not exist yet; use the field's own render hook
   * (`@uionrender`), where its ref and control are both available — see the crud-field README. Returns `undefined` when there is no session, the
   * session tracks no components, or nothing matches; instances without a `name` signal never match
   * a string target.
   * @param {string | unknown} target - Node name or component instance to resolve.
   * @return {HTMLElement | undefined} The host element, or `undefined` when it cannot be resolved.
   */
  findElement(target: string | unknown): HTMLElement | undefined {
    const references = this.session()?.componentRefs;
    if (!references?.length) return undefined;
    const nameOf = (instance: unknown): string | undefined => {
      if (!instance || typeof instance !== 'object') return undefined;
      const candidate = (instance as { name?: unknown }).name;
      return typeof candidate === 'function' ? (candidate as () => string)() : undefined;
    };
    const reference =
      typeof target === 'string'
        ? references.find((entry) => nameOf(entry.instance) === target)
        : references.find((entry) => entry.instance === target);
    return reference ? (reference.location.nativeElement as HTMLElement) : undefined;
  }

  /**
   * @description Resolves the tracked component reference of a node rendered in the same render tree.
   * @summary Looks up the session's tracked component references by node name: the first entry whose
   * instance `name()` signal equals `name` (the engine sets a node's name from the model property
   * key). Unlike {@link findElement} this returns the `ComponentRef`, so a handler can reach the
   * sibling's instance and also write its inputs through `setInput` (for example the sibling's
   * `disabled` input). Synchronous. From an ancestor hook a child may not exist yet; use the field's
   * own render hook (`@uionrender`), where its ref and control are both available — see the
   * crud-field README. Returns `undefined` when there is no
   * session, the session tracks no components, or nothing matches; instances without a `name`
   * signal never match.
   * @param {string} name - Node name to resolve (the model property key).
   * @return {ComponentRef<unknown> | undefined} The component reference, or `undefined` when it cannot be resolved.
   */
  findComponent(name: string): ComponentRef<unknown> | undefined {
    const references = this.session()?.componentRefs;
    if (!references?.length) return undefined;
    return references.find((entry) => {
      const instance = entry.instance as { name?: unknown } | undefined;
      if (!instance || typeof instance !== 'object') return false;
      const candidate = instance.name;
      return typeof candidate === 'function' ? (candidate as () => string)() === name : false;
    });
  }

  /**
   * @description Pre-initialization hook for props mapping and render event dispatch.
   * @summary Applies asynchronous property mappers and invokes configured render handlers before
   * the directive marks itself initialized.
   * @template T - Concrete directive type used by property mappers.
   * @param {unknown} [component] - Component instance whose properties should be mapped.
   * @return {Promise<void>} Resolves after all mappers and render callbacks finish.
   * @mermaid
   * sequenceDiagram
   *   participant D as Directive
   *   participant M as Property mappers
   *   participant H as Render handlers
   *   D->>M: Apply configured asynchronous mappers
   *   D->>H: Invoke render callbacks
   *   H-->>D: Resolve callbacks
   */
  async beforeInitialize<T extends DcfBaseDirective = this>(component?: unknown): Promise<void> {
    if (!component) {
      component = this as unknown;
    }
    const instance = component as KeyValue;
    const propsMapper = this.propsMapperFn();
    if (propsMapper) {
      // Match upstream: mappers read raw input values from the component instance.
      const view = new Proxy(instance, {
        get(target, property) {
          const value = Reflect.get(target, property, target);
          return isSignal(value) ? untracked(() => value()) : typeof value === 'function' ? value.bind(target) : value;
        },
      });
      for (const [key, fn] of Object.entries(propsMapper)) {
        if (key in instance && typeof fn === 'function') {
          const target = instance[key];
          // InputSignals (signals without `.set`) are owned by Angular's bindings: assigning
          // the mapper's result would replace the signal with a raw value and crash every
          // template that calls it as a function.
          if (isSignal(target)) {
            if (!('set' in target)) continue;
            (target as WritableSignal<unknown>).set(await fn(view as T));
            continue;
          }
          instance[key] = await fn(view as T);
        }
      }
    }
  }

  /**
   * @description Initializes component state, services, and event hooks.
   * @summary Applies pending properties, derives the current route and locale, runs the render
   * hook once, then marks the directive initialized and requests change detection.
   * @param {...unknown} args - Reserved initialization arguments supplied by derived components.
   * @return {Promise<void>} Resolves after initialization and change detection complete.
   * @mermaid
   * sequenceDiagram
   *   participant D as Directive
   *   participant R as Router
   *   participant C as ChangeDetectorRef
   *   D->>D: Parse pending props
   *   D->>R: Read current URL
   *   D->>D: Run pre-initialization and resolve locale
   *   D->>C: Mark and detect changes
   */
  override async initialize(...args: unknown[]): Promise<void> {
    // if (this.title()?.length) {
    //   this.finalTile = await getComponentFinalTitle(
    //     this.title(),
    //     this.locale(),
    //     this.translatable(),
    //     this.translateService
    //   );
    // }

    if (!this.initialized() && Object.keys(this.props() || {}).length) {
      this.parseProps(this);
    }

    if (this.operation() === OperationKeys.CREATE) {
      this.refreshing.set(false);
    }
    // TODO: Legacy CD bridge: for-angular-derived components rely on explicit change detection after
    // async initialization. Revisit for removal once the whole for-angular migration is done —
    // signal writes already schedule CD under zoneless.
    this.changeDetectorRef.markForCheck();

    if (!this.initialized()) {
      await this.beforeInitialize(this);
    }

    // The destroy phase finalizes OutputRefs (models included) right after the ngOnDestroy hook
    // returns, so an initialization continuation resuming past this point must not write any
    // signal — a model write on the destroyed refs warns NG0953.
    if (this.isDestroyed) {
      return;
    }

    this.getLocale();
    this.initialized.set(true);
    this.changeDetectorRef.markForCheck();
  }

  /**
   * @description Translates a phrase or array of phrases using the translation service.
   * @summary Delegates translation to the configured service while preserving its object result
   * for callers that request multiple phrases.
   * @param {string} key - Translation key or phrase to resolve.
   * @param {object | string} [params] - Interpolation parameters or a scalar interpolation value.
   * @return {Promise<string | KeyValue>} Resolved translated text or translated key-value data.
   */
  override async translate(key: string, params?: object | string): Promise<string | KeyValue> {
    return this.translateService.translate(key, params);
  }

  /**
   * @description Emits a click event to listeners.
   * @summary Forwards a debounced click payload through the public click output.
   * @param {unknown} event - Click payload emitted to consumers.
   * @return {void} Does not return a value.
   */
  protected clickEventEmit(event: unknown): void {
    this.clickEvent.emit(event);
  }

  /**
   * @description Sets model instance and properties from a property record.
   * @summary Writes matching reactive properties, creates the model instance from the supplied
   * data, and ensures its repository is resolved for subsequent operations.
   * @template M - Model type instantiated from `clazz`.
   * @param {Record<string, unknown>} props - Property values to apply to the directive.
   * @param {ModelConstructor<M>} clazz - Model constructor used to create the model value.
   * @param {Partial<M>} data - Partial model data passed to the constructor.
   * @return {void} Does not return a value.
   */
  setProperties<M extends Model>(props: Record<string, unknown>, clazz: ModelConstructor<M>, data: Partial<M>): void {
    for (const [key, value] of Object.entries(props)) {
      this.applyProp(this as unknown as Record<string, unknown>, key, value, false);
    }
    if (clazz) {
      this.model.set(new clazz(data ?? {}));
      injectRepository(clazz);
    }
  }

  /**
   * @description Applies a single configured value to a directive property.
   * @summary Writes the value into a writable signal when the property is one, otherwise assigns
   * the field directly. Shared by `setProperties`, `parseProps` and `initProps` so all three
   * apply values with identical semantics.
   * @param {Record<string, unknown>} instance - Object holding the target property.
   * @param {string} key - Property name to write.
   * @param {unknown} value - Value to apply.
   * @param {boolean} [assignFields=true] - When `false`, only signal properties receive the value.
   * @return {void} Does not return a value.
   */
  private applyProp(
    instance: Record<string, unknown>,
    key: string,
    value: unknown,
    assignFields: boolean = true
  ): void {
    const target = instance[key];
    if (isSignal(target)) {
      // InputSignals carry no `.set`: they are owned by Angular's binding machinery, and a
      // plain assignment here would clobber the signal with a raw value (the template then
      // crashes calling `readonly()` on a boolean). Only writable signals receive values;
      // input signals are skipped regardless of `assignFields`.
      if ('set' in target) (target as WritableSignal<unknown>).set(value);
      return;
    }
    if (assignFields) {
      instance[key] = value;
    }
  }

  /**
   * @description Retrieves or sets the locale context for the component.
   * @summary Resolves and stores a locale key before initialization or when an explicit locale
   * is supplied, otherwise returns the already-resolved signal value.
   * @param {string} [locale] - Explicit locale context to resolve.
   * @return {string} Current or newly resolved locale context.
   */
  getLocale(locale?: string): string {
    const current = untracked(() => this.locale());
    if (locale) {
      const resolved = getLocaleContext(locale);
      this.locale.set(resolved);
      return resolved;
    }
    // A declared namespace wins: pages pin `locale` to the model-name catalog root
    // (`Category.title`), which differs from the resolved lowercase context. Re-normalizing it
    // would point every title key at a namespace the page did not declare.
    if (current) return current;
    if (!untracked(() => this.initialized())) {
      // Class-name fallback is fragile under production minification (mangled class names produce
      // wrong locale keys) — prefer passing an explicit `name` input or `locale` argument.
      const resolved = getLocaleContext(this.constructor.name.replace('_', ''));
      this.locale.set(resolved);
      return resolved;
    }
    return current;
  }

  /**
   * @description Retrieves a mapped value or model from the mapper configuration.
   * @summary Looks up a named mapping in the supplied mapper or the directive's current mapper
   * signal without invoking or transforming the mapped value.
   * @template M - Model type accepted as a possible mapped value.
   * @param {string} key - Mapping key to retrieve.
   * @param {MapperLike} [mapper] - Mapper configuration to inspect.
   * @return {string | M | KeyValue | undefined} Mapped value when the key exists.
   */
  getOnMapper<M extends Model>(key: string, mapper?: MapperLike): string | M | KeyValue | undefined {
    mapper = mapper ?? this.mapper();
    if (!mapper || typeof mapper !== 'object') {
      return undefined;
    }
    return mapper?.[key as string] ?? undefined;
  }

  /**
   * @description Parses and applies dynamic properties to the component instance.
   * @summary Applies matching configured properties to writable signals or fields, merges handler and event maps,
   * and removes every successfully applied property from the remaining property set.
   * @param {KeyValue} instance - Object whose matching properties receive configured values.
   * @param {string[]} [skip] - Property names excluded from application.
   * @return {void} Does not return a value.
   * @mermaid
   * sequenceDiagram
   *   participant D as Directive
   *   participant I as Instance
   *   D->>D: Copy configured props
   *   loop Each property
   *     D->>I: Set signal or assign field
   *     D->>D: Merge handlers or events when applicable
   *   end
   *   D->>D: Store unapplied props
   */
  protected parseProps(instance: KeyValue, skip: string[] = [AngularEngineKeys.CHILDREN]): void {
    const props = { ...this.props() };
    const remainingProps: KeyValue = { ...props };
    for (const key of Object.keys(props)) {
      if (skip.includes(key)) {
        continue;
      }
      if (key in instance) {
        const val = props[key];
        // handlers and events are resolved by the rendering engine (NgxRenderingEngine.bindRegistries); they only leave the props bag here.
        if (key !== BaseComponentProps.HANDLERS && key !== UIKeys.EVENTS) {
          this.applyProp(instance, key, val);
        }
        delete remainingProps[key];
      }
    }
    this.props.set(remainingProps);
  }

  /**
   * @description Initializes component props and binds them to the instance.
   * @summary Combines supplied properties with selected instance values or mapped overrides, writes the result to
   * the directive and target instance, then starts normal initialization.
   * @template T - Concrete directive type receiving the initialized properties.
   * @param {KeyValue} props - Initial property values to merge.
   * @param {Array<string> | Record<string, unknown>} [map] - Signal keys to copy or explicit property overrides.
   * @param {T} [instance] - Target instance; defaults to this directive.
   * @return {Promise<void>} Resolves after properties are applied and initialization completes.
   * @mermaid
   * sequenceDiagram
   *   participant D as Directive
   *   participant I as Instance
   *   D->>D: Merge props with map
   *   D->>D: Update internal and public prop signals
   *   D->>I: Apply values to writable signals or fields
   *   D->>D: Call initialize()
   */
  async initProps<T extends DcfBaseDirective = this>(
    props: KeyValue,
    map: (keyof T)[] | Record<string, unknown> = [],
    instance?: T & KeyValue
  ): Promise<void> {
    const inst = (instance ?? (this as unknown as T & KeyValue)) as Record<string, unknown>;
    const mappedProps: KeyValue = { ...props };

    if (Array.isArray(map)) {
      for (const key of map) {
        const propKey = key as string;
        if (propKey in inst) {
          const val = inst[propKey];
          const resolvedVal = isSignal(val) ? val() : val;
          if (resolvedVal !== undefined && resolvedVal !== null && resolvedVal !== '') {
            mappedProps[propKey] = resolvedVal;
          }
        }
      }
    } else if (map && typeof map === 'object') {
      Object.assign(mappedProps, map);
    }
    if (this.propsSignal) {
      this.propsSignal.set(mappedProps);
    }

    this.props.set({ ...this.props(), ...mappedProps });

    for (const [key, value] of Object.entries(mappedProps)) {
      if (key in inst) {
        this.applyProp(inst, key, value);
      }
    }
    await this.initialize();
  }

  /**
   * @description Handles custom events from child components or DOM elements.
   * @summary Normalizes native custom events, invokes a matching configured handler when present,
   * and otherwise forwards the event through the shared listener output.
   * @param {IBaseCustomEvent | ICrudFormEvent | CustomEvent | unknown} event - Event payload to normalize and dispatch.
   * @return {Promise<void>} Resolves after the matching handler or listener output has been processed.
   * @mermaid
   * sequenceDiagram
   *   participant S as Source
   *   participant D as Directive
   *   participant H as Handler
   *   participant O as Listener output
   *   S->>D: Provide event
   *   D->>D: Normalize CustomEvent detail
   *   alt Handler exists
   *     D->>H: Invoke handler
   *   else No handler
   *     D->>O: Emit normalized event
   *   end
   */
  async handleEvent(event: unknown): Promise<void> {
    let evt = event;
    let name = '';
    if (evt instanceof CustomEvent) {
      if (!evt.detail) {
        this.log.for(this.handleEvent).debug('No details for custom event');
        return;
      }
      name = evt.detail?.name;
      evt = evt.detail;
    }
    const customEvt = evt as IBaseCustomEvent & ICrudFormEvent;
    name = name || customEvt?.name || '';
    const handlers = this.handlers();
    const handler = (customEvt as KeyValue)?.['handler'] || handlers[name];
    if (handler && typeof handler === 'function') {
      try {
        const { data, role } = customEvt;
        return await handler.bind(this)(customEvt, data || {}, role);
      } catch (e: unknown) {
        this.log.for(this.handleEvent).error(`Failed to handle ${name} event`, e as Error);
      }
    }
    this.listenEvent.emit(customEvt);
  }

  /**
   * @description Determines if a specific CRUD operation is permitted.
   * @summary Applies {@link isOperationAllowed} to the operations granted by the hosting page: the
   * operation must be listed, the component must not be in CREATE, and the operation must differ
   * from the one currently being performed. Callers may pass an explicit operation list to validate
   * a permission the page resolved elsewhere, instead of the `operations` input. Mirrors
   * {@link DcfRepositoryDirective.isAllowed}, which applies the same rule on the repository chain.
   * @param {string} operation - CRUD operation to check.
   * @param {CrudOperations[]} [operations] - Allowed operations overriding the input signal.
   * @return {boolean} Whether the operation is currently allowed.
   */
  isAllowed(operation: string, operations?: CrudOperations[]): boolean {
    return isOperationAllowed(
      operation,
      this.withoutBlocked(operations ?? this.operations()),
      this.operation() as CrudOperations
    );
  }

  /**
   * @description Removes route-blocked operations from an available-operation list.
   * @summary Preserves the source order while excluding operations named by `blockOperations`.
   * Unknown runtime values in the blocked list have no effect.
   * @param {CrudOperations[]} operations - Ordered operations offered by the caller.
   * @return {CrudOperations[]} Operations not blocked by the active route.
   */
  withoutBlocked(operations: CrudOperations[] | undefined): CrudOperations[] {
    // Route input binding can hand `undefined` down (no allowedOperations data on the route);
    // fall back to the full list instead of crashing the page's crud computation.
    const source = operations ?? (this as { allowedOperations?: CrudOperations[] }).allowedOperations ?? [];
    const blocked = this.blockOperations() ?? [];
    return source.filter((operation) => !blocked.includes(operation));
  }

  /**
   * @description Tracking function for list iteration optimization.
   * @summary Produces a stable composite key from an item index and value for Angular list rendering.
   * @param {number} index - Item position in the rendered list.
   * @param {KeyValue | string | number} item - Item identity value.
   * @return {string | number} Composite tracking key.
   */
  trackItemFn(index: number, item: KeyValue | string | number): string | number {
    return `${index}-${item}`;
  }

  /**
   * @description Applies the dark mode state to the component and updates its styling.
   * @summary Called by the constructor effect whenever the media service dark-mode signal, the
   * `enableDarkMode` input or the component element changes.
   * @param {boolean} isDark - Whether dark mode is currently active
   * @param {ElementRef} [comp] - The component element, once its view query has resolved
   * @return {void} Does not return a value.
   */
  protected checkDarkMode(isDark: boolean, comp?: ElementRef): void {
    this.isDarkMode.set(isDark);
    this.colorSchema = isDark ? WindowColorSchemes.dark : WindowColorSchemes.light;
    if (comp) {
      this.mediaService.toggleClass([comp], AngularEngineKeys.DARK_PALETTE_CLASS, isDark);
    }
  }

  /**
   * @description Cleanup lifecycle hook invoked when the directive is destroyed.
   * @summary Clears the component value while Angular tears down lifecycle-bound subscriptions.
   * @return {Promise<void>} Resolves after destruction cleanup has completed.
   */
  async ngOnDestroy(): Promise<void> {
    this.isDestroyed = true;
    this.value.set(undefined);
    // mediaService.destroy() removed: mediaService is a root-scoped singleton; destroying it here breaks every other component.
  }

  /**
   * @description Extension point for component click handling.
   * @summary A no-op hook that derived directives can override to process click arguments. The `@uionclick`
   * event is wired by the rendering engine, which replaces this entry point on the rendered instance, so
   * components are not concerned with it.
   * @param {...unknown} args - Arguments supplied by the click-producing caller.
   * @return {Promise<void>} Resolves when the click has been handled.
   */
  async handleClick(...args: unknown[]): Promise<void> {
    // Intentionally empty: extension point for derived classes
  }

  /**
   * @description Navigates to a different operation for the current model.
   * @summary This method constructs a navigation URL based on the component's base route,
   * the requested operation, and optionally a model ID. It then uses the Angular router
   * service to navigate to the constructed URL. This is typically used when switching
   * between different CRUD operations (create, read, update, delete) on a model.
   * The URL format is: {route}/{operation}/{id?}
   * @param {string} operation - The operation to navigate to (e.g., 'create', 'read', 'update', 'delete')
   * @param {string} [id] - Optional model ID; ignored for CREATE.
   * @return {Promise<boolean>} A promise that resolves to true if navigation was successful
   * @mermaid
   * sequenceDiagram
   *   participant U as UI
   *   participant D as NgxComponentDirective
   *   participant R as Router
   *
   *   U->>D: Click operation button
   *   D->>D: changeOperation(operation, id)
   *   D->>D: Construct navigation URL
   *   Note over D: URL: {route}/{operation}/{id?}
   *   D->>R: navigateByUrl(page)
   *   R->>R: Navigate to new route
   *   R-->>D: Return navigation result
   *   D-->>U: Display new operation view
   * @memberOf module:lib/engine/NgxComponentDirective
   */
  async changeOperation(operation: string, id?: string): Promise<boolean> {
    let page = `${this.route()}/${operation}/`.replace('//', '/');
    if (operation !== OperationKeys.CREATE) {
      const modelId = id ?? this.modelId();
      if (modelId !== undefined && modelId !== null && modelId !== '') {
        page = `${page}${modelId}`;
      }
    }
    return this.router.navigateByUrl(page);
  }
}
