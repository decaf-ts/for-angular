/**
 * @module app/pages/model/model.page
 * @description Parameterized ModelPage driving dynamic list and CRUD operations.
 * @summary Resolves a model entity by route modelName, rendering the list view at page level and
 * CRUD operations through the unified `<ngx-decaf-renderer>`. Repository resolution and
 * read-by-id are inherited from {@link DcfModelDirective}. The renderer owns submit and delete:
 * persistence, the outcome toast and the return to the previous history entry.
 */
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal, computed, input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CrudOperations } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import { IonContent } from '@ionic/angular';
import { CrudOperationRoles } from 'src/lib/shared/constants';
import { DcfCardComponent, DcfListComponent, DcfRendererComponent } from '../../../lib/components';
import type { IListMetadata } from '../../../lib/components/list/theme';
import { DcfModelDirective } from '../../../lib/directives/model/model.directive';
import { getModelAndRepository, NgxRenderingEngine } from '../../../lib/engine';
import { mapperProperty } from '../../../lib/shared/helpers';
import type { IRepositoryModelProps } from '../../../lib/shared/interfaces';
import type { DecafRepository, KeyValue, MapperEntry } from '../../../lib/shared/types';

/**
 * @description Normalizes a route operation into a known CRUD operation or the list mode.
 * @summary Only real CRUD operations select the form view; anything else (e.g. the `/list`
 * URL alias) resolves to the empty string, which the page renders as the list view instead of
 * an empty form shell (BUG-22-09-2026-08).
 * @param {string} [operation] - Raw route operation, already lowercased and slash-trimmed.
 * @param {CrudOperations[]} allowed - The operations supported by the page.
 * @return {string} The normalized operation, or the empty string for list mode.
 * @memberOf module:app/pages/model/model.page
 */
export function normalizeOperation(operation: string = '', allowed: CrudOperations[]): string {
  return allowed.includes(operation as CrudOperations) ? operation : '';
}

/**
 * @description Parameterized CRUD and list page for dynamic Decaf models.
 * @summary Extends {@link DcfModelDirective} for repository resolution and record reads, and owns
 * route wiring and list-mode rendering. The hosted renderer receives the routed `modelId`, so it
 * reads the record it persists; it handles submit itself, including toast and navigation.
 * @class ModelPage
 * @implements {OnInit}
 * @extends {DcfModelDirective<Model>}
 */
