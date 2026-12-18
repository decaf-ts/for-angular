/**
 * @module lib/components/modal/modal-confirm.component
 * @description Confirmation and alert dialog built on the modal component.
 * @summary Exposes {@link DcfModalConfirmComponent}, extending {@link DcfModalComponent} with a
 * translated confirmation message, an optional typed confirmation code gate and confirm/cancel
 * actions, plus the one-call entry points `presentModalConfirm` and `presentModalAlert`.
 */

/*
 * MIGRATION NOTES — decisions taken while porting from `for-angular`, to revisit as the port advances.
 *
 * 1. Upstream `showConfirmButton = true` re-assignments in `ngOnInit` are dropped: locally it is
 *    a read-only signal input whose default (`true`) already covers both branches.
 * 2. User-directed API extension (2026-09-25), NOT upstream parity: `alert` renders a single OK
 *    button (default `primary`) and confirm renders cancel + confirm with the confirm button
 *    defaulting to `danger`; both overridable through `buttonColor`. Upstream renders NO buttons
 *    for alert and colors the confirm button `danger` only for DELETE, `primary` otherwise.
 */

import { Component, EnvironmentInjector, OnInit, input, model, signal, computed} from '@angular/core';
import { CrudOperations, OperationKeys } from '@decaf-ts/db-decorators';
import { IonModal } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import type { InputInputEventDetail } from '../../directives/form-field/form-field.directive';
import { Dynamic } from '../../engine/decorators';
import { ActionRoles, CrudOperationRoles } from '../../shared/constants';
import { generateRandomValue } from '../../shared/helpers';
import type { ActionRole, ElementColor, KeyValue } from '../../shared/types';
import { DcfButtonComponent } from '../button/button.component';
import { DcfInputFieldComponent } from '../form-elements/input-field/input-field.component';
import { DcfIconComponent } from '../icon/icon.component';
import { DcfModalComponent, getNgxModalComponent } from './modal.component';
import type { IModalConfirmTheme, IModalTheme } from './theme';
import { modalConfirmTheme, modalTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Confirmation and alert dialog component.
 * @summary Extends {@link DcfModalComponent} to render a translated confirmation message
 * (`component.modal.confirm.operations.<role>.message`), an optional typed confirmation code and
 * confirm/cancel buttons. When `alert` is set, the dialog renders an alert layout with the danger
 * icon and no action button grid.
 *
 * @extends {DcfModalComponent}
 * @implements {OnInit}
 *
 * @example
 * ```typescript
 * const modal = await presentModalConfirm({ data: { uid: '1', item: 'User', pk: 'id' } });
 * ```
 *
 * @public
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-modal-confirm',
  templateUrl: './modal-confirm.component.html',
  standalone: true,
  imports: [TranslatePipe, DcfButtonComponent, DcfIconComponent, DcfInputFieldComponent],
})
export class DcfModalConfirmComponent extends DcfModalComponent implements OnInit {
  /**
   * @description Template class slots of the confirm modal component.
   * @summary Carries the theme map consumed by the template (dialog body, alert title row,
   * message content, typed confirmation code gate and the action button grid).
   * @type {IModalConfirmTheme}
   * @memberOf DcfModalConfirmComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IModalTheme & IModalConfirmTheme>>}
   */
  override readonly theme = input<Partial<IModalTheme & IModalConfirmTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IModalTheme & IModalConfirmTheme>}
   */
  protected override readonly resolvedTheme = computed<IModalTheme & IModalConfirmTheme>(() => mergeTheme<IModalTheme & IModalConfirmTheme>({ ...modalTheme, ...modalConfirmTheme } as unknown as IModalTheme & IModalConfirmTheme, this.theme()));

  /**
   * @description Data used to generate the confirmation message.
   * @summary Carries the item label, primary key, and unique identifier for the entity being confirmed.
   * @type {KeyValue | undefined}
   */
  readonly data = input<KeyValue | undefined>();

  /**
   * @description CRUD operation represented by the confirmation modal.
   * @summary Defines which operation the modal is confirming, such as create, update, or delete.
   * @type {CrudOperations | undefined}
   */
  readonly role = input<CrudOperations | undefined>();

  /**
   * @description Custom confirmation message.
   * @summary Overrides the localized default message when provided; otherwise resolved during
   * initialization from the operation role and the injected data.
   * @type {ModelSignal<string | undefined>}
   */
  readonly message = model<string | undefined>();

  /**
   * @description Enables alert-style confirmation behavior.
   * @summary When true, the modal is styled and configured as an alert confirmation.
   * @type {boolean}
   * @default false
   */
  readonly alert = input<boolean>(false);

  /**
   * @description Controls the visibility of the modal cancel button.
   * @summary When true, the cancel button renders in the button grid; when false, it is omitted.
   * @type {boolean}
   * @default true
   */
  readonly showCancelButton = input<boolean>(true);

  /**
   * @description Controls the visibility of the modal confirm button.
   * @summary When true, the confirm button renders in the button grid; when false, it is omitted.
   * @type {boolean}
   * @default true
   */
  readonly showConfirmButton = input<boolean>(true);

  /**
   * @description Overrides the action button color.
   * @summary In `alert` mode colors the single OK button (default `primary`); in confirm mode
   * colors the confirm button (default `danger`). The cancel button keeps its clear default skin.
   * @type {ElementColor | undefined}
   * @default undefined
   */
  readonly buttonColor = input<ElementColor | undefined>();

  /**
   * @description Overrides the icon rendered in the badge.
   * @summary When set, the badge renders this icon name instead of the contextual default
   * (`ti-alert-square-rounded` for alert, `ti-trash` for DELETE, `ti-info-circle` otherwise).
   * @type {string | undefined}
   * @default undefined
   */
  readonly icon = input<string | undefined>();

  /**
   * @description Resolves the color that drives the icon badge tint.
   * @summary Follows the action button: `buttonColor` when set, otherwise the mode default
   * (`primary` for alert, `danger` for confirm), so badge and button always match.
   * @type {ElementColor}
   */
  protected get badgeColor(): ElementColor {
    return this.buttonColor() ?? (this.alert() ? 'primary' : 'danger');
  }

  /**
   * @description Resolves the tint classes of the icon badge.
   * @summary Looks the resolved badge color up in the theme's color map, falling back to the
   * neutral chip for colors without a dedicated tint.
   * @type {string}
   */
  protected get badgeColorClasses(): string {
    return this.resolvedTheme().iconBadgeColor[this.badgeColor] ?? this.resolvedTheme().iconBadgeColor['default'];
  }

  /**
   * @description Resolves the icon rendered inside the badge.
   * @summary Prefers the caller-provided `icon` name; otherwise picks the contextual default.
   * @type {string}
   */
  protected get badgeIcon(): string {
    return (
      this.icon() ??
      (this.alert()
        ? 'ti-alert-square-rounded'
        : this.resolvedRole() === OperationKeys.DELETE
          ? 'ti-trash'
          : 'ti-info-circle')
    );
  }

  /**
   * @description Controls whether the confirm code input is required.
   * @summary When true, submission is gated behind a typed confirmation code; when false, the confirm button is enabled directly.
   * @type {boolean}
   * @default false
   */
  readonly requireConfirmCode = input<boolean>(false);

  /**
   * @description CRUD operation resolved for the message key and confirm button styling.
   * @summary Falls back to `OperationKeys.DELETE` whenever the caller `role` is unset or is not a
   * CRUD operation (for example the `confirm` dismiss role), so the message always resolves
   * against an existing catalog entry and an unset role still renders the destructive `danger`
   * button color.
   * @type {Signal<CrudOperations>}
   */
  readonly resolvedRole = signal<CrudOperations>(OperationKeys.DELETE);

  /**
   * @description Code used to allow submission of the modal.
   * @summary When provided, the modal is submitted when the code matches the confirm code.
   * @type {string}
   */
  confirmCode: string = generateRandomValue(6).toLowerCase();

  /**
   * @description Allows the submission of the modal.
   * @summary When true, the submit button is enabled; when false, it is disabled.
   * @type {boolean}
   */
  allowSubmit: boolean = false;

  /**
   * @description Initializes the confirmation modal content.
   * @summary Resolves localized title and message text from the resolved operation role and injected data, then prepares the base modal.
   *
   * @returns {Promise<void>} - A promise that resolves when initialization is complete.
   */
  override async ngOnInit(): Promise<void> {
    this.getLocale(this.name());
    const { uid, item, pk } = (this.data() || {}) as KeyValue;
    const role = this.role();
    const operationRole: CrudOperations =
      role && (CrudOperationRoles as readonly string[]).includes(role) ? role : OperationKeys.DELETE;
    this.resolvedRole.set(operationRole);
    // upstream also re-set `showConfirmButton` to `true` on both branches; locally it is a
    // read-only signal input whose default already covers both paths.
    if (this.requireConfirmCode()) {
      this.confirmCode = generateRandomValue(6).toLowerCase();
      this.allowSubmit = false;
    } else {
      this.allowSubmit = true;
    }
    this.changeDetectorRef.detectChanges();

    if (!this.message()) {
      this.message.set(
        (await this.translate(`${this.locale()}.confirm.operations.${operationRole}.message`, {
          '0': uid,
          '1': item,
          '2': pk,
        })) as string
      );
    }
    this.changeDetectorRef.detectChanges();
    await this.initialize();
  }

  /**
   * @description Handles the confirmation modal action.
   * @summary Confirms the modal when requested and passes the selected payload, otherwise cancels the modal.
   *
   * @param {'confirm' | 'cancel'} [role='confirm'] - The action to perform.
   * @returns {Promise<void>} - A promise that resolves when the action completes.
   */
  async handleAction(role: 'confirm' | 'cancel' = 'confirm'): Promise<void> {
    if (role === ActionRoles.confirm)
      return await this.confirm({
        name: 'ModalConfirmComponent',
        data: {
          role,
          data: this.data(),
        },
      });
    return await this.cancel();
  }

  /**
   * @description Updates the submission gate from the typed confirmation code.
   * @summary Enables submission only while the typed value equals the generated confirmation code.
   *
   * @param {InputInputEventDetail} event - The input event detail carrying the typed value.
   * @returns {void} - Does not return a value.
   */
  handleConfirmInputChanges(event: InputInputEventDetail): void {
    this.allowSubmit = event?.value === this.confirmCode;
    this.changeDetectorRef.detectChanges();
  }
}

