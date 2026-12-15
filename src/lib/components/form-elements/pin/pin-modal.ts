/**
 * @module lib/components/form-elements/pin/pin-modal
 * @description Modal presentation helper for the pin component.
 * @summary Exposes {@link presentModalPin}, which opens `ngx-decaf-pin` inside `ngx-decaf-modal`
 * through the shared `getNgxModalComponent` helper, mirroring `presentModalConfirm`.
 */
import type { EnvironmentInjector } from '@angular/core';
import type { IonModal } from '@ionic/angular';
import { ActionRoles } from '../../../shared/constants';
import { getNgxModalComponent } from '../../modal/modal.component';
import type { DcfModalComponent } from '../../modal/modal.component';
import './pin.component';
import type { IPinModalProps } from './theme';

/**
 * @description Presents the pin component inside the shared modal.
 * @summary Opens `ngx-decaf-pin` in `ngx-decaf-modal` with transparent header styling and the
 * `dcf-modal-pin` class; the simplified props are forwarded through `globals`. The returned
 * `IonModal` follows the `presentModalConfirm` contract: completing the code dismisses with the
 * code under role `confirm` (the component's `codeCompleteEvent` carries `data`), while closing,
 * backdrop or Escape dismisses with `undefined` under role `cancel`. The consumer calls
 * `await modal.present()` and reads `await modal.onDidDismiss()`.
 *
 * @param {IPinModalProps} [props={}] - Simplified pin props forwarded to `ngx-decaf-pin`.
 * @param {boolean} [awaitDismiss=false] - When true, the helper presents the modal, awaits the
 * dismiss itself and resolves with the final data: the confirmed code, or `undefined` when the
 * modal is dismissed without a code (cancel). When false (default), resolves with the presented
 * `IonModal` and the consumer drives the dismissal.
 * @param {EnvironmentInjector} [injector] - Optional environment injector for dependency injection.
 * @returns {Promise<IonModal | string | undefined>} With `awaitDismiss` false (default), the
 * presented `IonModal` instance. With `awaitDismiss` true, the confirmed code or `undefined` on
 * cancel.
 * @example
 * ```ts
 * // Default: return the modal for manual dismissal
 * const modal = await presentModalPin({ length: 4, mustConfirmCode: true }, false, injector);
 * await modal.present();
 * const { role, data } = await modal.onDidDismiss(); // confirm -> data = code; cancel -> undefined
 *
 * // Await dismiss and resolve the code directly (undefined on cancel)
 * const code = await presentModalPin({ length: 4, mustConfirmCode: true }, true, injector);
 * ```
 * @memberOf module:lib/components/form-elements/pin/pin-modal
 */
export async function presentModalPin(
  props?: IPinModalProps,
  awaitDismiss?: false,
  injector?: EnvironmentInjector
): Promise<IonModal>;
export async function presentModalPin(
  props: IPinModalProps | undefined,
  awaitDismiss: true,
  injector?: EnvironmentInjector
): Promise<string | undefined>;
export async function presentModalPin(
  props: IPinModalProps = {},
  awaitDismiss: boolean = false,
  injector?: EnvironmentInjector
): Promise<IonModal | string | undefined> {
  const modal = await getNgxModalComponent(
    {
      tag: 'ngx-decaf-pin',
      headerTransparent: true,
      className: 'dcf-modal-pin',
      globals: Object.assign({}, { role: ActionRoles.confirm }, props, { alert: false }),
    } as unknown as Partial<DcfModalComponent>,
    {},
    injector
  );
  if (awaitDismiss) {
    await modal.present();
    const { data } = await modal.onDidDismiss();
    return (data as string | undefined) ?? undefined;
  }
  return modal;
}
