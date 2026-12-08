/**
 * @module for-angular/cron/components/cron-selector-field
 * @summary Form-field adapter that renders {@link CronBuilderComponent} as a decaf CRUD field.
 * @description Extends the root {@link CrudFieldComponent} so a decaf model
 * property rendered by the CRUD form can edit a cron expression. Optionally
 * collapses behind an eye toggle (`allowEmpty`) that enables or disables the
 * schedule.
 * @memberOf module:for-angular/cron/components/cron-selector-field
 */

import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, OnChanges, OnInit } from '@angular/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { CrudFieldComponent, Dynamic, IconComponent } from '@decaf-ts/for-angular';
import { IonButton, IonLabel } from '@ionic/angular/standalone';
import { TranslatePipe } from '@ngx-translate/core';
import { CronBuilderComponent } from '../cron-builder/cron-builder.component';

/**
 * Cron-selector CRUD form field.
 *
 * @description Wraps {@link CronBuilderComponent} as a decaf CRUD field so a
 * model property renders a cron-expression editor inside a `CrudFormComponent`.
 * When `allowEmpty` is set the field adds an eye button that shows or hides
 * the builder (hiding clears an optional value); required, non-empty fields always show it.
 * @class CronSelectorFieldComponent
 * @memberOf module:for-angular/cron/components/cron-selector-field
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-cron-selector-field',
  standalone: true,
  imports: [CommonModule, TranslatePipe, IonButton, IonLabel, IconComponent, CronBuilderComponent],
  templateUrl: './cron-selector-field.component.html',
  styleUrls: ['./cron-selector-field.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CronSelectorFieldComponent extends CrudFieldComponent implements OnInit, OnChanges {
  /** Cron expression that seeds a required field on create. */
  readonly defaultCron = '0 9 * * *';

  /** Adds a visibility button; closing the builder clears an optional cron value. */
  @Input()
  allowEmpty = false;

  /** When `false`, the builder is always open and an optional value gets a clear button instead of the visibility one. */
  @Input()
  collapsable = true;

  /** Forwards to {@link CronBuilderComponent.hideDaily}. */
  @Input()
  hideDaily = false;

  /** Forwards to {@link CronBuilderComponent.hideInterval}. */
  @Input()
  hideInterval = false;

  /** Forwards to {@link CronBuilderComponent.hideWeekly}. */
  @Input()
  hideWeekly = false;

  /** Forwards to {@link CronBuilderComponent.hideFields}. */
  @Input()
  hideFields = false;

  /** Forwards to {@link CronBuilderComponent.compact}. */
  @Input()
  compact = false;

  /** Forwards to {@link CronBuilderComponent.describeCron}. */
  @Input()
  describeCron = false;

  /** Whether the underlying CRUD field accepts multiple values. */
  @Input()
  override multiple = true;

  /** Whether the cron builder is visible. */
  open = false;

  /** Changes on {@link CronSelectorFieldComponent.clearValue} to recreate the builder with its defaults. */
  builderKey = 0;

  /** Whether a non-empty cron value is currently set. */
  get hasCronValue(): boolean {
    return typeof this.value === 'string' && this.value.trim().length > 0;
  }

  /**
   * The stored cron value. When unset it is empty, so the builder starts blank,
   * except for a required field on create, which starts with {@link CronSelectorFieldComponent.defaultCron}.
   */
  get cronValue(): string {
    if (this.hasCronValue) return this.value as string;
    return this.usesDefault ? this.defaultCron : '';
  }

  private get usesDefault(): boolean {
    return !!this.required && this.operation === OperationKeys.CREATE;
  }

  /** Whether the selector should be rendered (always shown for required values). */
  get showSelector(): boolean {
    return !this.allowEmpty || this.hasCronValue;
  }

  get toggleLabel(): string {
    const action = !this.open ? 'enable' : !this.required && this.hasCronValue ? 'remove' : 'close';
    return `component.cron_selector.${action}_schedule`;
  }

  override async ngOnInit(): Promise<void> {
    await super.initialize();
    if(!this.required) {
      this.allowEmpty = true;
    }
    if (this.usesDefault) {
      this.handleCronChange(this.cronValue);
    }
    // read-only views have no toggle, so they always render (an empty value shows as `-`)
    this.open =
      this.isReadOnlyOperation || !this.collapsable || (this.required ? !this.allowEmpty : this.hasCronValue);
    this.changeDetectorRef.markForCheck();
  }

  toggleVisibility(): void {
    this.open = !this.open;
    if (!this.open) {
      this.setValue(this.allowEmpty && !this.required ? '' : this.cronValue);
    }
    this.changeDetectorRef.markForCheck();
  }

  /** Empties the value and resets the builder, which stays open. */
  clearValue(): void {
    this.setValue('');
    this.builderKey++;
    this.changeDetectorRef.markForCheck();
  }

  handleCronChange(value: string): void {
    if (!this.isReadOnlyOperation) {
      this.setValue(value);
    }
  }
}
