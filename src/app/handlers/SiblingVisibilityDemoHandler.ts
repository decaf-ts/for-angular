/**
 * @module app/handlers/SiblingVisibilityDemoHandler
 * @description Handlers for the switch-driven sibling field visibility demo.
 * @summary The change handler is declared on the controlling property and bound to its field node;
 * it hides/shows the sibling fields by writing their `visibility` model and disabling/enabling
 * their controls. The submit handler shows the payload toast proving disabled siblings are omitted.
 */
import { NgxEventHandler } from '../../lib/handlers';
import type { DcfBaseDirective } from '../../lib/directives/base/base.directive';
import type { DcfCrudFieldComponent } from '../../lib/components/crud-field/crud-field.component';
import type { ICrudFormEvent } from '../../lib/shared/interfaces';
import type { KeyValue } from '../../lib/shared/types';
import { RenderProbeHandler } from './RenderProbeHandler';

/**
 * @description Change handler for the controlling switch of the visibility demo.
 * @summary Bound to the emitting field node by the engine; writes each sibling's `visibility`
 * model and disables/enables its `FormControl`, keeping the typed value across both directions.
 * @class SiblingVisibilityDemoHandler
 * @extends {NgxEventHandler}
 * @memberOf module:app/handlers/SiblingVisibilityDemoHandler
 */
export class SiblingVisibilityDemoHandler extends NgxEventHandler {
  /**
   * @description Toggles the sibling fields when the controlling switch changes.
   * @param {DcfBaseDirective} component - Controlling field node.
   * @param {{ value?: unknown }} event - Change event detail emitted by the checkbox.
   * @return {void}
   */
  ChangeEvent(component: DcfBaseDirective, event: { value?: unknown }): void {
    const hidden = String(event?.value) === 'true';
    for (const name of ['street', 'city']) {
      const sibling = component.findComponent(name)?.instance as DcfCrudFieldComponent | undefined;
      if (!sibling) continue;
      sibling.visibility.set({ hidden });
      const control = sibling.formControl();
      if (control) {
        if (hidden) control.disable();
        else control.enable();
      }
    }
  }
}

/**
 * @description Submit probe for the visibility demo.
 * @summary Shows the submitted payload as a toast so the live scenario can prove hidden siblings
 * are excluded from `NgxFormService.getFormData`.
 * @class SiblingVisibilitySubmitHandler
 * @extends {NgxEventHandler}
 * @memberOf module:app/handlers/SiblingVisibilityDemoHandler
 */
export class SiblingVisibilitySubmitHandler extends NgxEventHandler {
  /**
   * @description Reports the submit payload without persisting.
   * @template T - Directive type supplied by event dispatch.
   * @param {Partial<ICrudFormEvent>} event - Submit event envelope carrying `data`.
   * @param {KeyValue} [data] - Payload fallback when `event.data` is absent.
   * @param {T} [_instance] - Model directive binding target.
   * @param {...unknown} args - Additional dispatch arguments.
   * @return {Promise<void>} Resolves after the toast is requested.
   */
  override async handle<T extends DcfBaseDirective>(
    event: Partial<ICrudFormEvent>,
    data?: KeyValue,
    _instance?: T,
    ...args: unknown[]
  ): Promise<void> {
    void args;
    RenderProbeHandler.show(`Submit payload: ${JSON.stringify(event.data ?? data ?? {})}`);
  }
}