@Component({
  selector: 'app-model',
  templateUrl: './model.page.html',
  styleUrls: ['./model.page.scss'],
  standalone: true,
  imports: [CommonModule, IonContent, DcfCardComponent, DcfListComponent, DcfRendererComponent],
})
export class ModelPage extends DcfModelDirective<Model> implements OnInit {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});

  /**
   * @description Supported CRUD operations.
   * @summary Named apart from the inherited `operations` input so the page can grant the full
   * CRUD set to the list and renderer while the directive keeps its own gating input.
   */
  readonly allowedOperations: CrudOperations[] = CrudOperationRoles;

  readonly loading = signal<boolean>(false);
  readonly loadError = signal<string | undefined>(undefined);
  readonly records = signal<unknown[]>([]);
  readonly isList = signal<boolean>(true);
  readonly listModel = signal<Model | undefined>(undefined);

  resolvedModelName: string = '';
  // Named apart from the inherited `currentOperation` computed: the page's raw route operation
  // for template display, while the inherited one feeds the directive's orchestration.
  pageOperation: string = '';
  currentModelId: string = '';
  listMetadata?: IListMetadata;

  /**
   * @description Repository/model props resolved for the current route model.
   * @summary Kept so list refresh and delete keep using the tolerant resolution even when the
   * URL carries the suffix-less model name (e.g. `/model/Category` for `CategoryModel`).
   */
  private resolvedProps?: IRepositoryModelProps<Model>;

  readonly activatedRoute = inject(ActivatedRoute);

  constructor() {
    super();
  }

  /**
   * @description Resolves a model by name, tolerating the missing `Model` class suffix.
   * @summary The lateral menu links to suffix-less URLs (`/model/Category`); the exact class
   * name (`CategoryModel`) still wins when given directly, so legacy URLs keep working.
   * @param {string} modelName - Route model name, with or without the `Model` suffix.
   * @return {IRepositoryModelProps<Model> | undefined} The resolved props, or `undefined`.
   */
  private resolveModel(modelName: string): IRepositoryModelProps<Model> | undefined {
    return getModelAndRepository(modelName) ?? getModelAndRepository(`${modelName}Model`);
  }

  async ngOnInit(): Promise<void> {
    this.activatedRoute.paramMap.subscribe(async (params) => {
      // Structured Alfred routes carry the model name in route `data` (static segments
      // produce no `modelName` param); the generic fallback matcher still provides it as
      // a positional parameter.
      const name =
        params.get('modelName') ?? (this.activatedRoute.snapshot.data['modelName'] as string | undefined) ?? undefined;
      const op = params.get('operation') ?? undefined;
      const id = params.get('modelId') ?? undefined;
      if (name) {
        await this.resolveState(name, op, id);
        return;
      }
      // Embedded contexts (Storybook, modals) bind the component inputs instead of routes:
      // modelName/operation/modelId are model/input signals on the directive, so the same
      // state resolution runs from them when the route carries no model name.
      const inputName = this.modelName();
      if (inputName) {
        await this.resolveState(
          inputName,
          this.operation() || undefined,
          this.modelId() ? String(this.modelId()) : undefined
        );
      }
    });
  }

  /**
   * @description Resolves the page state from the given model, operation, and modelId parameters.
   * @summary Routes list mode to the embedded list component and CRUD operations to the
   * directive's `refresh()`, which resolves the repository and loads (or creates) the record.
   */
  async resolveState(modelName?: string, operation?: string, modelId?: string): Promise<void> {
    if (!modelName) {
      this.errorMessage.set('errors.not_found');
      return;
    }

    const cleanOp = operation ? operation.replace(/\/$/, '').toLowerCase() : '';
    this.resolvedModelName = modelName;
    const knownOp = normalizeOperation(cleanOp, this.allowedOperations);
    this.pageOperation = knownOp;
    this.currentModelId = modelId ? String(modelId).replace(/\/$/, '') : '';

    const resolved = this.resolveModel(modelName);
    if (!resolved) {
      this.errorMessage.set('errors.not_found');
      return;
    }
    this.resolvedProps = resolved;
    this.pk.set(resolved.pk);
    this.pkType.set(resolved.pkType);
    this.listMetadata = NgxRenderingEngine.toItemDefinition(resolved.model);

    if (!knownOp) {
      // List Mode — the ngx-decaf-list component owns fetching, pagination and item actions;
      // it only needs a model instance to resolve the repository and list metadata.
      this.isList.set(true);
      this.errorMessage.set(undefined);
      this.listModel.set(resolved.model);
      return;
    }

    // CRUD Form Mode — the directive owns repository resolution and record loading. The
    // operation is published explicitly: the router's input binding can land after this point.
    // The directive needs the full class name (`CategoryModel`), while the page keeps the
    // URL-facing name (without the suffix) for its own navigations.
    this.isList.set(false);
    this.loadError.set(undefined);
    this.modelName.set(resolved.modelName ?? modelName);
    this.modelId.set(this.currentModelId);
    this.activeOperation.set(knownOp as CrudOperations);
    this.loading.set(true);
    try {
      await this.refresh();
    } catch {
      // A failed refresh leaves the not-found state on the directive's errorMessage signal.
    } finally {
      this.loading.set(false);
    }
  }

  /**
   * @description Refreshes records from the repository in list mode.
   */
  async refreshList(): Promise<void> {
    const repository = (this.resolvedProps ?? this.resolveModel(this.resolvedModelName))?.repository as
      DecafRepository<Model> | undefined;
    if (!repository) return;
    this.loading.set(true);
    this.loadError.set(undefined);
    try {
      const all = (await repository.select().execute()) as unknown[];
      this.records.set(all);
    } catch (err: unknown) {
      this.loadError.set((err as Error)?.message || 'Failed to load list');
    } finally {
      this.loading.set(false);
    }
  }

  /**
   * @description Extracts a field value from an item record using list metadata position mapping.
   */
  getItemField(item: unknown, position: string): unknown {
    const mapper = this.listMetadata?.mapper ?? {};
    const entry = (mapper as KeyValue)?.[position] ?? position;
    const prop = mapperProperty(entry as MapperEntry, position);
    return (item as Record<string, unknown>)?.[prop];
  }

  /**
   * @description Resolves the item primary key value for tracking and actions.
   */
  getItemUid(item: unknown): unknown {
    return this.getItemField(item, 'uid') ?? (item as Record<string, unknown>)?.[this.pk()];
  }

  /**
   * @description Navigates to the CREATE operation route with a trailing slash.
   */
  onCreateClick(): void {
    void this.router.navigateByUrl(`/model/${this.resolvedModelName}/create/`);
  }

  /**
   * @description Navigates to the READ operation route for the selected item.
   */
  onViewClick(item: unknown): void {
    const id = this.getItemUid(item);
    void this.router.navigateByUrl(`/model/${this.resolvedModelName}/read/${id}`);
  }

  /**
   * @description Navigates to the UPDATE operation route for the selected item.
   */
  onUpdateClick(item: unknown): void {
    const id = this.getItemUid(item);
    void this.router.navigateByUrl(`/model/${this.resolvedModelName}/update/${id}`);
  }

  /**
   * @description Deletes an item directly via the repository and refreshes the list in-place.
   */
  async onDeleteClick(item: unknown): Promise<void> {
    const repository = (this.resolvedProps ?? this.resolveModel(this.resolvedModelName))?.repository as
      DecafRepository<Model> | undefined;
    if (!repository) return;
    const id = this.getItemUid(item);
    const parsedId = this.pkType() === 'Number' ? Number(id) : (id as never);
    await repository.delete(parsedId);
    await this.refreshList();
  }
}
