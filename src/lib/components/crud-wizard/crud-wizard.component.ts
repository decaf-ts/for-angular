/**
 * @module lib/components/crud-wizard/crud-wizard.component
 * @description Metadata-driven multi-step CRUD wizard.
 * @summary Validates each page before navigation and emits the base form event on final submission.
 */

import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { OperationKeys, ValidationError } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import type { IPagedComponentProperties, UIModelMetadata } from '@decaf-ts/ui-decorators';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import { TranslatePipe } from '@ngx-translate/core';
import { Subscription, timer } from 'rxjs';
import { DcfFormDirective } from '../../directives/form/form.directive';
import { Dynamic } from '../../engine/decorators';
import { NgxFormService } from '../../services/NgxFormService/NgxFormService';
import { isDefinitionVisibilityHidden, resolveFormLayoutGap } from '../../shared/helpers';
import { DcfButtonComponent } from '../button/button.component';
import { DcfLayoutComponent } from '../layout/layout.component';
import { DcfSpinnerComponent } from '../spinner/spinner.component';
import { crudWizardTheme, ICrudWizardTheme } from './theme';
import { FORM_LAYOUT_GRID_GAPS } from '../../shared/constants';
import type { FormLayoutGap, LayoutGridGap } from '../../shared/types';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Title and optional field metadata displayed for one wizard section.
 * @summary Supplies the descriptive labels and model fields used when the wizard renders a
 * non-paginated section list or derives titles from paginated field metadata.
 * @interface ICrudWizardSection
 * @memberOf module:lib/components/crud-wizard/crud-wizard.component
 */
export interface ICrudWizardSection {
  /** @description Section heading shown to the user. */
  title: string;
  /** @description Supporting description shown beneath the section heading. */
  description: string;
  /** @description Optional model properties rendered within this section. */
  items?: UIModelMetadata[];
}
/** @description Internal alias used for wizard section input and resolved state. */
type CrudWizardSection = ICrudWizardSection;

