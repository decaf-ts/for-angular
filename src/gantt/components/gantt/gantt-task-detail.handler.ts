/**
 * @module gantt/components/gantt/gantt-task-detail.handler
 * @description Field-change boundary of the Gantt task detail form.
 * @summary Exposes {@link IGanttTaskDetailHost}, the typed contract the chart offers to its detail
 * form, and {@link GanttTaskDetailHandler}, the single entry point of the detail fields' change
 * events: it commits through the host and keeps a rejection message on the changed field's own
 * form control so the field renders the error slot itself.
 */
import type { AbstractControl } from '@angular/forms';
import { NgxEventHandler } from '@decaf-ts/for-angular';

/**
 * @description Outcome of one detail commit attempted by the chart host.
 * @summary `accepted` tells the handler whether the chart accepted the change; on refusal
 * `message` is the translated rejection text the handler writes into the field's control.
 * @interface IGanttTaskDetailCommitResult
 * @memberOf module:gantt/components/gantt/gantt-task-detail.handler
 */
export interface IGanttTaskDetailCommitResult {
  /** @description Whether the chart accepted and emitted the requested change. */
  readonly accepted: boolean;
  /** @description Translated rejection text, present only when the change was refused. */
  readonly message?: string;
}

/**
 * @description Typed boundary between the detail form handler and the Gantt chart.
 * @summary What the detail form needs from the chart: commit a date or progress change through the
 * chart's controlled operations and return the outcome with its rejection message. The chart
 * provides one adapter per model instance, so multiple charts never share state.
 * @interface IGanttTaskDetailHost
 * @memberOf module:gantt/components/gantt/gantt-task-detail.handler
 */
export interface IGanttTaskDetailHost {
  /**
   * @description Commits a start or end date change for the task being edited.
   * @param {'start' | 'end'} field - Date field that changed.
   * @param {string} value - New `yyyy-MM-dd` date selected in the field.
   * @return {IGanttTaskDetailCommitResult} Whether the chart accepted the change and, on
   * refusal, the translated rejection message.
   */
  commitDetailDate(field: 'start' | 'end', value: string): IGanttTaskDetailCommitResult;
  /**
   * @description Commits a progress change for the task being edited.
   * @param {unknown} value - Raw committed value from the progress input (percentage 0-100).
   * @return {IGanttTaskDetailCommitResult} Whether the chart accepted the change and, on
   * refusal, the translated rejection message.
   */
  commitDetailProgress(value: unknown): IGanttTaskDetailCommitResult;
}

/**
 * @description Detail field change event payload.
 * @summary The `changeEvent` detail emitted by the date picker and the number input carries the
 * raw committed value in `value`.
 * @interface IGanttTaskDetailChangeEvent
 * @memberOf module:gantt/components/gantt/gantt-task-detail.handler
 */
export interface IGanttTaskDetailChangeEvent {
  /** @description Raw value committed by the field. */
  readonly value?: unknown;
}

/**
 * @description Minimal surface of a rendered detail field node read by the handler.
 * @summary Structurally satisfied by the engine-materialized date picker and number input:
 * the property name signal, the bound form control and the owning render session.
 * @interface IGanttTaskDetailField
 * @memberOf module:gantt/components/gantt/gantt-task-detail.handler
 */
export interface IGanttTaskDetailField {
  /** @description Property name of the field (`start`, `end` or `progress`). */
  readonly name?: () => string;
  /** @description Form control bound to the field, when the field exposes it. */
  readonly formControl?: () => AbstractControl | undefined;
  /**
   * @description Owning render session carrying the model and the root form group.
   * @return {Object | undefined} Session snapshot with the rendered model and its form group.
   */
  readonly session?: () =>
    | {
        readonly model?: unknown;
        readonly formGroup?: { get(path: string): AbstractControl | null };
      }
    | undefined;
}

/**
 * @description Handler of the Gantt task detail form fields.
 * @summary Routes each `changeEvent` of the detail fields to the chart host stored on the
 * rendered model and writes a refused commit's translated message onto the changed field's own
 * control. A valid commit clears only that field's error. The no-op `SubmitEvent` consumes an
 * implicit Enter submit so it never reaches the persistence pipeline.
 * @class GanttTaskDetailHandler
 * @extends {NgxEventHandler}
 * @memberOf module:gantt/components/gantt/gantt-task-detail.handler
 */
export class GanttTaskDetailHandler extends NgxEventHandler {
  /**
   * @description Handles a detail field change event bound to the emitting field node.
   * @summary Resolves the chart host from the rendered model, clears the field's own error,
   * commits the value through the host and marks the control dirty and touched; a refused commit
   * writes the translated rejection message into the control's errors and a valid commit leaves
   * the control error-free.
   * @param {IGanttTaskDetailField} component - Emitting field node.
   * @param {IGanttTaskDetailChangeEvent} event - Field change payload.
   * @param {string} name - Property name of the emitting field.
   * @return {void}
   */
  ChangeEvent(component: IGanttTaskDetailField, event: IGanttTaskDetailChangeEvent, name: string): void {
    const session = component.session?.();
    const host = (session?.model as { readonly detailHost?: IGanttTaskDetailHost } | undefined)?.detailHost;
    if (!host) return;
    const componentName = component.name?.();
    const field = typeof componentName === 'string' && componentName ? componentName : typeof name === 'string' ? name : '';
    if (field !== 'start' && field !== 'end' && field !== 'progress') return;
    const control = component.formControl?.() ?? session?.formGroup?.get(field) ?? undefined;
    if (!control) return;
    control.setErrors(null);
    const value = event?.value;
    const result =
      field === 'progress'
        ? host.commitDetailProgress(value)
        : host.commitDetailDate(field, typeof value === 'string' ? value : String(value ?? ''));
    if (!result.accepted && result.message) control.setErrors({ ganttRejection: result.message });
    control.markAsDirty();
    control.markAsTouched();
  }

  /**
   * @description Consumes the detail form's submit event as a no-op.
   * @summary An implicit Enter submit stays inside the form and never reaches the persistence
   * pipeline; the detail fields commit immediately on change.
   * @return {void}
   */
  SubmitEvent(): void {
    // no-op: detail fields commit on change; an implicit Enter submit must not persist
  }
}
