/**
 * @module app/models/MedicationScheduleModel
 * @description Medication reminder schedule model ported from upstream for-angular.
 * @summary List and CRUD-form decorated model whose `cronExpression` field is rendered by the
 * cron selector field (`ngx-decaf-cron-selector-field`). Upstream declared the field under the
 * unregistered tag `app-cron-selector-field`, which rendered no field at all; the registered
 * tag is used here.
 */
import { pk } from '@decaf-ts/core';
import { model, Model, type ModelArg, required } from '@decaf-ts/decorator-validation';

import { uielement, uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { DcfCronSelectorFieldComponent } from '../../cron/components/cron-selector-field/cron-selector-field.component';

/**
 * @description Medication schedule: identifier, reminder name and cron expression.
 * @class MedicationScheduleModel
 * @extends {Model}
 * @memberOf module:app/models/MedicationScheduleModel
 */
@uilistmodel('ngx-decaf-list-item', { icon: 'ti-cup' })
@uimodel('ngx-decaf-crud-form', { empty: { showButton: true } })
@model()
export class MedicationScheduleModel extends Model {
  /**
   * @description Component this route renders by tag that is not served at boot: the `src/cron`
   * selector field. The rendering engine does not read this property; the reference keeps the
   * component's import alive, so evaluating this module runs its `@Dynamic()` and registers its
   * selector.
   */
  static ngxProviders = [DcfCronSelectorFieldComponent];

  /** @description User-supplied string primary key; list description. */
  @pk({ type: String, generated: false })
  @uielement('ngx-decaf-crud-field', {
    label: 'medication_schedule.id.label',
    placeholder: 'medication_schedule.id.placeholder',
  })
  @uilistprop('description')
  id!: string;

  /** @description Required reminder name; list title. */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'medication_schedule.name.label',
    placeholder: 'medication_schedule.name.placeholder',
  })
  @uilistprop('title')
  name!: string;

  /** @description Required cron expression edited by the cron selector field. */
  @required()
  @uielement('ngx-decaf-cron-selector-field', {
    label: 'medication_schedule.cron_expression.label',
    describeCron: true,
  })
  cronExpression!: string;

  constructor(args: ModelArg<MedicationScheduleModel> = {}) {
    super(args);
  }
}