/**
 * @description Metadata-driven multi-step CRUD wizard.
 * @summary Validates each page before navigation and emits the base form event on final
 * submission; supports paginated fields and section-style layouts.
 * @class DcfCrudWizardComponent
 * @extends DcfFormDirective
 * @implements OnInit
 * @implements OnDestroy
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-crud-wizard',
  templateUrl: './crud-wizard.component.html',
  styleUrl: './crud-wizard.component.scss',
  standalone: true,
  imports: [TranslatePipe, DcfButtonComponent, DcfLayoutComponent, DcfSpinnerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfCrudWizardComponent extends DcfFormDirective implements OnInit, OnDestroy {
  /** @description Whether wizard fields are shown one page at a time. */
  readonly paginated = input<boolean>(true);
  /** @description Whether invalid final submission emits a validation event for a modal child. */
  readonly notifyOnInvalidSubmit = input<boolean>(false);
  /** @description Number of wizard pages or metadata describing the configured pages. */
  override readonly pages = input<number | IPagedComponentProperties[]>(1);
  /** @description Optional title and description configuration for each wizard page. */
  readonly pageTitles = input<CrudWizardSection[]>([]);
  /** @description One-based page selected when the wizard initializes. */
  readonly startPage = input<number>(1);
  /** @description CRUD operation inherited by the base form directive. */
  override readonly operation = model<string>(OperationKeys.CREATE);
  /** @description Translation namespace used for wizard labels. */
  override readonly locale = model<string>('component.crud_wizard');
  /** @description Theme classes applied to wizard elements by the template. */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<ICrudWizardTheme>>}
   */
  readonly theme = input<Partial<ICrudWizardTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<ICrudWizardTheme>}
   */
  protected readonly resolvedTheme = computed<ICrudWizardTheme>(() => mergeTheme<ICrudWizardTheme>(crudWizardTheme, this.theme()));

  /**
   * @description Spacing of this component's own layout grid.
   * @summary `default | small | medium | large | none` (`FormLayoutGaps`). Unset, the `gap` model
   * prop (`@uimodel`, `@uilayout`, `@uichild`) applies; values outside the vocabulary fall back to
   * `medium`. The preset sets the grid.scss gutter and the space between row grids, and the
   * `layoutRowGap` theme slot of the same value spaces wrapped fields. Nested grids keep their own.
   * @type {InputSignal<FormLayoutGap | undefined>}
   */
  readonly gap = input<FormLayoutGap | undefined>(undefined);

  /** @description Resolved form gap: the input, else the `gap` model prop, else `medium`. */
  protected readonly layoutGap = computed<FormLayoutGap>(() =>
    resolveFormLayoutGap(this.gap() ?? this.modelProps()['gap'])
  );

  /** @description Grid gap preset handed to the layout (`dcf-grid-<gap>`; empty for `default`). */
  protected readonly layoutGridGap = computed<LayoutGridGap>(() => FORM_LAYOUT_GRID_GAPS[this.layoutGap()]);

  /** @description Row-gap utility of the resolved gap, applied to the own layout grid only. */
  protected readonly layoutRowGap = computed<string>(() => this.resolvedTheme().layoutRowGap[this.layoutGap()]);
  /** @description One-based index of the currently selected page. */
  protected readonly currentPage = signal(1);
  /** @description Page titles resolved from explicit input or configured page count. */
  protected readonly resolvedTitles = signal<CrudWizardSection[]>([]);
  /** @description Child field groups arranged as sections when pagination is disabled. */
  protected readonly sectionChildren = signal<CrudWizardSection[]>([]);
  /** @description Child fields prepared for the current paginated page. */
  protected readonly pageChildren = signal<UIModelMetadata[]>([]);
  /** @description Pending delay used to publish the newly active page's children. */
  private pageTimer?: Subscription;

  /** @description Resolves wizard page metadata and initializes the inherited form state.
   * @summary Normalizes page titles and child page indexes, selects the starting page or builds
   * section groups, then delegates form and handler setup to the base directive.
   * @return {Promise<void>} Resolves after the inherited initialization completes.
   */
  async ngOnInit(): Promise<void> {
    // A nested wizard owns the FormArray at childOf, not the engine's root form group.
    if (this.childOf()) {
      this.formGroup = this.resolveOwnFormGroup(this.parentForm() ?? this.formGroup, this.childOf(), true);
    } else if (!this.formGroup && this.parentForm()) {
      // Template-mounted usage may supply its FormArray directly.
      this.formGroup = this.parentForm();
    }
    const configuredPages = this.pages();
    const titles = Array.isArray(configuredPages)
      ? (configuredPages as CrudWizardSection[])
      : this.pageTitles().length
        ? this.pageTitles()
        : Array.from({ length: Math.max(1, configuredPages as number) }, () => ({ title: '', description: '' }));
    this.resolvedTitles.set(titles);
    const total = titles.length || 1;
    // `startPage` can arrive as undefined through template bindings: coerce before the math or
    // NaN propagates into the page filter and every circle/filter silently misses
    const start = Math.min(Math.max(1, this.startPage() || 1), total);
    const children = (this.children() ?? []) as UIModelMetadata[];
    if (this.paginated()) {
      (children as UIModelMetadata[]).forEach((child) => {
        child.props ??= {};
        const page = Number(child.props['page'] ?? 1);
        child.props['page'] = Math.min(Math.max(1, page), total);
      });
      this.currentPage.set(start);
      this.gotoPage(start);
    } else {
      this.sectionChildren.set(
        titles.map((title, index) => ({
          ...title,
          items: this.withPageForm(
            (children as UIModelMetadata[]).filter((child) => Number(child.props?.['page'] ?? 1) === index + 1)
          ),
        }))
      );
    }
    await this.initialize();
  }

  /** @description Releases the pending page update and inherited form resources.
   * @summary Unsubscribes the page publication timer before delegating teardown to the base form
   * directive.
   * @return {Promise<void>} Resolves after inherited teardown completes.
   */
  override async ngOnDestroy(): Promise<void> {
    this.pageTimer?.unsubscribe();
    await super.ngOnDestroy();
  }

  /**
   * @description Navigates to a page and publishes its decorated children once.
   * @summary Delegates the form navigation to the base `getActivePage` and, after the base timer
   * resolves `activePage`, stores the page children WITH the page FormGroup in a signal. The
   * signal write happens once per navigation: cloning per change detection instead would feed the
   * renderer brand-new object references on every cycle and loop re-materialization forever.
   * @param {number} page - The target page number (1-based).
   * @return {void}
   */
  private gotoPage(page: number): void {
    this.getActivePage(page);
    this.pageTimer?.unsubscribe();
    this.pageTimer = timer(25).subscribe(() => {
      const list = Array.isArray(this.activePage)
        ? (this.activePage as UIModelMetadata[])
        : this.activePage
          ? [this.activePage as UIModelMetadata]
          : [];
      this.pageChildren.set(this.withPageForm(list));
    });
  }

  /**
   * @description Attaches the active page FormGroup to each child's props.
   * @summary The renderer materializes definition props as component inputs, so injecting
   * `parentForm` here gives every crud-field the exact page group the wizard validates — without
   * it the fields mount disconnected control-less instances and per-page errors never render.
   * @param {UIModelMetadata[]} list - The children to decorate.
   * @return {UIModelMetadata[]} The children carrying the active page form group.
   */
  private withPageForm(list: UIModelMetadata[]): UIModelMetadata[] {
    const parentHidden = this.visibility()?.hidden === true || isDefinitionVisibilityHidden(this.props());
    const parentIncludeHidden =
      this.includeHidden() ||
      this.props()?.['includeHidden'] === true ||
      this.session()?.globals?.['includeHidden'] === true;
    const sessionForm = this.session()?.formGroup;
    const pageForm = !sessionForm && this.formGroup instanceof FormGroup ? this.formGroup : undefined;
    if (!pageForm && !parentHidden && !parentIncludeHidden) return list;
    return list.map((child) => ({
      ...child,
      props: {
        ...(child.props ?? {}),
        ...(pageForm ? { parentForm: pageForm } : {}),
        ...(parentHidden ? { visibility: { hidden: true } } : {}),
        ...(parentIncludeHidden ? { includeHidden: true } : {}),
      },
    }));
  }

  /** @description Returns the title and description for a one-based page number.
   * @param {number} page - One-based page index to resolve.
   * @return {CrudWizardSection} The configured section or an empty fallback.
   */
  protected pageTitle(page: number): CrudWizardSection {
    return this.resolvedTitles()[page - 1] ?? { title: '', description: '' };
  }

  /** @description Reports whether the selected page is the final configured page.
   * @return {boolean} `true` when the current page reaches the resolved page count.
   */
  protected isLastPage(): boolean {
    return this.currentPage() >= this.resolvedTitles().length;
  }

  /** @description Validates the current page and advances or submits the wizard.
   * @summary Invalid fields prevent navigation; a valid intermediate page advances, while a
   * valid final page emits the base CRUD submit event. A configured modal may also receive a
   * validation event when final submission is invalid.
   * @param {boolean} lastPage - Whether to treat the current page as the final page.
   * @return {void} Performs navigation or emits the relevant form event.
   */
  handleNext(lastPage: boolean = this.isLastPage()): void {
    const valid = NgxFormService.validateFields(this.formGroup as never);
    // upstream relied on the global Zone CD after markAsTouched; zoneless needs an explicit
    // full tick so the engine-materialized crud-fields re-evaluate their error messages
    this.injector.get(ApplicationRef).tick();
    if (!lastPage) {
      if (valid) {
        const next = this.currentPage() + 1;
        this.currentPage.set(next);
        this.gotoPage(next);
      }
      return;
    }
    if (valid) {
      const root = this.childOf()
        ? this.formGroup instanceof FormArray
          ? this.formGroup
          : this.formGroup?.parent || this.formGroup
        : this.formGroup?.root || this.formGroup;
      const raw = NgxFormService.getFormData(root as never, this.model() as Model);
      const data = root instanceof FormArray ? Object.assign({}, ...Object.values(raw)) : raw;
      this.submitEventEmit(data, 'CrudWizardComponent', this.action() || ComponentEventNames.Submit, this.handlers());
    } else if (this.isModalChild() && this.notifyOnInvalidSubmit()) {
      this.submitEventEmit(
        new ValidationError('Form is invalid. Please correct the errors and try again.'),
        'CrudWizardComponent',
        ComponentEventNames.ValidationError,
        this.handlers()
      );
    }
  }

  /** @description Returns from the current wizard page to the preceding page.
   * @summary Moves back only when the current page is beyond the first page, then publishes the
   * previous page's child fields after the base directive resolves its active page.
   * @return {void} Updates the selected page when a previous page exists.
   */
  handleBack(): void {
    if (!this.paginated()) {
      this.handleReset();
      return;
    }
    if (this.currentPage() <= 1) return;
    const previous = this.currentPage() - 1;
    this.currentPage.set(previous);
    this.gotoPage(previous);
  }
}
