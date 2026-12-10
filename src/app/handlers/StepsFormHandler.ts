/**
 * @module app/handlers/StepsFormHandler
 * @description Submit handler for the stepped form demo model.
 * @summary Intercepts `DcfCrudWizardComponent` submissions on `SteppedForm` so the form-only demo
 * does not attempt repository persistence, logs the submitted flat record, and re-emits a
 * handler-free notification event for hosting pages.
 */
import { Model } from '@decaf-ts/decorator-validation';
import { DcfBaseDirective } from 'src/lib/directives/base/base.directive';
import { NgxEventHandler } from 'src/lib/handlers';
import { getLogger } from 'src/lib/shared/helpers';
import type { CrudEvent, KeyValue } from 'src/lib/shared/types';
import { getNgxToast } from 'src/lib/utils/NgxToast';

/** @description Custom notification event name emitted after handling a stepped form submission. */
export const STEPPED_FORM_SUBMITTED_EVENT = 'stepped-form:submitted';

/**
 * @description Handles submit events from `SteppedForm`.
 * @summary Works on both `/features/steps-form` (forwarding the wizard's merged payload to the page's
 * `(listenEvent)` binding without re-triggering the handler) and `/models/steps-form-model`
 * (where `DcfPageComponent` hosts the model directly and the toast confirms completion).
 * @class StepsFormHandler
 * @extends {NgxEventHandler}
 * @memberOf module:app/handlers/StepsFormHandler
 */
export class StepsFormHandler extends NgxEventHandler {
  /** @description Most recent payload submitted through this handler. */
  static lastSubmitted: KeyValue | undefined;

  /**
   * @description Logs the submission, notifies the user and forwards to hosting pages.
   * @param {CrudEvent<Model>} event - Wizard submit event envelope.
   * @param {unknown} data - Submitted data.
   * @param {unknown} instance - Bound directive/renderer instance emitting `listenEvent`.
   * @return {Promise<void>} Resolves once logging and optional toast notification complete.
   */
  override async handle(event?: CrudEvent<Model>, data?: unknown, instance?: unknown): Promise<void> {
    const payload = event?.data ?? data;
    StepsFormHandler.lastSubmitted = payload && typeof payload === 'object' ? (payload as KeyValue) : undefined;

    getLogger(StepsFormHandler).info(`SteppedForm submit: ${JSON.stringify(payload)}`);

    const target = instance as Partial<Pick<DcfBaseDirective, 'listenEvent'>> | undefined;
    if (target?.listenEvent && typeof target.listenEvent.emit === 'function') {
      target.listenEvent.emit({
        ...(event ?? {}),
        name: STEPPED_FORM_SUBMITTED_EVENT,
        handler: undefined,
        data: payload,
      } as never);
    }

    try {
      await getNgxToast().success('stepped-form.submitted');
    } catch {
      // Ignore overlay failures in headless unit-test environments without an attached app shell.
    }
  }
}
