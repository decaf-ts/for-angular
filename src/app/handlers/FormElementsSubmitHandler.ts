/**
 * @module app/handlers/FormElementsSubmitHandler
 * @description Validation-only submit handler for the form-elements page.
 * @summary Owns the submit event of both form-elements demo forms and deliberately skips
 * persistence: the page validates library form elements on non-repository models, and the
 * task forbids creating app data through the UI.
 */
import { NgxEventHandler } from '../../lib/handlers';

/**
 * @description No-op owner of the demo forms' submit event.
 * @summary A registered submit handler owns persistence (upstream form contract): its presence
 * keeps the default `NgxTransactionHandler`, which would try to resolve a repository these
 * forms do not have, from running on a valid submit. Validation feedback does not come from
 * here: `DcfCrudFormComponent.submit` marks the controls touched and emits `submitInvalidEvent`
 * before any submit event can fire, which is what turns the `@required` error states on.
 * @class FormElementsSubmitHandler
 * @extends {NgxEventHandler}
 * @memberOf module:app/handlers/FormElementsSubmitHandler
 */
export class FormElementsSubmitHandler extends NgxEventHandler {
  /**
   * @description Receives the validated submit event without persisting.
   * @return {Promise<void>} Resolves immediately.
   */
  override async handle(): Promise<void> {
    return Promise.resolve();
  }
}