/**
 * @description Presents a standard confirmation modal.
 * @summary Opens the confirmation modal with transparent header styling and a hidden close button.
 *
 * @param {Partial<DcfModalConfirmComponent>} props - Properties used to initialize the confirmation modal.
 * @param {ActionRole} [role=ActionRoles.confirm] - The dismiss role applied to the modal.
 * @param {EnvironmentInjector} [injector] - Optional environment injector for dependency injection.
 * @returns {Promise<IonModal>} - A promise that resolves with the presented modal instance.
 */
export async function presentModalConfirm(
  props: KeyValue = {},
  role: ActionRole = ActionRoles.confirm,
  injector?: EnvironmentInjector
): Promise<IonModal> {
  return await getNgxModalComponent(
    {
      tag: 'ngx-decaf-modal-confirm',
      headerTransparent: true,
      className: `dcf-modal-confirm dcf-${role}`,
      globals: Object.assign({}, { role }, props, { alert: false }),
    } as unknown as Partial<DcfModalComponent>,
    {},
    injector
  );
}

/**
 * @description Presents an alert-style confirmation modal.
 * @summary Opens the confirmation modal with alert styling and a visible close button.
 *
 * @param {Partial<DcfModalConfirmComponent>} props - Properties used to initialize the alert modal.
 * @param {ActionRole} [role=ActionRoles.close] - The dismiss role applied to the modal.
 * @param {EnvironmentInjector} [injector] - Optional environment injector for dependency injection.
 * @returns {Promise<IonModal>} - A promise that resolves with the presented modal instance.
 */
export async function presentModalAlert(
  props: KeyValue = {},
  role: ActionRole = ActionRoles.close,
  injector?: EnvironmentInjector
): Promise<IonModal> {
  return await getNgxModalComponent(
    {
      tag: 'ngx-decaf-modal-confirm',
      headerTransparent: true,
      className: `dcf-modal-confirm dcf-modal-alert dcf-${role}`,
      showCloseButton: true,
      globals: Object.assign({}, { role }, props, { alert: true }),
    } as unknown as Partial<DcfModalComponent>,
    {},
    injector
  );
}
