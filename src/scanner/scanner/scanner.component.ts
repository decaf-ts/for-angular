/**
 * @module scanner/scanner/scanner.component
 * @description Barcode and QR code reader wrapping `zxing-scanner`, with camera switch, torch, an error modal and
 * a manual-entry fallback.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import {
  AngularEngineKeys,
  DcfIconComponent,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import type { OverlayEventDetail } from '@ionic/core/components';
import { IonModal, IonSpinner } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import type { Result } from '@zxing/library';
import type { ZXingScannerComponent } from '@zxing/ngx-scanner';
import { ZXingScannerModule } from '@zxing/ngx-scanner';
import {
  fromZxingFormat,
  isWithinPause,
  limitManualInput,
  nextScannerDeviceIndex,
  normalizeFormats,
  normalizeManualInput,
  toZxingFormats,
} from './scanner.helpers';
import type { IScannerError, IScannerTheme, ScannerErrorReason, ScanResult } from './theme';
import { SCANNER_MANUAL_MAX_LENGTH, SCANNER_PAUSE_AFTER_SCAN, scannerTheme } from './theme';

/** Element of an inline Ionic modal, which Ionic moves to `document.body` while presented. */
type ModalOverlayElement = HTMLElement & { present?: () => Promise<void> };

/**
 * @description Reads barcodes and QR codes from the device camera and emits their text.
 * @summary Wraps `zxing-scanner` from `@zxing/ngx-scanner`, which owns the camera stream and decodes frames. The
 * component filters reads by {@link DcfScannerComponent.formats}, ignores reads for
 * {@link DcfScannerComponent.pauseAfterScan} ms after each emission, lets the user switch camera and toggle the
 * torch, shows camera failures in a modal and offers a manual-entry modal. Every result goes through `scannedEvent`.
 * @example
 * ```html
 * <ngx-decaf-scanner [formats]="['ean_13', 'qr_code']" (scannedEvent)="handleCode($event)" />
 * ```
 * @class DcfScannerComponent
 * @memberOf module:scanner/scanner/scanner.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-scanner',
  standalone: true,
  imports: [CommonModule, DcfIconComponent, DcfTranslatePipe, IonModal, IonSpinner, ZXingScannerModule],
  templateUrl: './scanner.component.html',
  styleUrl: './scanner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfScannerComponent implements IDecafComponent {
  /**
   * @description Formats the scanner accepts.
   * @summary Unset accepts `data_matrix`, `code_128` and `qr_code`. Strings that are not a `ScannerFormat` are
   * ignored; a code of any other format is never emitted.
   */
  readonly formats = input<readonly string[] | undefined>(undefined);
  /**
   * @description Milliseconds during which reads are ignored after an emission.
   * @summary Defaults to 2000 so a code held in front of the camera is emitted once.
   */
  readonly pauseAfterScan = input(SCANNER_PAUSE_AFTER_SCAN);
  /**
   * @description Draws the scan-area overlay over the preview.
   * @summary Decorative only: decoding reads the whole frame.
   */
  readonly showCropMask = input(true);
  /**
   * @description Shows the toolbar button that opens the manual-entry modal.
   * @summary Defaults to true.
   */
  readonly allowManualInput = input(true);
  /**
   * @description Maximum number of characters of a manual entry.
   * @summary Extra characters are not accepted. Defaults to 256.
   */
  readonly manualMaxLength = input(SCANNER_MANUAL_MAX_LENGTH);
  /**
   * @description Shows a close button that emits `closedEvent`.
   * @summary Hidden by default because the component is usually embedded.
   */
  readonly showClose = input(false);
  /**
   * @description Makes the scanner cover the whole viewport above the page content.
   * @summary False (default) fills the width of the container.
   */
  readonly fullscreen = input(false);
  /**
   * @description Additional classes for the scanner root element.
   * @summary Appended to the root slot of the theme.
   */
  readonly className = input('');
  /**
   * @description Stable identifier for this component instance.
   * @summary Prefixes the ids of the modal headings and the manual input.
   */
  readonly uid = input(`dcf-scanner-${generateRandomValue()}`);
  /**
   * @description Locale model shared with other Decaf components.
   * @summary An empty value follows the application locale.
   */
  readonly locale = model('');
  /**
   * @description Refresh-state model shared with other Decaf components.
   * @summary Allows the host to bind loading state to this instance in both directions.
   */
  readonly refreshing = model(false);
  /**
   * @description Controls automatic dark-palette handling.
   * @summary When enabled the component follows the media service dark preference.
   */
  readonly enableDarkMode = input(true);
  /** Handler registry written by the rendering engine. */
  readonly handlers = model<Record<string, UIFunctionLike>>({});
  /** Event registry written by the rendering engine. */
  readonly events = model<Record<string, UIFunctionLike>>({});

  /**
   * @description Emits each accepted code.
   * @summary Camera reads carry their format; manual entries carry `format: null`.
   */
  readonly scannedEvent = output<ScanResult>();
  /**
   * @description Emits when the scanner cannot read codes.
   * @summary Carries the reason and the translated message shown in the error modal.
   */
  readonly failedEvent = output<IScannerError>();
  /**
   * @description Emits when the user uses the close button.
   * @summary Only rendered while {@link showClose} is true.
   */
  readonly closedEvent = output<void>();

  readonly theme: IScannerTheme = scannerTheme;
  /** Formats the scanner accepts after normalization. */
  readonly acceptedFormats = computed(() => normalizeFormats(this.formats()));
  protected readonly zxingFormats = computed(() => toZxingFormats(this.acceptedFormats()));

  /** Permission reported by `zxing-scanner`; `undefined` until it answers. */
  readonly permission = signal<boolean | undefined>(undefined);
  /** Cameras reported by `zxing-scanner`. */
  readonly devices = signal<MediaDeviceInfo[]>([]);
  /** Camera `zxing-scanner` uses. */
  readonly selectedDevice = signal<MediaDeviceInfo | undefined>(undefined);
  /** Whether the torch is on. */
  readonly torch = signal(false);
  /** Torch compatibility reported by `zxing-scanner`. */
  readonly torchCompatible = signal<boolean | undefined>(undefined);
  /** Reason of the current failure, `null` while the scanner works. */
  readonly errorReason = signal<ScannerErrorReason | null>(null);
  /** Whether the error modal is open. */
  readonly errorModalOpen = signal(false);
  /** Whether the manual-entry modal is open. */
  readonly manualOpen = signal(false);
  /** Current manual-entry value. */
  readonly manualValue = signal('');

  /**
   * @description Computed class string for the scanner root.
   * @summary The embedded or fullscreen root slot plus the caller {@link className}.
   */
  readonly elementClass = computed(() =>
    `${this.fullscreen() ? this.theme.rootFullscreen : this.theme.root} ${this.className()}`.trim()
  );
  protected readonly canSwitchCamera = computed(() => this.devices().length > 1 && !this.errorReason());
  protected readonly canToggleTorch = computed(() => this.torchCompatible() === true && !this.errorReason());
  protected readonly canConfirmManual = computed(() => normalizeManualInput(this.manualValue()).length > 0);

  protected readonly scanner = viewChild<ZXingScannerComponent>('zxing');
  protected readonly errorModal = viewChild('errorModal', { read: IonModal });
  protected readonly errorModalElement = viewChild('errorModal', { read: ElementRef<ModalOverlayElement> });
  protected readonly manualModal = viewChild('manualModal', { read: IonModal });
  protected readonly manualModalElement = viewChild('manualModal', { read: ElementRef<ModalOverlayElement> });
  protected readonly manualInput = viewChild<ElementRef<HTMLInputElement>>('manualInput');
  protected readonly errorFocusTarget = viewChild<ElementRef<HTMLButtonElement>>('errorFocusTarget');
  protected readonly manualOpener = viewChild<ElementRef<HTMLButtonElement>>('manualOpener');

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly translate = inject(TranslateService, { optional: true });
  private lastEmittedAt: number | null = null;
  private restoreFocusTo: HTMLElement | null = null;
  private destroyed = false;

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
    effect(() => {
      const open = this.manualOpen();
      const target = this.manualInput()?.nativeElement;
      if (open && target) untracked(() => target.focus());
    });
    effect(() => {
      const open = this.errorModalOpen();
      const target = this.errorFocusTarget()?.nativeElement;
      if (open && target) untracked(() => target.focus());
    });
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.scanner()?.scanStop();
      this.teardownModal(this.errorModal(), this.errorModalElement()?.nativeElement, this.errorModalOpen());
      this.teardownModal(this.manualModal(), this.manualModalElement()?.nativeElement, this.manualOpen());
      this.restoreFocusTo = null;
    });
  }

  /**
   * @description Handles a decoded code from `zxing-scanner`.
   * @summary Emits `{ text, format, source: 'camera' }` when the code has text, its format is accepted, the
   * manual modal is closed and the pause after the last emission has passed. A read that throws is a failure
   * with reason `unknown`.
   * @param {Result | null | undefined} result - ZXing result.
   * @return {void}
   */
  handleScanComplete(result: Result | null | undefined): void {
    if (!result || this.destroyed || this.errorReason() || this.manualOpen()) return;
    let text: string;
    let format: ReturnType<typeof fromZxingFormat>;
    try {
      text = result.getText();
      format = fromZxingFormat(result.getBarcodeFormat());
    } catch {
      this.fail('unknown');
      return;
    }
    if (!text || !format || !this.acceptedFormats().includes(format)) return;
    const now = Date.now();
    if (isWithinPause(this.lastEmittedAt, now, this.pauseAfterScan())) return;
    this.lastEmittedAt = now;
    this.scannedEvent.emit({ text, format, source: 'camera' });
  }

  /**
   * @description Handles the permission answer of `zxing-scanner`.
   * @param {boolean} granted - Whether the user allowed the camera.
   * @return {void}
   */
  handlePermissionResponse(granted: boolean): void {
    if (!granted) {
      this.fail('permission-denied');
      return;
    }
    this.permission.set(true);
  }

  /**
   * @description Keeps the camera list and selects the first camera.
   * @param {MediaDeviceInfo[]} devices - Cameras found.
   * @return {void}
   */
  handleCamerasFound(devices: MediaDeviceInfo[]): void {
    if (!devices?.length) {
      this.fail('no-camera');
      return;
    }
    this.devices.set(devices);
    this.selectedDevice.set(devices[0]);
  }

  /**
   * @description Fails with reason `no-camera`.
   * @return {void}
   */
  handleCamerasNotFound(): void {
    this.fail('no-camera');
  }

  /**
   * @description Fails with reason `unknown`.
   * @return {void}
   */
  handleScanError(): void {
    this.fail('unknown');
  }

  /**
   * @description Records whether the selected camera can drive a torch.
   * @param {boolean | undefined} compatible - Compatibility reported by `zxing-scanner`.
   * @return {void}
   */
  handleTorchCompatible(compatible: boolean | undefined): void {
    this.torchCompatible.set(compatible);
    if (compatible !== true) this.torch.set(false);
  }

  /**
   * @description Selects the next camera, wrapping to the first.
   * @return {void}
   */
  handleSwitchCamera(): void {
    const list = this.devices();
    const current = this.selectedDevice();
    const next = nextScannerDeviceIndex(
      list.findIndex((device) => device.deviceId === current?.deviceId),
      list.length
    );
    if (next === null) return;
    this.torch.set(false);
    this.selectedDevice.set(list[next]);
  }

  /**
   * @description Turns the torch on or off.
   * @summary Does nothing while `zxing-scanner` does not report the torch as compatible.
   * @return {void}
   */
  handleToggleTorch(): void {
    if (this.torchCompatible() !== true) return;
    this.torch.update((on) => !on);
  }

  /**
   * @description Emits `closedEvent`.
   * @return {void}
   */
  handleClose(): void {
    this.closedEvent.emit();
  }

  /**
   * @description Closes the error modal and starts the scanner again.
   * @summary `zxing-scanner` is mounted again, so the browser asks for the permission again.
   * @return {void}
   */
  handleRetry(): void {
    this.closeErrorModal();
    this.errorReason.set(null);
    this.permission.set(undefined);
    this.torch.set(false);
    this.torchCompatible.set(undefined);
    this.devices.set([]);
    this.selectedDevice.set(undefined);
  }

  /**
   * @description Closes the error modal and keeps the error state.
   * @summary The toolbar stays usable, so the user can still enter a code by hand.
   * @return {void}
   */
  closeErrorModal(): void {
    if (!this.errorModalOpen()) return;
    this.errorModalOpen.set(false);
    this.restoreFocus();
  }

  /**
   * @description Syncs the error modal state when Ionic dismisses it (backdrop or Escape).
   * @return {void}
   */
  handleErrorModalDismiss(): void {
    this.closeErrorModal();
  }

  /**
   * @description Opens the manual-entry modal.
   * @param {Event} [event] - Click on the opener button.
   * @return {void}
   */
  openManual(event?: Event): void {
    if (this.manualOpen()) return;
    this.restoreFocusTo =
      (event?.currentTarget as HTMLElement | null) ?? this.manualOpener()?.nativeElement ?? this.activeElement();
    this.manualValue.set('');
    this.manualOpen.set(true);
  }

  /**
   * @description Keeps the typed value within {@link manualMaxLength}.
   * @param {Event} event - Input event of the text field.
   * @return {void}
   */
  handleManualInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const value = limitManualInput(target.value ?? '', this.manualMaxLength());
    if (target.value !== value) target.value = value;
    this.manualValue.set(value);
  }

  /**
   * @description Emits the trimmed manual entry and closes the modal.
   * @summary Does nothing while the value is blank.
   * @param {Event} [event] - Enter key or click; its default action is prevented.
   * @return {void}
   */
  handleManualConfirm(event?: Event): void {
    event?.preventDefault();
    const text = normalizeManualInput(this.manualValue());
    if (!text) return;
    this.scannedEvent.emit({ text, format: null, source: 'manual' });
    this.closeManual();
  }

  /**
   * @description Closes the manual-entry modal, clears the input and emits nothing.
   * @return {void}
   */
  closeManual(): void {
    if (!this.manualOpen()) return;
    this.manualOpen.set(false);
    this.manualValue.set('');
    this.restoreFocus();
  }

  /**
   * @description Moves the focus into the open modal once Ionic has presented it.
   * @return {void}
   */
  handleModalPresented(): void {
    if (this.manualOpen()) this.manualInput()?.nativeElement.focus();
    else if (this.errorModalOpen()) this.errorFocusTarget()?.nativeElement.focus();
  }

  /**
   * @description Syncs the manual modal state when Ionic dismisses it (backdrop or Escape).
   * @param {CustomEvent<OverlayEventDetail>} [event] - Ionic dismiss event.
   * @return {void}
   */
  handleManualDismiss(event?: CustomEvent<OverlayEventDetail>): void {
    void event;
    this.closeManual();
  }

  private fail(reason: ScannerErrorReason): void {
    if (this.destroyed) return;
    this.scanner()?.scanStop();
    this.errorReason.set(reason);
    this.permission.set(reason === 'permission-denied' ? false : this.permission());
    this.torch.set(false);
    const key = `scanner.errors.${reason}`;
    const translated = this.translate?.instant(key);
    this.failedEvent.emit({ reason, message: typeof translated === 'string' ? translated : key });
    if (!this.errorModalOpen()) {
      this.restoreFocusTo = this.activeElement() ?? this.manualOpener()?.nativeElement ?? null;
      this.errorModalOpen.set(true);
    }
  }

  private restoreFocus(): void {
    const target = this.restoreFocusTo;
    this.restoreFocusTo = null;
    if (target?.isConnected) target.focus();
  }

  private activeElement(): HTMLElement | null {
    const active = globalThis.document?.activeElement;
    return active instanceof HTMLElement && active !== globalThis.document.body ? active : null;
  }

  /**
   * A presented inline modal is moved to `document.body` by Ionic and outlives this component. It is dismissed,
   * its deferred `present` is neutralized and it is removed on the next animation frame (see the library modal).
   */
  private teardownModal(modal: IonModal | undefined, element: ModalOverlayElement | undefined, open: boolean): void {
    if (!modal || !element || !open) return;
    modal.isOpen = false;
    void modal.dismiss();
    element.present = (): Promise<void> => Promise.resolve();
    requestAnimationFrame(() => element.remove());
  }
}
