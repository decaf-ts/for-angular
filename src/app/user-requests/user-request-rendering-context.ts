/**
 * @module app/user-requests/user-request-rendering-context
 * @summary Angular app-side rendering-engine facade implementing the shared `RenderingFacade`
 * contract from `@decaf-ts/ui-decorators/user-requests`.
 * @description Backs `getModal` with our generic library modal (`DcfModalComponent` +
 * `DcfRendererComponent`), `getToast` with `NgxToast`, `getSpinner` with `NgxSpinner` and
 * `router` with `NgxRouterService`.
 */
import { EnvironmentInjector, Injectable } from '@angular/core';
import { OperationKeys, ValidationError } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import {
    ComponentEventNames,
    DecafComponent,
    DecafSpinnerOptions,
    DecafToastOptions,
    IDecafModal,
    IDecafRouter,
    IDecafSpinner,
    IDecafToast,
} from '@decaf-ts/ui-decorators';
import type { RenderingFacade } from '@decaf-ts/ui-decorators/user-requests';
import type { DcfBaseDirective } from 'src/lib/directives/base/base.directive';
import { NgxRenderingEngine } from 'src/lib/engine/NgxRenderingEngine';
import { NgxRouterService } from 'src/lib/services/router/router.service';
import type { IBaseCustomEvent } from 'src/lib/shared/interfaces';
import type { CrudEvent, KeyValue } from 'src/lib/shared/types';
import { getNgxSpinner } from 'src/lib/utils/NgxSpinner';
import { getNgxToast } from 'src/lib/utils/NgxToast';
import { DcfModalComponent } from '../../lib/components/modal/modal.component';

/**
 * Resolves the model a generic modal should render, reading it wherever the shared request
 * pipeline carries it: directly on the component, on its props, or inside `props.request.payload`.
 */
export function resolveRequestModel(component: Partial<DecafComponent<Model>>): Model | undefined {
  const direct = component.model;
  if (Model.isModel(direct as unknown as Record<string, unknown>)) return direct as Model;
  const props = (component as KeyValue)['props'] as KeyValue | undefined;
  if (props) {
    const propModel = props['model'];
    if (Model.isModel(propModel as unknown as Record<string, unknown>)) return propModel as Model;
    const request = props['request'] as { payload?: Model } | undefined;
    const payload = request?.payload;
    if (Model.isModel(payload as unknown as Record<string, unknown>)) return payload as Model;
  }
  return undefined;
}

/**
 * @summary Angular app-side rendering-engine facade for user requests.
 * @description Implements `RenderingFacade` (`getModal`/`getToast`/`getSpinner`/`router`) backed
 * by the local `@decaf-ts/for-angular` library primitives. Forwards submit payloads emitted by
 * `DcfCrudWizardComponent`, re-throws `Error` payloads from `confirm` so invalid submissions
 * reject with `ValidationError`, and tears down the engine-created modal host on settlement.
 * @class AngularUserRequestRenderingContext
 * @implements {RenderingFacade}
 * @memberOf module:app/user-requests/user-request-rendering-context
 */
@Injectable()
export class AngularUserRequestRenderingContext implements RenderingFacade {
  constructor(private readonly environmentInjector: EnvironmentInjector) {}

  /** @summary Returns the library toast singleton configured with the given options. */
  async getToast(options: DecafToastOptions): Promise<IDecafToast> {
    return getNgxToast(options);
  }

  /** @summary Returns the library spinner singleton. */
  async getSpinner(_options: DecafSpinnerOptions): Promise<IDecafSpinner> {
    return getNgxSpinner();
  }

  /** @summary Returns the current Angular router (`NgxRouterService`). */
  router(): IDecafRouter {
    return this.environmentInjector.get(NgxRouterService) as unknown as IDecafRouter;
  }

  /**
   * @summary Creates and presents `DcfModalComponent` with the resolved model under CREATE.
   * @description Binds generic Submit/ValidationError handlers onto the modal globals, forwards
   * `DcfCrudWizardComponent`'s merged submit payload, tears down the engine-managed modal host
   * when settled, and forwards external backdrop/Escape dismissals to `modal.cancel()` so pending
   * user requests never hang.
   * @throws {ValidationError} When the request carries no resolvable model in its payload.
   * @throws {Error} Re-throws any `Error` payload carried by a `confirm` event.
   */
  async getModal<C extends DecafComponent<Model>>(component: Partial<C>, ..._args: unknown[]): Promise<IDecafModal> {
    const model = resolveRequestModel(component);
    if (!model) {
      throw new ValidationError(
        'Cannot present a user request modal without a model: none found in the request payload'
      );
    }

    const inputs = component as KeyValue;
    const modal = NgxRenderingEngine.createComponent<DcfModalComponent>(
      DcfModalComponent,
      {
        model,
        title: (inputs['title'] as string | undefined) ?? 'user-request.title',
        globals: {
          ...((inputs['globals'] as KeyValue | undefined) ?? {}),
          operation: OperationKeys.CREATE,
          isModalChild: true,
          notifyOnInvalidSubmit: true,
          handlers: {
            [ComponentEventNames.Submit]: (event: CrudEvent<Model>, _data: Model, instance: DcfBaseDirective) => {
              instance.listenEvent.emit(event as never);
            },
            [ComponentEventNames.ValidationError]: (
              event: CrudEvent<Model>,
              _data: Model,
              instance: DcfBaseDirective
            ) => {
              instance.listenEvent.emit(event as never);
            },
          },
        } as KeyValue,
      },
      this.environmentInjector
    );

    const originalConfirm = modal.confirm.bind(modal);
    const originalCancel = modal.cancel.bind(modal);
    let settled = false;

    const teardownModal = (): void => {
      modal.isOpen.set(false);
      modal.syncView();
      const overlayEl = modal.modalElement()?.nativeElement;
      NgxRenderingEngine.destroyHostComponent(modal);
      if (overlayEl?.isConnected) {
        overlayEl.remove();
      }
    };

    const dismissSub = modal.willDismissEvent.subscribe(() => {
      if (!settled) {
        void modal.cancel();
      }
    });

    modal.confirm = async (event?: IBaseCustomEvent): Promise<void> => {
      settled = true;
      dismissSub.unsubscribe();
      try {
        await originalConfirm(event);
      } finally {
        teardownModal();
      }
      if (event?.data instanceof Error) throw event.data;
    };

    modal.cancel = async (): Promise<void> => {
      settled = true;
      dismissSub.unsubscribe();
      try {
        await originalCancel();
      } finally {
        teardownModal();
      }
    };

    await modal.create();
    return modal as unknown as IDecafModal;
  }
}
