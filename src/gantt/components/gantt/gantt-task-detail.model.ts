/**
 * @module gantt/components/gantt/gantt-task-detail.model
 * @description Library-owned model and definition factory for the Gantt task detail form.
 * @summary Declares the detail fields rendered by `ngx-decaf-crud-form` through
 * `ngx-decaf-renderer`. Each field routes its change to {@link GanttTaskDetailHandler} and holds
 * the chart boundary on the model instance; {@link ganttTaskDetailDefinition} builds the field
 * definition and drops the `end` field for a milestone.
 */
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import { ComponentEventNames, uielement, uihandlers, uimodel, uion } from '@decaf-ts/ui-decorators';
import { NgxRenderingEngine } from '@decaf-ts/for-angular';
import type { RenderDefinition } from '@decaf-ts/for-angular';
import { GanttTaskDetailHandler, type IGanttTaskDetailHost } from './gantt-task-detail.handler';

/**
 * @description Model of the Gantt task detail panel.
 * @summary Renders as a button-less `ngx-decaf-crud-form`: clear and submit controls are hidden
 * (`buttons.clear: false`, `theme.buttonsGrid: 'hidden'`) and a no-op submit handler consumes an
 * implicit Enter. Each field commits immediately on change through the per-instance
 * {@link IGanttTaskDetailHost} and owns its rejection error slot.
 * @class GanttTaskDetailModel
 * @extends {Model}
 * @memberOf module:gantt/components/gantt/gantt-task-detail.model
 */
@uimodel('ngx-decaf-crud-form', { buttons: { clear: false }, theme: { buttonsGrid: 'hidden' } })
@uihandlers({ [ComponentEventNames.Submit]: GanttTaskDetailHandler })
@model()
export class GanttTaskDetailModel extends Model {
  /** @description Task start date as `yyyy-MM-dd`, committed immediately on change. */
  @uielement('ngx-decaf-date-picker', { label: 'component.gantt.detail_start', errorPrefix: '' })
  @uion({ [ComponentEventNames.Change]: () => GanttTaskDetailHandler })
  start?: string;

  /** @description Task end date as `yyyy-MM-dd`, committed immediately on change. */
  @uielement('ngx-decaf-date-picker', { label: 'component.gantt.detail_end', errorPrefix: '' })
  @uion({ [ComponentEventNames.Change]: () => GanttTaskDetailHandler })
  end?: string;

  /** @description Task progress percentage (0-100), committed immediately on change. */
  @uielement('ngx-decaf-input', {
    label: 'component.gantt.detail_progress',
    type: 'number',
    min: '0',
    max: '100',
    step: 1,
    errorPrefix: '',
  })
  @uion({ [ComponentEventNames.Change]: () => GanttTaskDetailHandler })
  progress?: string | number;

  /** @description Chart adapter of this model instance; never read from static state. */
  readonly detailHost: IGanttTaskDetailHost;

  /**
   * @description Creates the detail model with its field values and chart adapter.
   * @param {ModelArg<GanttTaskDetailModel>} [args={}] - Initial field values (`start`, `end`, `progress`).
   * @param {IGanttTaskDetailHost} detailHost - Chart adapter receiving the field commits.
   */
  constructor(args: ModelArg<GanttTaskDetailModel> = {}, detailHost: IGanttTaskDetailHost) {
    super(args);
    this.detailHost = detailHost;
  }
}

/**
 * @description Builds the renderer definition of the task detail model.
 * @summary Converts the decorated model through the rendering engine and, for a milestone,
 * removes the `end` field so a milestone exposes a single date field.
 * @param {GanttTaskDetailModel} model - Detail model carrying the field values.
 * @param {boolean} milestone - Whether the rendered task is a milestone.
 * @return {RenderDefinition} Definition ready for `ngx-decaf-renderer`'s `[definition]` input.
 * @function ganttTaskDetailDefinition
 * @memberOf module:gantt/components/gantt/gantt-task-detail.model
 */
export function ganttTaskDetailDefinition(model: GanttTaskDetailModel, milestone: boolean): RenderDefinition {
  const definition = NgxRenderingEngine.instance().getDecorators(model, {}) as RenderDefinition;
  if (!milestone) return definition;
  return {
    ...definition,
    children: (definition.children ?? []).filter((child) => child.props?.['name'] !== 'end'),
  };
}
