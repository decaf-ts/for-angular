/**
 * @module lib/components/renderer/renderer.component
 * @description Unified dynamic renderer component.
 * @summary Exposes `DcfRendererComponent`, the single public Angular renderer for the Decaf
 * rendering engine. Accepts either a decorated Decaf model (instance or registered name) or a
 * direct component definition, normalizes both into one {@link IDcfRenderRequest} and materializes
 * the resolved component through {@link NgxRenderingEngine}. Descendants are rendered
 * recursively through this same component, keeping one pipeline for the whole tree.
 */
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, PendingTasks, untracked } from '@angular/core';
import type { Type } from '@angular/core';
import type { CrudOperations, PrimaryKeyType } from '@decaf-ts/db-decorators';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import { DcfRenderableComponentDirective } from '../../directives/renderable-component/renderable-component.directive';
import { Dynamic } from '../../engine/decorators';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import type { RenderDefinition } from '../../engine/types';
import type { FormParent, HandlerLike, KeyValue } from '../../shared';
import { mergeTheme } from '../../shared/helpers';
import type { IRendererTheme } from './theme';
import { rendererTheme } from './theme';

/**
 * @description Unified public renderer for Decaf Angular UIs.
 * @summary Renders one resolved component per instance: an explicit tag overrides model
 * decoration, while the engine selects by operation and model support when no tag is supplied.
 * The inherited renderable directive installs the root session sink and forwards bubbled events
 * to `DcfModelDirective.handleEvent`; a nested renderer sharing the parent session owns no teardown.
 * @component DcfRendererComponent
 * @example
 * ```html
 * <ngx-decaf-renderer [model]="myModel" [operation]="operation" (listenEvent)="onEvent($event)" />
 * <ngx-decaf-renderer [tag]="'ngx-decaf-crud-form'" [props]="props" />
 * ```
 * @memberOf module:lib/components/renderer/renderer.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-renderer',
  templateUrl: './renderer.component.html',
  styleUrl: './renderer.component.scss',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.id]': 'uid()' },
})
export class DcfRendererComponent extends DcfRenderableComponentDirective<Model> {
  /** @description Consumer theme override input. */
  override readonly theme = input<Partial<IRendererTheme>>();

  /** @description Effective theme map: component default merged with the `theme` override. */
  protected override readonly resolvedTheme = computed<IRendererTheme>(() => mergeTheme<IRendererTheme>(rendererTheme, this.theme()));

  private readonly pendingTasks = inject(PendingTasks);

  /**
   * @description Direct component source: a registered selector or component type.
   * @summary Highest selection precedence for a lone source. Combined with the inherited
   * `model` input, it is the empty-operation fallback (the list) while the model's `@uimodel`
   * serves CRUD operations.
   */
  readonly tag = input<string | Type<unknown> | undefined>();

  /**
   * @description Structural child definitions for a direct component source.
   * @summary Distinct from projected content: these are engine materialized definitions.
   */
  readonly children = input<RenderDefinition[]>([]);

  /**
   * @description Pre-resolved definition rendered directly, skipping selection.
   * @summary Used by parent renderers to materialize child definitions through the same pipeline.
   */
  readonly definition = input<RenderDefinition | undefined>();

  /** @description Loaded data held outside the observed model input. */
  private ctx?: { key: string; data: Model };

  /** @description Last model load request started by the renderer. */
  private automaticRefreshKey?: string;

  constructor() {
    super();
    effect(() => {
      const vcr = this.vcr();
      if (!vcr) return;
      // Every rendering input is read as an effect dependency so any change re-renders the tree;
      // teardown and materialization stay untracked.
      const model = this.model();
      const component = this.tag();
      const definition = this.definition();
      const operation = this.operation();
      const handlers = this.handlers();
      const props = this.props();
      const children = this.children();
      const globals = this.globals();
      const parentForm = this.parentForm();
      const modelId = this.modelId();
      untracked(() =>
        this.renderSources({
          model,
          component,
          definition,
          operation,
          handlers,
          props,
          children,
          globals,
          parentForm,
          modelId,
        })
      );
    });
  }

  /**
   * @description Normalizes inputs and materializes the resolved component.
   * @summary Model and direct-component sources become one engine request; a pre-resolved
   * {@link DcfRendererComponent.definition} is materialized directly through the same pipeline.
   * @param {Object} sources - Current input snapshot taken by the render effect.
   * @return {Promise<void>} Resolves after this render request is materialized or skipped.
   * @private
   */
  private async renderSources(sources: {
    model?: Model | string;
    component?: string | Type<unknown>;
    definition?: RenderDefinition;
    operation?: CrudOperations | string;
    handlers?: Record<string, HandlerLike>;
    props?: KeyValue;
    children?: RenderDefinition[];
    globals?: Record<string, unknown>;
    parentForm?: FormParent;
    modelId?: PrimaryKeyType;
  }): Promise<void> {
    const vcr = this.vcr();
    if (!vcr) return;
    this.destroyRenderSession();
    vcr.clear();

    if (sources.definition) {
      this.automaticRefreshKey = undefined;
      this.ctx = undefined;
      // A supplied parent session keeps one session for the whole nested tree: this node is
      // materialized through the root teardown owner instead of an independent session.
      const owner = this.session();
      const result = this.engine.renderNode(
        sources.definition,
        owner
          ? { vcr, injector: this.injector, session: owner }
          : {
              vcr,
              injector: this.injector,
              operation: sources.operation,
              model: typeof sources.model === 'object' ? sources.model : undefined,
            }
      );
      if (!owner) {
        this.subscribeEvents(result.session);
      }
      return;
    }

    const { model, component } = sources;
    if (!model && !component) {
      this.automaticRefreshKey = undefined;
      this.ctx = undefined;
      return;
    }

    // D2 — operation resolution: the explicit `[operation]` input wins; otherwise the operation
    // may travel inside `globals` (upstream `ModelRendererComponent` parity — upstream reads
    // `globals.operation` and has no operation input). The base `operation` model signal is a
    // `''`-sentinel, so an empty string means "absent" and must not defeat the globals fallback.
    const explicitOperation = sources.operation || undefined;
    const requestedOperation =
      explicitOperation ?? (sources.globals?.['operation'] as CrudOperations | string | undefined);
    // Upstream component rendering unwraps globals.props/globals.item before applying sibling
    // globals. Keep that wrapper contract here; `props` remains the final local override.
    const { item: itemValue, props: wrappedProps, ...globalSiblings } = sources.globals ?? {};
    const context: KeyValue = {
      ...globalSiblings,
      ...((wrappedProps || itemValue || {}) as KeyValue),
      ...(itemValue ? { item: itemValue } : {}),
      ...sources.props,
    };

    // An explicit tag overrides the model's decorated component in every operation. The model
    // remains the repository source for reads and submissions.
    const useComponentSource = !model || (!!component && !requestedOperation);
    const operation = useComponentSource
      ? requestedOperation
      : NgxRenderingEngine.resolveOperation(model, requestedOperation);
    if (!explicitOperation) {
      this.activeOperation.set(
        operation === OperationKeys.CREATE ||
          operation === OperationKeys.READ ||
          operation === OperationKeys.UPDATE ||
          operation === OperationKeys.DELETE
          ? operation
          : ''
      );
    }

    const modelOperation = operation as CrudOperations | undefined;
    const shouldRefresh =
      !useComponentSource &&
      !!model &&
      (modelOperation === OperationKeys.READ ||
        modelOperation === OperationKeys.UPDATE ||
        modelOperation === OperationKeys.DELETE) &&
      !!sources.modelId;
    if (!shouldRefresh) {
      this.automaticRefreshKey = undefined;
      this.ctx = undefined;
    }

    let renderModel = model;
    if (shouldRefresh && model) {
      const modelName = typeof model === 'string' ? (Model.get(model)?.name ?? model) : model.constructor.name;
      const refreshKey = JSON.stringify([modelName, modelOperation, String(sources.modelId ?? '')]);
      const refresh = refreshKey !== this.automaticRefreshKey;
      this.automaticRefreshKey = refreshKey;
      if (refresh) {
        const removePendingTask = this.pendingTasks.add();
        let data: Model | undefined;
        try {
          data = await this.load(sources.modelId);
        } finally {
          removePendingTask();
        }
        if (this.isDestroyed) return;
        this.ctx = data ? { key: refreshKey, data } : undefined;
      }
      if (this.ctx?.key === refreshKey) renderModel = this.ctx.data;
    }

    const result = this.engine.renderRequest({
      source: useComponentSource
        ? {
            kind: 'component',
            component: component as string | Type<unknown>,
            props: context,
            children: sources.children ?? [],
          }
        : {
            kind: 'model',
            model: renderModel as Model | string,
          },
      operation,
      tag: useComponentSource ? undefined : component,
      handlers: sources.handlers,
      globals: context,
      vcr,
      injector: this.injector,
      parentForm: sources.parentForm,
      template: this.inner(),
    });
    this.subscribeEvents(result.session);
  }
}
