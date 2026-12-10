/**
 * @module app/handlers/RouteHandlersDemoHandler
 * @description Route-scoped submit handler used by the handlers demonstration.
 * @summary Shows that route handlers replace matching model handler keys and persist submits
 * through the renderer's model directive.
 */
import { NgxEventHandler } from 'src/lib/handlers';
import type { CrudOperations } from '@decaf-ts/db-decorators';
import type { Model } from '@decaf-ts/decorator-validation';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import type { DcfBaseDirective } from '../../lib/directives/base/base.directive';
import type { DcfModelDirective } from '../../lib/directives/model/model.directive';
import type { ICrudFormEvent } from '../../lib/shared/interfaces';
import type { CrudEvent, KeyValue } from '../../lib/shared/types';
import { RenderProbeHandler } from './RenderProbeHandler';

/**
 * @description Handler for route-level submit overrides.
 * @summary The route replaces the model's matching submit key. The handler owns persistence and
 * calls the renderer's model directive after its route-specific toast.
 * @class RouteHandlersDemoHandler
 * @extends {NgxEventHandler}
 * @memberOf module:app/handlers/RouteHandlersDemoHandler
 */
export class RouteHandlersDemoHandler extends NgxEventHandler {
  /**
   * @description Shows the route override, then persists SubmitEvent through the model directive.
   * @template T - Directive type supplied by event dispatch.
   * @param {Partial<ICrudFormEvent>} event - Event envelope and optional submit context.
   * @param {KeyValue} [data] - Event payload when `event.data` is absent.
   * @param {T} [instance] - Renderer model directive receiving the event.
   * @param {...unknown} args - Additional dispatch arguments; the first is the operation role.
   * @return {Promise<void>} Resolves after optional submit persistence.
   */
  override async handle<T extends DcfBaseDirective>(
    event: Partial<ICrudFormEvent>,
    data?: KeyValue,
    instance?: T,
    ...args: unknown[]
  ): Promise<void> {
    RenderProbeHandler.show('Route handler fired: submit');
    if (event.name !== ComponentEventNames.Submit) return;
    const directive = instance as unknown as DcfModelDirective<Model> | undefined;
    if (!directive) return;
    const submitEvent = {
      ...event,
      data: event.data ?? data,
      role: event.role ?? (args[0] as CrudOperations | undefined),
    } as CrudEvent<Model>;
    await directive.submit(submitEvent, undefined, true);
  }
}
