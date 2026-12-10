/**
 * @module app/handlers/RenderProbeHandler
 * @description Demo handler for model render, click and transaction hooks.
 * @summary Presents a toast for each demonstration hook; submit handlers explicitly persist by
 * calling the received model directive's `submit` method.
 */
import { NgxEventHandler } from 'src/lib/handlers';
import type { CrudOperations } from '@decaf-ts/db-decorators';
import type { Model } from '@decaf-ts/decorator-validation';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import type { DcfBaseDirective } from '../../lib/directives/base/base.directive';
import type { DcfModelDirective } from '../../lib/directives/model/model.directive';
import type { ICrudFormEvent } from '../../lib/shared/interfaces';
import type { CrudEvent, KeyValue } from '../../lib/shared/types';
import { getNgxToast } from '../../lib/utils/NgxToast';

/**
 * @description Demo handler that reports model UI and transaction hooks.
 * @summary Render/click/transaction hooks show toasts. A submit handler owns persistence and
 * calls the model directive's `submit`, which runs the transaction handler pipeline.
 * @class RenderProbeHandler
 * @extends {NgxEventHandler}
 * @memberOf module:app/handlers/RenderProbeHandler
 */
export class RenderProbeHandler extends NgxEventHandler {
  /**
   * @description Presents a toast with the given message.
   * @param {string} message - Toast text.
   * @param {'top' | 'bottom'} [position='top'] - Screen position for the toast.
   * @return {void} Starts toast creation and presentation.
   */
  static show(message: string, position: 'top' | 'bottom' = 'top'): void {
    void getNgxToast()
      .create({ message, duration: 3000, position })
      .then((toast) => {
        const present = (toast as { present?: () => Promise<void> } | null)?.present;
        if (present) void present.call(toast);
      });
  }

  /**
   * @description Inline callback used by the `@uionrender` demo.
   * @param {unknown} component - Component instance supplied to the render callback.
   * @param {unknown} name - Rendered input or hook name.
   * @param {unknown} value - Current input value.
   * @return {Promise<void>} Resolves after the callback starts its toast.
   */
  static async showToast(component: unknown, name: unknown, value: unknown): Promise<void> {
    console.log(component, name, value);
    RenderProbeHandler.show(`Async hook: ${String(name)}`, 'bottom');
  }

  /**
   * @description Shows a toast when the render hook runs.
   * @param {unknown} _component - Rendered component instance.
   * @param {unknown} name - Name associated with the render hook.
   * @return {Promise<void>} Resolves after toast creation is requested.
   */
  override async render(_component: unknown, name: unknown): Promise<void> {
    RenderProbeHandler.show(`Render hook fired: ${String(name)}`);
  }

  /**
   * @description Shows a toast for a decorated click event.
   * @param {unknown} _component - Component that emitted the click.
   * @param {unknown} _event - Original click event.
   * @param {unknown} prop - Property associated with the click.
   * @return {Promise<void>} Resolves after toast creation is requested.
   */
  override async handleClick(_component: unknown, _event: unknown, prop: unknown): Promise<void> {
    RenderProbeHandler.show(`Click hook fired: ${String(prop)}`);
  }

  /**
   * @description Handles SubmitEvent and persists through the model directive.
   * @summary Bound to the model directive and receives it again as `instance`; calls
   * `this.submit(event, undefined, true)` so the transaction handler owns hooks, persistence and
   * success feedback. The returned object is the handler's demonstration result.
   * @param {CrudEvent<Model>} event - Submit event and form payload.
   * @param {KeyValue} _data - Form data argument supplied by event dispatch.
   * @param {DcfModelDirective<Model>} _instance - Model directive used as the handler binding target.
   * @param {CrudOperations} _role - CRUD operation requested by the form.
   * @return {Promise<{ success: boolean, aborted: boolean, message: string }>} Demo result after persistence.
   */
  override async submit(
    this: DcfModelDirective<Model>,
    event: CrudEvent<Model>,
    _data: KeyValue,
    _instance: DcfModelDirective<Model>,
    _role: CrudOperations
  ): Promise<{ success: boolean; aborted: boolean; message: string }> {
    RenderProbeHandler.show('Submit handler fired');
    await this.submit(event, undefined, true);
    return { success: true, aborted: false, message: 'probe' };
  }

  /**
   * @description Handles fallback event keys; SubmitEvent owns persistence.
   * @summary Persists a submit through the supplied model directive. Other keys handled by this
   * fallback only show a toast.
   * @template T - Directive type supplied by event dispatch.
   * @param {Partial<ICrudFormEvent>} event - Event envelope and optional submit context.
   * @param {KeyValue} [data] - Event payload when `event.data` is absent.
   * @param {T} [instance] - Model directive receiving the event.
   * @param {...unknown} args - Additional dispatch arguments; the first is the operation role.
   * @return {Promise<void>} Resolves after optional submit persistence or toast handling.
   */
  override async handle<T extends DcfBaseDirective>(
    event: Partial<ICrudFormEvent>,
    data?: KeyValue,
    instance?: T,
    ...args: unknown[]
  ): Promise<void> {
    if (event.name === ComponentEventNames.Submit) {
      const directive = instance as unknown as DcfModelDirective<Model> | undefined;
      if (directive) {
        const submitEvent = {
          ...event,
          data: event.data ?? data,
          role: args[0] as CrudOperations | undefined,
        } as CrudEvent<Model>;
        await directive.submit(submitEvent, undefined, true);
        return;
      }
    }
    RenderProbeHandler.show('handle fired (fallback for a key without its own method)');
  }

  /**
   * @description Shows the CREATE pre-hook toast and returns the model unchanged.
   * @param {unknown} model - Model prepared for CREATE.
   * @return {Promise<unknown>} The same model, allowing CREATE to continue.
   */
  override async beforeCreate(model: unknown): Promise<unknown> {
    RenderProbeHandler.show('beforeCreate fired');
    return model;
  }

  /**
   * @description Shows the UPDATE pre-hook toast and returns the model unchanged.
   * @param {unknown} model - Model prepared for UPDATE.
   * @return {Promise<unknown>} The same model, allowing UPDATE to continue.
   */
  override async beforeUpdate(model: unknown): Promise<unknown> {
    RenderProbeHandler.show('beforeUpdate fired');
    return model;
  }

  /**
   * @description Shows the CREATE post-hook toast and returns the persisted model unchanged.
   * @param {unknown} model - Persisted CREATE result.
   * @return {Promise<unknown>} The same model, preserving the transaction result.
   */
  override async afterCreate(model: unknown): Promise<unknown> {
    RenderProbeHandler.show('afterCreate fired', 'bottom');
    return model;
  }

  /**
   * @description Shows the UPDATE post-hook toast and returns the persisted model unchanged.
   * @param {unknown} model - Persisted UPDATE result.
   * @return {Promise<unknown>} The same model, preserving the transaction result.
   */
  override async afterUpdate(model: unknown): Promise<unknown> {
    RenderProbeHandler.show('afterUpdate fired', 'bottom');
    return model;
  }
}
