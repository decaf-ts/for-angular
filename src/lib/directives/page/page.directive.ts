/**
 * @module lib/directives/page.directive
 * @description Base directive for routed model pages.
 * @summary Provides the shared page contract on top of {@link DcfModelDirective}: locale-rooted
 * titles, list/CRUD view selection, navigation helpers and event dispatch inherited from the
 * model directive. Route-param subscription is currently inactive. The default page passes itself
 * as a handler target only for events it receives through the renderer's `listenEvent` output.
 *
 * Pages extend it and override the declarative knobs instead of passing constructor arguments:
 * `locale`, `route`, `modelName` and `allowedOperations`. Page-specific behavior is
 * an override away — every default here is the common denominator of a CRUD page.
 * @link {@link DcfPageDirective}
 */

import { Directive, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { CrudOperations } from '@decaf-ts/db-decorators';
import type { Model } from '@decaf-ts/decorator-validation';
import { isModelLoader } from '../../engine/decorators';
import type { IDcfPageView } from '../../engine/interfaces';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import type { UiRouteViewModelSource } from '../../engine/types';
import type { ModelLoader } from '../../engine/uidecorators/types';
import { NgxMenuService } from '../../services/menu/menu.service';
import { CrudOperationRoles } from '../../shared/constants';
import { getComponentFinalTitle } from '../../shared/helpers';
import { DcfModelDirective } from '../model/model.directive';

/**
 * @description Base directive for pages backed by a pinned Decaf model.
 * @summary Composes the CRUD orchestration inherited from {@link DcfModelDirective} with the
 * page-shell concerns: selecting the configured list or CRUD view, locale-rooted titles, the
 * standard renderer event contract (create navigation, back, submit) and generic submit feedback
 * through the `notification` flag. Pages declare their identity by overriding the declarative knobs —
 * never through constructor arguments, which Angular cannot satisfy through dependency injection.
 * @class DcfPageDirective
 * @extends {DcfModelDirective<M>}
 * @template M - Model type the page works with.
 */
@Directive()
export abstract class DcfPageDirective<M extends Model> extends DcfModelDirective<M> {
  /**
   * @description CRUD operations the page supports.
   * @summary Drives the list/form switch in {@link DcfPageDirective.resolveState}: an unknown
   * operation falls back to the list view. Override to narrow or widen the exposed operations.
   * @type {CrudOperations[]}
   */
  get allowedOperations(): CrudOperations[] {
    return CrudOperationRoles;
  }

  /**
   * @description Route view configuration passed through from `IDcfUiRouteConfig.views`.
   * @summary Holds the merged route view configuration. The page selects the list view without an
   * operation and the CRUD view with one, then forwards the selected model, tag and props to the
   * renderer.
   * @type {InputSignal<IDcfPageView | undefined>}
   */
  readonly views = input<IDcfPageView>();

  /** @description Registered model name resolved from the active view's model source. */
  private readonly resolvedViewModelName = signal<string | undefined>(undefined);

  /** @description Invalidates asynchronous model resolution when the selected view changes. */
  private viewModelResolution = 0;

  /**
   * @description Last view model source resolved by the effect, used to clear stale names.
   * @type {UiRouteViewModelSource}
   */
  private resolvedViewModelSource?: UiRouteViewModelSource;

  /** @description Reuses each view model loader result across effect reruns. */
  private readonly viewModelLoaderResults = new WeakMap<ModelLoader, Promise<string | undefined>>();

  /** @description Resolves the active view model and discards stale asynchronous completions. */
  private readonly resolveViewModel = effect(() => {
    const activeView = this.resolvedOperation() ? this.views()?.crud : this.views()?.list;
    const source = activeView?.model;
    const resolution = ++this.viewModelResolution;

    if (!source) {
      this.resolvedViewModelSource = undefined;
      this.resolvedViewModelName.set(undefined);
      return;
    }

    if (isModelLoader(source)) {
      if (source !== this.resolvedViewModelSource) {
        this.resolvedViewModelSource = source;
        this.resolvedViewModelName.set(undefined);
      }
      let result = this.viewModelLoaderResults.get(source);
      if (!result) {
        result = source()
          .then((model) => NgxRenderingEngine.modelNameOf(model))
          .catch(() => undefined);
        this.viewModelLoaderResults.set(source, result);
      }
      void result.then((name) => {
        if (resolution === this.viewModelResolution) {
          this.resolvedViewModelName.set(name);
        }
      });
      return;
    }

    this.resolvedViewModelSource = source;
    const name = NgxRenderingEngine.modelNameOf(source);
    if (this.resolvedViewModelName() !== name) this.resolvedViewModelName.set(name);
  });

  /**
   * @description List view passed to the renderer when no operation is active.
   * @summary Combines the route's list model/tag/props with page defaults. The view props override
   * default list values; the route path remains the default list navigation target.
   * @type {ComputedSignal<IDcfPageView>}
   */
  readonly list = computed<IDcfPageView>(() => {
    const view = this.views()?.list;
    const hasModelOverride = !!view?.model;
    const viewModel = hasModelOverride ? this.resolvedViewModelName() : undefined;
    return {
      tag: view?.tag,
      model: hasModelOverride ? viewModel : (this.model() ?? this.modelName()),
      globals: {
        model: hasModelOverride ? viewModel : this.modelName(),
        operations: this.withoutBlocked(this.allowedOperations),
        type: 'infinite',
        createButton: true,
        route: this.route(),
        ...view?.props,
      },
    };
  });

  /**
   * @description CRUD view passed to the renderer when an operation is active.
   * @summary Uses the view model when configured, otherwise the route model. Its props override
   * page defaults for operation, allowed operations, model id and the audit posture.
   * @type {ComputedSignal<IDcfPageView>}
   */
  readonly crud = computed<IDcfPageView>(() => {
    const view = this.views()?.crud;
    const hasModelOverride = !!view?.model;
    const model = hasModelOverride ? this.resolvedViewModelName() : this.model() || this.modelName();
    return {
      tag: view?.tag,
      model,
      globals: {
        operation: this.resolvedOperation(),
        operations: this.withoutBlocked(this.allowedOperations),
        modelId: this.modelId(),
        allowClear: false,
        ...view?.props,
      },
    };
  });

  /**
   * @description Active view selected for the current page operation.
   * @summary The page only selects a view and forwards its renderer inputs; model and tag
   * resolution remain owned by the engine and renderer.
   * @type {ComputedSignal<IDcfPageView>}
   */
  readonly view = computed<IDcfPageView>(() => (this.resolvedOperation() ? this.crud() : this.list()));
  /**
   * @description Operation the page renders, as resolved by the engine.
   * @summary The declared or active operation wins; without one, a form-only model (`@uimodel`
   * without `@uilistmodel`) resolves to CREATE through {@link NgxRenderingEngine.resolveOperation}.
   * @type {Signal<CrudOperations | string>}
   */
  readonly resolvedOperation = computed(
    () => NgxRenderingEngine.resolveOperation(this.model() || this.modelName(), this.currentOperation()) || ''
  );

  /**
   * @description Whether the list view is rendered.
   * @summary True when the engine resolves no CRUD operation; false on CRUD views.
   * Derived from {@link DcfPageDirective.resolvedOperation}, never set directly.
   * @type {ComputedSignal<boolean>}
   */
  readonly isList = computed<boolean>(() => !this.resolvedOperation());

  /**
   * @description Browser title service, kept in sync with the resolved page title.
   * @type {Title}
   */
  private readonly menuService = inject(NgxMenuService);

  /** @description Invalidates a title resolution superseded by a newer input change. */
  private titleResolution = 0;

  /**
   * @description Resolves the final (translated) title whenever its inputs change.
   * @summary Tracks `title`, `locale` and `translatable`, discards stale asynchronous results,
   * hands the value to {@link NgxMenuService.setPageTitle} for the browser tab and schedules a
   * check so OnPush hosts that read the plain `finalTile` field re-render when it lands.
   */
  private readonly resolveFinalTitle = effect(() => {
    const locale = this.locale();
    const title = this.title() || (locale ? this.pageTitle : '');
    const translatable = this.translatable();
    const resolution = ++this.titleResolution;
    if (!title?.length) return;

    const titleKey = title.includes('.') || !locale ? title : `${locale}.${title}`;
    void getComponentFinalTitle(title, locale, translatable, this.translateService).then((value) => {
      if (resolution !== this.titleResolution) return;
      this.finalTile = value;
      this.menuService.setPageTitle(translatable && value === titleKey ? '' : value);
      this.changeDetectorRef.markForCheck();
    });
  });

  /**
   * @description Resolved page title for the current view.
   * @summary Returns the explicit {@link DcfPageDirective.title} when set; otherwise the i18n key
   * (`${locale}.${operation}` on CRUD views, or `${locale}.title` on the list view) so the header
   * can bind it before initialization completes.
   * @return {string} The explicit title or the unresolved title key.
   */
  get pageTitle(): string {
    const title = this.title();
    if (title) return title;
    const operation = this.currentOperation() as CrudOperations | '';
    return operation ? `${this.locale()}.${operation}` : `${this.locale()}.title`;
  }

  /**
   * @description Initializes the page directive.
   * @summary Declared explicitly (public) because the logged base chain carries a protected
   * constructor, and lazy `loadComponent` routes require a publicly constructible component.
   */
  // eslint-disable-next-line @typescript-eslint/no-useless-constructor -- publishes the inherited protected constructor as public
  constructor() {
    super();
  }

  /**
   * @description Retained outlet-stack state for the inactive route synchronization hooks.
   * @summary The corresponding route-param subscription is currently commented out, so this flag
   * is not read by active synchronization logic.
   * @type {boolean}
   */
  private stackedBehindActivePage = false;

  /**
   * @description Retained return-state flag for the inactive Ionic re-entry hook.
   * @summary The `ionViewWillEnter` implementation that reads this value is currently commented out.
   * @type {boolean}
   */
  private hasLeftActiveView = false;

  /** @description Marks the page as leaving the outlet's active view for route-stack handling. */
  ionViewWillLeave(): void {
    this.stackedBehindActivePage = true;
    this.hasLeftActiveView = true;
  }

  /**
   * @description Intended to re-sync page state when the Ionic view re-enters.
   * @summary The `ionViewWillEnter` method is commented out and is not part of the runtime API;
   * no URL replay occurs through this hook currently.
   * @return {void} No runtime result because the implementation is inactive.
   */
  // ionViewWillEnter(): void {
  //   this.stackedBehindActivePage = false;
  //   if (!this.hasLeftActiveView) return;
  //   // this.routerService
  //   //   .onPageParams(this.route())
  //   //   .pipe(take(1))
  //   //   .subscribe((params) => {
  //   //     void this.resolveState(params['operation'] || this.operation(), params['modelId'] || `${this.modelId() ?? ''}`);
  //   //   });
  // }

  /**
   * @description Delegates initialization to the inherited model directive.
   * @summary Calls `super.initialize()` only. URL parameter subscription remains commented out,
   * so this method does not subscribe to `onPageParams` or automatically react to route changes.
   * @return {Promise<void>} Resolves when inherited initialization completes.
   */
  override async initialize(): Promise<void> {
    await super.initialize();
    // Route data reaches the inputs through withComponentInputBinding (`route`, `modelName`,
    // `operation`, `modelId`, page props); the URL params drive the CRUD view switching.
    // this.routerService
    //   .onPageParams(this.route())
    //   .pipe(takeUntilDestroyed(this.destroyRef))
    //   .subscribe((params) => {
    //     // A stacked page must not map foreign URLs onto its state: only the active page reacts.
    //     if (this.stackedBehindActivePage) return;
    //     void this.resolveState(params['operation'] || this.operation(), params['modelId'] || `${this.modelId() ?? ''}`);
    //   });
  }

  /**
   * @description Whether an `initialize()` dispatched by {@link DcfPageDirective.resolveState} is still in flight.
   * @summary Set for the duration of the `initialize()` call `resolveState` issues on a
   * not-yet-initialized page. A re-entrant `resolveState` — a subclass `initialize()` override
   * calling it before or after `super.initialize()` — sees the flag, returns immediately and lets
   * the outer transition own the state writes and the refresh (BUG-16-12-2026-03).
   * @type {boolean}
   */
  private initializingFromResolveState = false;

  /**
   * @description Maps the route operation/id onto the page state.
   * @summary An empty (or unknown) operation renders the list view; a known CRUD operation
   * switches to the form view and delegates model refresh to the inherited model directive.
   * `isList` and the renderer `globals` derive from the operation. When the page is not
   * initialized yet, this method runs `initialize()` before `refresh()` so filter state settles
   * before the record is refreshed; initialization is one-time — on an initialized page only the
   * state write and the refresh run (BUG-16-12-2026-03).
   * Route-param subscription currently remains inactive, so callers must invoke this transition.
   * Safe to call from an `initialize()` override (after `super.initialize()`, and also before it:
   * the in-flight guard absorbs the re-entrant call instead of recursing). The absorbed call
   * loses its arguments when they differ from the outer transition's — the outer transition wins.
   * Override to add page-specific state transitions — call `super.resolveState` first.
   * @param {string} [operation] - Raw route operation.
   * @param {string} [modelId] - Primary key of the targeted record.
   * @return {Promise<void>} Resolves once the page state has been updated.
   */
  async resolveState(operation?: string, modelId?: string): Promise<void> {
    const cleanOp = (operation ?? '').replace(/\/$/, '').toLowerCase();
    const knownOp = this.allowedOperations.includes(cleanOp as CrudOperations) ? cleanOp : '';

    if (this.initializingFromResolveState) return;

    if (!knownOp) {
      this.activeOperation.set('');
      this.modelId.set('');
      // The `model` input holds the loaded record for CRUD views only (the route transformation's
      // contract: `page.model` became `modelName`; `model` is the loaded record). A list view must
      // never carry one: a stale instance here (e.g. one leaked while the page sat in the Ionic
      // outlet stack) re-renders the list through the model branch and materializes the model's
      // field children as form controls with the loaded values, which explodes the type validator.
      this.model.set(undefined);
      this.errorMessage.set(undefined);
      return this.ensureInitialized();
    }

    this.modelId.set(modelId ? String(modelId).replace(/\/$/, '') : '');
    this.activeOperation.set(knownOp as CrudOperations);
    try {
      await this.ensureInitialized();
      await this.refresh();
    } catch {
      // A failed refresh leaves the not-found state on the inherited errorMessage signal.
    }
  }

  /**
   * @description Runs the one-time page initialization when it has not completed yet.
   * @summary Reads {@link DcfBaseDirective.initialized} the way the base directive does
   * (`untracked`) and dispatches the overridable `initialize()` exactly once per page instance,
   * marking the dispatch with {@link DcfPageDirective.initializingFromResolveState} so a
   * re-entrant `resolveState` call from inside a subclass `initialize()` is absorbed instead of
   * recursing. Without it, a subclass whose `initialize()` calls `resolveState` re-entered its
   * own body unboundedly and re-ran the CRUD `refresh()`.
   * @return {Promise<void>} Resolves once initialization has completed (or was already done).
   */
  private async ensureInitialized(): Promise<void> {
    if (untracked(() => this.initialized())) return;
    this.initializingFromResolveState = true;
    try {
      await this.initialize();
    } finally {
      this.initializingFromResolveState = false;
    }
  }

  /**
   * @description Intended handler for events bubbled by the page-level renderer.
   * @summary The override is commented out. The page currently inherits event handling directly
   * from `DcfModelDirective`; create navigation and return-to-list behavior are not added here.
   * @param {CrudEvent<M>} event - Event that the inactive override would have handled.
   * @return {Promise<IModelComponentSubmitEvent<M> | void>} Intended submit result type; no
   * override implementation is active.
   */
  // override async handleEvent(event: unknown): Promise<IModelComponentSubmitEvent<M> | void> {
  //   const evt = event as KeyValue | null;
  //   if (!evt) return;

  //   if (evt['role'] === OperationKeys.CREATE && evt['name'] === ComponentEventNames.Click) {
  //     this.navigateToCreate();
  //     return;
  //   }

  //   if (evt['name'] === 'back') {
  //     this.navigateBack();
  //     return;
  //   }

  //   const result = await super.handleEvent(event as CrudEvent<M>);
  //   if (result && result.success) {
  //     this.navigateBack();
  //   }
  //   return result;
  // }

  /**
   * @description Navigates to the CREATE operation route.
   * @summary Builds the URL from {@link DcfPageDirective.route}, falling back to the current
   * route's base (URL minus trailing operation/id segments) when unset.
   * @return {void}
   */
  navigateToCreate(): void {
    void this.router.navigateByUrl(`${this.resolvePageRoute()}/create/`);
  }

  /**
   * @description Navigates back to the list route.
   * @summary Builds the URL from {@link DcfPageDirective.route}, falling back to the current
   * route's base (URL minus trailing operation/id segments) when unset.
   * @return {void}
   */
  navigateBack(): void {
    void this.router.navigateByUrl(this.resolvePageRoute());
  }

  /**
   * @description Resolves the page's base route.
   * @summary Returns {@link DcfPageDirective.route} when set; otherwise derives it from the
   * current URL by dropping trailing operation (`create`/`read`/`update`/`delete`) and pk
   * segments — e.g. `/Categories/delete/4` resolves to `/Categories`.
   * @return {string} The base route, always starting with `/`.
   */
  private resolvePageRoute(): string {
    if (this.route()) {
      return this.route();
    }
    const operations = this.allowedOperations.map((op) => op.toLowerCase());
    const segments = this.router.url.split('?')[0].split('#')[0].split('/').filter(Boolean);
    while (segments.length) {
      const last = segments[segments.length - 1].toLowerCase();
      if (operations.includes(last) || /^\d+$/.test(last)) segments.pop();
      else break;
    }
    return `/${segments.join('/')}`;
  }
}
