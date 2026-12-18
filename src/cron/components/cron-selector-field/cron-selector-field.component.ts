/**
 * @module cron/components/cron-selector-field/cron-selector-field.component
 * @description Cron schedule form field component module.
 * @summary Exposes {@link DcfCronSelectorFieldComponent}, a CRUD form field wrapping
 * {@link DcfCronBuilderComponent}: the schedule is required-by-default and, when `allowEmpty` is
 * set, the field renders an eye button that shows or hides the builder.
 *
 * @link {@link DcfCronSelectorFieldComponent}
 */

import { ChangeDetectionStrategy, Component, OnInit, computed, input, signal } from '@angular/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { TranslatePipe } from '@ngx-translate/core';
import {
  DcfButtonComponent,
  DcfCrudFieldComponent,
  DcfFieldErrorComponent,
  DcfIconComponent,
  Dynamic,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { DcfCronBuilderComponent } from '../cron-builder/cron-builder.component';
import type { ICronSelectorFieldTheme } from './theme';
import { cronSelectorFieldTheme } from './theme';
import { mergeTheme } from '../../../lib/shared/helpers';
import type { InputSignal } from '@angular/core';
import { crudFieldTheme } from '../../../lib/components/crud-field/theme';
import type { ICrudFieldTheme } from '../../../lib/components/crud-field/theme';

/**
 * @description Dynamic cron schedule form field adapter.
 * @summary Extends {@link DcfCrudFieldComponent} under selector `ngx-decaf-cron-selector-field`.
 * Renders the cron builder bound to the field's form control; with `allowEmpty` the schedule
 * starts collapsed behind an eye button and closing it either clears the value (optional field)
 * or keeps the default cron (required field). The {@link IDecafComponent} members (`className`,
 * `uid`, `locale`, `refreshing` and `elementClass`) are inherited from the base directive, and
 * the root joins `elementClass` with the field slot and the active operation.
 *
 * @class DcfCronSelectorFieldComponent
 * @extends {DcfCrudFieldComponent}
 * @implements {IDecafComponent}
 * @implements {OnInit}
 * @memberOf module:lib/components/cron-selector-field/cron-selector-field.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-cron-selector-field',
  standalone: true,
  imports: [TranslatePipe, DcfButtonComponent, DcfIconComponent, DcfFieldErrorComponent, DcfCronBuilderComponent],
  templateUrl: './cron-selector-field.component.html',
  styleUrl: './cron-selector-field.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfCronSelectorFieldComponent extends DcfCrudFieldComponent implements IDecafComponent, OnInit {
  /**
   * @description Template class slots of the cron selector field component.
   * @summary Carries the theme map consumed by the template (wrapper, header and builder body).
   *
   * @type {ICronSelectorFieldTheme}
   * @memberOf DcfCronSelectorFieldComponent
   */
  // DECISION FLAGGED FOR REVIEW: InputSignal is invariant; secondary component extends a migrated parent.
  // DECISION FLAGGED FOR REVIEW: InputSignal is invariant in its write type; a subclass whose
  // theme interface differs from the parent component's cannot narrow the inherited input.
  // The runtime input accepts the component's own partial theme; the static type matches the parent.
  override readonly theme = input<Partial<ICronSelectorFieldTheme>>() as unknown as InputSignal<Partial<ICrudFieldTheme> | undefined>;

  /** @description Effective theme map: crud-field defaults merged with cron-selector slots and the `theme` override. */
  protected override readonly resolvedTheme = computed<ICrudFieldTheme & ICronSelectorFieldTheme>(() =>
    mergeTheme<ICrudFieldTheme & ICronSelectorFieldTheme>(
      { ...crudFieldTheme, ...cronSelectorFieldTheme } as unknown as ICrudFieldTheme & ICronSelectorFieldTheme,
      this.theme() as Partial<ICrudFieldTheme & ICronSelectorFieldTheme>
    )
  );

  /**
   * @description Resolved composite CSS class string for the field root.
   * @summary Joins the caller `baseClassName` and `className`. The `DcfFormFieldDirective`
   * `elementClass` is the styling of an input control; this field renders a composite control
   * (header, builder and error) rather than an input, so its root joins only the caller-provided
   * classes and keeps the rendered class set of the shipped field unchanged.
   * @return {string} The trimmed class string bound on the root element.
   */
  override get elementClass(): string {
    return `${this.baseClassName()} ${this.className()}`.trim();
  }

  /**
   * @description Default cron applied when the field has no value.
   * @summary Daily at 09:00.
   */
  readonly defaultCron = '0 9 * * *';

  /**
   * @description Renders the show-schedule button instead of showing the builder outright.
   * @summary When false (default) the builder is always visible.
   */
  readonly allowEmpty = input<boolean>(false);

  /**
   * @description Whether the builder can be collapsed behind the eye button.
   * @summary When false the builder is always open and an optional value gets a clear button.
   */
  readonly collapsable = input<boolean>(true);

  /** Changes on {@link clearValue} to recreate the builder with its defaults. */
  protected readonly builderKey = signal(0);

  /** Optional fields always allow empty values, regardless of the input. */
  readonly effectiveAllowEmpty = computed(() => this.allowEmpty() || !this.required());

  /**
   * @description Forwards the hide-daily flag to the cron builder.
   */
  readonly hideDaily = input<boolean>(false);

  /**
   * @description Forwards the hide-interval flag to the cron builder.
   */
  readonly hideInterval = input<boolean>(false);

  /**
   * @description Forwards the hide-weekly flag to the cron builder.
   */
  readonly hideWeekly = input<boolean>(false);

  /**
   * @description Forwards the hide-fields flag to the cron builder.
   */
  readonly hideFields = input<boolean>(false);

  /**
   * @description Forwards the compact layout flag to the cron builder.
   */
  readonly compact = input<boolean>(false);

  /**
   * @description Forwards the describe flag to the cron builder.
   * @summary Defaults to false, unlike the builder itself, keeping the field display compact.
   */
  readonly describeCron = input<boolean>(false);

  /**
   * @description Enables the accumulate-another-expression workflow of the builder.
   * @summary Defaults to true: a schedule field may carry several semicolon-joined expressions.
   */
  override readonly multiple = input(true);

  /**
   * @description Whether the schedule editor is currently revealed.
   * @summary Local UI state driven by the eye button.
   */
  protected readonly open = signal(false);

  /**
   * @description Whether the field renders in a read-only CRUD operation.
   * @summary Read and delete operations render the builder's read-only view and drop the toggle.
   */
  get isReadOnlyOperation(): boolean {
    return this.operation() === OperationKeys.READ || this.operation() === OperationKeys.DELETE || this.readonly();
  }

  /**
   * @description Whether the field currently carries a non-empty cron string.
   */
  get hasCronValue(): boolean {
    return typeof this.value() === 'string' && (this.value() as string).trim().length > 0;
  }

  /**
   * @description The effective cron value of the field.
   * @summary Empty while unset, so the builder starts blank, except for a required field on
   * create, which starts with {@link defaultCron}.
   */
  get cronValue(): string {
    if (this.hasCronValue) return this.value() as string;
    return this.usesDefault ? this.defaultCron : '';
  }

  private get usesDefault(): boolean {
    return !!this.required() && this.operation() === OperationKeys.CREATE;
  }

  /**
   * @description Whether the schedule editor should be visible.
   * @summary Always visible unless the field is optional and still empty.
   */
  get showSelector(): boolean {
    return !this.effectiveAllowEmpty() || this.hasCronValue;
  }

  /** Accessible name of the eye button; announces when closing discards the value. */
  get toggleLabel(): string {
    const action = !this.open() ? 'enable' : !this.required() && this.hasCronValue ? 'remove' : 'close';
    return `component.cron_selector.${action}_schedule`;
  }

  /**
   * @description Initializes the field and seeds the default cron value.
   * @summary Seeds required empty fields, then opens the editor for required non-empty mode or
   * optional fields that already have a value.
   * @return {Promise<void>}
   */
  override async ngOnInit(): Promise<void> {
    await super.ngOnInit();
    if (this.usesDefault && !this.hasCronValue) this.handleCronChange(this.defaultCron);
    // read-only views have no toggle, so they always render (an empty value shows as `-`)
    this.open.set(
      this.isReadOnlyOperation ||
        !this.collapsable() ||
        (this.required() ? !this.effectiveAllowEmpty() : this.hasCronValue)
    );
  }

  /**
   * @description Toggles the schedule editor visibility.
   * @summary Untoggling keeps the default cron on required fields and clears the value on
   * optional ones.
   * @return {void}
   */
  handleToggleVisibility(): void {
    this.open.update((current) => !current);
    if (!this.open() && this.effectiveAllowEmpty()) {
      this.setValue(this.required() ? this.cronValue : '');
    }
  }

  /**
   * @description Empties the value and resets the builder, which stays open.
   * @return {void}
   */
  clearValue(): void {
    this.setValue('');
    this.builderKey.update((key) => key + 1);
  }

  /**
   * @description Applies a cron value coming from the builder.
   * @summary No-op on read-only operations.
   * @param {string} value - The generated cron expression.
   * @return {void}
   */
  handleCronChange(value: string): void {
    if (!this.isReadOnlyOperation) {
      this.setValue(value);
    }
  }
}
