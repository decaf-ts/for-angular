import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { BarcodeFormat } from '@zxing/library';
import en from '../../assets/i18n/en.json';
import pt from '../../assets/i18n/pt.json';
import { DcfScannerComponent } from './scanner.component';
import { ZXingScannerComponent } from './testing/zxing-scanner.stub';
import { SCANNER_FORMATS, scannerTheme } from './theme';
import type { IScannerError, ScannerErrorReason, ScannerFormat, ScanResult } from './theme';

// `@zxing/ngx-scanner` owns the camera and the decoder: the specs swap it for a stub with the same inputs and outputs.
vi.mock('@zxing/ngx-scanner', async () => await import('./testing/zxing-scanner.stub'));

const ZXING: Record<ScannerFormat, BarcodeFormat> = {
  qr_code: BarcodeFormat.QR_CODE,
  data_matrix: BarcodeFormat.DATA_MATRIX,
  code_128: BarcodeFormat.CODE_128,
  code_39: BarcodeFormat.CODE_39,
  ean_13: BarcodeFormat.EAN_13,
  ean_8: BarcodeFormat.EAN_8,
  upc_a: BarcodeFormat.UPC_A,
  upc_e: BarcodeFormat.UPC_E,
};

function read(text: string, format: BarcodeFormat): { getText: () => string; getBarcodeFormat: () => BarcodeFormat } {
  return { getText: () => text, getBarcodeFormat: () => format };
}

function device(deviceId: string): MediaDeviceInfo {
  return { deviceId, kind: 'videoinput', label: deviceId, groupId: 'g' } as MediaDeviceInfo;
}

describe('DcfScannerComponent', () => {
  let fixture: ComponentFixture<DcfScannerComponent>;
  let component: DcfScannerComponent;
  let scanned: ScanResult[];
  let failures: IScannerError[];

  beforeEach(async () => {
    ZXingScannerComponent.instances = [];
    await TestBed.configureTestingModule({
      imports: [DcfScannerComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', en);
    translate.setTranslation('pt', pt);
    translate.use('en');
  });

  afterEach(() => {
    fixture?.destroy();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function mount(inputs: Record<string, unknown> = {}): void {
    fixture = TestBed.createComponent(DcfScannerComponent);
    component = fixture.componentInstance;
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    scanned = [];
    failures = [];
    component.scannedEvent.subscribe((value) => scanned.push(value));
    component.failedEvent.subscribe((value) => failures.push(value));
    fixture.detectChanges();
  }

  function host(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function zxing(): ZXingScannerComponent {
    return ZXingScannerComponent.instances[ZXingScannerComponent.instances.length - 1];
  }

  function button(action: string): HTMLButtonElement | null {
    return host().querySelector(`[data-action="${action}"]`);
  }

  function emit(run: () => void): void {
    run();
    fixture.detectChanges();
  }

  function grant(): void {
    emit(() => zxing().permissionResponse.emit(true));
  }

  /** Mounts the body of the inline `ion-modal` (jsdom never reaches the Ionic presentation step). */
  function mountModal(kind: 'error' | 'manual'): void {
    const modals = host().querySelectorAll('ion-modal');
    modals[kind === 'error' ? 0 : 1].dispatchEvent(new CustomEvent('ionMount'));
    fixture.detectChanges();
  }

  function dismissModal(kind: 'error' | 'manual', role = 'backdrop'): void {
    const modals = host().querySelectorAll('ion-modal');
    modals[kind === 'error' ? 0 : 1].dispatchEvent(new CustomEvent('didDismiss', { detail: { role } }));
    fixture.detectChanges();
  }

  function openManual(): HTMLInputElement {
    const opener = button('manual')!;
    opener.focus();
    opener.click();
    fixture.detectChanges();
    mountModal('manual');
    return host().querySelector('[data-modal="manual"] input') as HTMLInputElement;
  }

  function type(input: HTMLInputElement, value: string): void {
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  describe('S2 - reading codes', () => {
    it('[C14] renders zxing-scanner with converted formats and cover fit, with a named spinner until permission is granted', () => {
      mount();
      expect(host().querySelector('zxing-scanner')).toBeTruthy();
      expect(zxing().formats).toEqual([BarcodeFormat.DATA_MATRIX, BarcodeFormat.CODE_128, BarcodeFormat.QR_CODE]);
      expect(zxing().previewFitMode).toBe('cover');
      const status = host().querySelector('[role="status"]') as HTMLElement;
      expect(status.getAttribute('aria-label')).toBe(en.scanner.loading);
      expect(status.querySelector('ion-spinner')).toBeTruthy();
      grant();
      expect(host().querySelector('[role="status"]')).toBeNull();
      fixture.destroy();

      mount({ formats: ['ean_13', 'qr_code'] });
      expect(zxing().formats).toEqual([BarcodeFormat.EAN_13, BarcodeFormat.QR_CODE]);
    });

    it('[C15] emits once per code inside pauseAfterScan: 0 and 1500 ms give one, 0 and 2500 ms give two', () => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(10_000);
      mount();
      grant();
      emit(() => zxing().scanComplete.emit(read('ABC', BarcodeFormat.QR_CODE)));
      vi.setSystemTime(11_500);
      emit(() => zxing().scanComplete.emit(read('ABC', BarcodeFormat.QR_CODE)));
      expect(scanned).toEqual([{ text: 'ABC', format: 'qr_code', source: 'camera' }]);
      fixture.destroy();

      vi.setSystemTime(20_000);
      mount();
      grant();
      emit(() => zxing().scanComplete.emit(read('ABC', BarcodeFormat.QR_CODE)));
      vi.setSystemTime(22_500);
      emit(() => zxing().scanComplete.emit(read('ABC', BarcodeFormat.QR_CODE)));
      expect(scanned).toEqual([
        { text: 'ABC', format: 'qr_code', source: 'camera' },
        { text: 'ABC', format: 'qr_code', source: 'camera' },
      ]);
    });

    it('[C16] default formats accept data_matrix, code_128 and qr_code only; listed formats are accepted; invalid strings are ignored', () => {
      mount({ pauseAfterScan: 0 });
      grant();
      for (const format of SCANNER_FORMATS) emit(() => zxing().scanComplete.emit(read(format, ZXING[format])));
      emit(() => zxing().scanComplete.emit(read('pdf', BarcodeFormat.PDF_417)));
      expect(scanned.map((r) => r.format)).toEqual(['qr_code', 'data_matrix', 'code_128']);
      fixture.destroy();

      mount({ pauseAfterScan: 0, formats: ['ean_13', 'not-a-format'] });
      grant();
      expect(component.acceptedFormats()).toEqual(['ean_13']);
      expect(zxing().formats).toEqual([BarcodeFormat.EAN_13]);
      emit(() => zxing().scanComplete.emit(read('4006381333931', BarcodeFormat.EAN_13)));
      emit(() => zxing().scanComplete.emit(read('QR', BarcodeFormat.QR_CODE)));
      expect(scanned).toEqual([{ text: '4006381333931', format: 'ean_13', source: 'camera' }]);
      fixture.destroy();

      mount({ pauseAfterScan: 0, formats: [...SCANNER_FORMATS] });
      grant();
      for (const format of SCANNER_FORMATS) emit(() => zxing().scanComplete.emit(read(format, ZXING[format])));
      expect(scanned.map((r) => r.format)).toEqual([...SCANNER_FORMATS]);
    });

    it('[C17] scanComplete without text emits nothing and raises no error', () => {
      mount();
      grant();
      expect(() => {
        emit(() => zxing().scanComplete.emit(read('', BarcodeFormat.QR_CODE)));
        emit(() => zxing().scanComplete.emit(undefined));
      }).not.toThrow();
      expect(scanned).toEqual([]);
      expect(failures).toEqual([]);
      expect(component.errorReason()).toBeNull();
    });

    it('[C18] destroy calls scanStop() and leaves no timer of its own behind', () => {
      // A timer created directly by the scanner sources is the scanner's own; timers that Angular scheduling or jsdom
      // internals (focus, selection) create are not. The scanner pause is time-stamp based, so the list stays empty.
      const own: string[] = [];
      const realTimeout = globalThis.setTimeout;
      const realInterval = globalThis.setInterval;
      const track = (stack = ''): void => {
        const frames = stack.split('\n');
        const caller = frames[frames.findIndex((frame) => frame.includes('@vitest/spy')) + 1] ?? '';
        if (/src\/scanner\/scanner\/scanner\.(component|helpers)\.ts/.test(caller)) own.push(caller);
      };
      vi.spyOn(globalThis, 'setTimeout').mockImplementation(((
        handler: TimerHandler,
        ms?: number,
        ...args: unknown[]
      ) => {
        track(new Error().stack);
        return realTimeout(handler as () => void, ms, ...args);
      }) as typeof setTimeout);
      vi.spyOn(globalThis, 'setInterval').mockImplementation(((
        handler: TimerHandler,
        ms?: number,
        ...args: unknown[]
      ) => {
        track(new Error().stack);
        return realInterval(handler as () => void, ms, ...args);
      }) as typeof setInterval);
      mount();
      grant();
      emit(() => zxing().scanComplete.emit(read('ABC', BarcodeFormat.QR_CODE)));
      emit(() => zxing().scanComplete.emit(read('ABC', BarcodeFormat.QR_CODE)));
      openManual();
      button('manual-cancel')!.click();
      fixture.detectChanges();
      const instance = zxing();
      fixture.destroy();
      expect(instance.scanStopCalls).toBe(1);
      expect(own).toEqual([]);
      expect(scanned).toHaveLength(1);
    });

    it('[C19] showCropMask draws a decorative overlay over the preview; decoding still reads the whole frame', () => {
      mount();
      grant();
      const mask = host().querySelector('.dcf-scanner-mask') as HTMLElement;
      expect(mask).toBeTruthy();
      expect(mask.getAttribute('aria-hidden')).toBe('true');
      expect(mask.classList.contains('pointer-events-none')).toBe(true);
      expect(mask.contains(host().querySelector('zxing-scanner'))).toBe(false);
      emit(() => zxing().scanComplete.emit(read('EDGE', BarcodeFormat.QR_CODE)));
      expect(scanned).toEqual([{ text: 'EDGE', format: 'qr_code', source: 'camera' }]);
      fixture.destroy();

      mount({ showCropMask: false });
      expect(host().querySelector('.dcf-scanner-mask')).toBeNull();
    });

    it('[C20] camerasFound selects the first device; the switch button cycles and wraps, disabled with 0 or 1 device', () => {
      mount();
      expect(button('switch-camera')!.disabled).toBe(true);
      emit(() => zxing().camerasFound.emit([device('a'), device('b'), device('c')]));
      expect(component.selectedDevice()?.deviceId).toBe('a');
      expect(zxing().device?.deviceId).toBe('a');
      expect(button('switch-camera')!.disabled).toBe(false);
      const order: string[] = [];
      for (let i = 0; i < 3; i++) {
        button('switch-camera')!.click();
        fixture.detectChanges();
        order.push(zxing().device!.deviceId);
      }
      expect(order).toEqual(['b', 'c', 'a']);
      fixture.destroy();

      mount();
      emit(() => zxing().camerasFound.emit([device('only')]));
      expect(button('switch-camera')!.disabled).toBe(true);
    });

    it('[C21] the torch button toggles the torch and swaps the bolt icon; disabled while torchCompatible is not true', () => {
      mount();
      grant();
      const icon = (): string =>
        fixture.debugElement.query(By.css('[data-action="torch"] ngx-decaf-icon')).componentInstance.name();
      expect(button('torch')!.disabled).toBe(true);
      emit(() => zxing().torchCompatible.emit(false));
      expect(button('torch')!.disabled).toBe(true);
      emit(() => zxing().torchCompatible.emit(true));
      expect(button('torch')!.disabled).toBe(false);
      expect(icon()).toBe('ti-bolt');
      button('torch')!.click();
      fixture.detectChanges();
      expect(zxing().torch).toBe(true);
      expect(icon()).toBe('ti-bolt-off');
      expect(button('torch')!.getAttribute('aria-pressed')).toBe('true');
      button('torch')!.click();
      fixture.detectChanges();
      expect(zxing().torch).toBe(false);
      expect(icon()).toBe('ti-bolt');
    });

    it('[C22] showClose renders a close button that emits closed; hidden by default', () => {
      mount();
      expect(button('close')).toBeNull();
      fixture.destroy();
      mount({ showClose: true });
      let closed = 0;
      component.closedEvent.subscribe(() => closed++);
      button('close')!.click();
      expect(closed).toBe(1);
    });

    it('[C23] fullscreen false fills the container width; true is fixed inset-0', () => {
      mount();
      let root = host().firstElementChild as HTMLElement;
      expect(root.classList.contains('w-full')).toBe(true);
      expect(root.classList.contains('fixed')).toBe(false);
      fixture.componentRef.setInput('fullscreen', true);
      fixture.detectChanges();
      root = host().firstElementChild as HTMLElement;
      expect(root.classList.contains('fixed')).toBe(true);
      expect(root.classList.contains('inset-0')).toBe(true);
    });
  });

  describe('S3 - error modal', () => {
    const triggers: Array<[ScannerErrorReason, () => void]> = [
      ['permission-denied', () => zxing().permissionResponse.emit(false)],
      ['no-camera', () => zxing().camerasNotFound.emit(new Event('no camera'))],
      ['unknown', () => zxing().scanError.emit(new Error('decoder crashed'))],
    ];

    it('[C24] refused permission, camerasNotFound or a scan error opens the modal with the reason message, emits failed and hides the preview', () => {
      for (const [reason, trigger] of triggers) {
        mount();
        emit(trigger);
        expect(failures, reason).toEqual([{ reason, message: en.scanner.errors[reason] }]);
        expect(component.errorModalOpen()).toBe(true);
        mountModal('error');
        expect(host().querySelector('[data-error-message]')?.textContent?.trim()).toBe(en.scanner.errors[reason]);
        expect(host().querySelector('zxing-scanner')).toBeNull();
        expect(host().querySelector('[role="status"]')).toBeNull();
        fixture.destroy();
      }

      TestBed.inject(TranslateService).use('pt');
      mount();
      emit(() => zxing().permissionResponse.emit(false));
      expect(failures).toEqual([{ reason: 'permission-denied', message: pt.scanner.errors['permission-denied'] }]);
    });

    it('[C25] Try again closes the modal and starts the scanner again', () => {
      mount();
      emit(() => zxing().permissionResponse.emit(false));
      mountModal('error');
      const first = zxing();
      button('retry')!.click();
      fixture.detectChanges();
      expect(component.errorModalOpen()).toBe(false);
      expect(component.errorReason()).toBeNull();
      expect(ZXingScannerComponent.instances.length).toBe(2);
      expect(zxing()).not.toBe(first);
      expect(host().querySelector('[role="status"]')).toBeTruthy();
      grant();
      emit(() => zxing().scanComplete.emit(read('AGAIN', BarcodeFormat.QR_CODE)));
      expect(scanned).toEqual([{ text: 'AGAIN', format: 'qr_code', source: 'camera' }]);
    });

    it('[C26] the no-camera reason offers no Try again', () => {
      mount();
      emit(() => zxing().camerasNotFound.emit(new Event('none')));
      mountModal('error');
      expect(button('error-close')).toBeTruthy();
      expect(button('retry')).toBeNull();
      fixture.destroy();

      mount();
      emit(() => zxing().permissionResponse.emit(false));
      mountModal('error');
      expect(button('retry')).toBeTruthy();
    });

    it('[C27] closing the error modal keeps the error state with the toolbar usable', () => {
      mount();
      emit(() => zxing().permissionResponse.emit(false));
      mountModal('error');
      button('error-close')!.click();
      fixture.detectChanges();
      expect(component.errorModalOpen()).toBe(false);
      expect(component.errorReason()).toBe('permission-denied');
      expect(host().querySelector('zxing-scanner')).toBeNull();
      expect(button('manual')!.disabled).toBe(false);
      button('manual')!.click();
      fixture.detectChanges();
      expect(component.manualOpen()).toBe(true);
      fixture.destroy();

      mount();
      emit(() => zxing().scanError.emit(new Error('x')));
      mountModal('error');
      dismissModal('error');
      expect(component.errorModalOpen()).toBe(false);
      expect(component.errorReason()).toBe('unknown');
      expect(button('manual')!.disabled).toBe(false);
    });
  });

  describe('S4 - manual entry', () => {
    it('[C28] allowManualInput shows the scanner.manual.open button, opening a modal with a focused input, Confirm and Cancel', () => {
      mount();
      expect(button('manual')!.textContent?.trim()).toBe(en.scanner.manual.open);
      const input = openManual();
      expect(component.manualOpen()).toBe(true);
      expect(input).toBeTruthy();
      expect(document.activeElement).toBe(input);
      expect(button('manual-confirm')!.textContent?.trim()).toBe(en.scanner.manual.confirm);
      expect(button('manual-cancel')!.textContent?.trim()).toBe(en.scanner.manual.cancel);
      fixture.destroy();

      mount({ allowManualInput: false });
      expect(button('manual')).toBeNull();
    });

    it('[C29] Confirm or Enter emits the trimmed text with format null and source manual, then closes and clears', () => {
      mount();
      let input = openManual();
      type(input, '  4006381333931 ');
      button('manual-confirm')!.click();
      fixture.detectChanges();
      expect(scanned).toEqual([{ text: '4006381333931', format: null, source: 'manual' }]);
      expect(component.manualOpen()).toBe(false);
      expect(component.manualValue()).toBe('');

      input = openManual();
      expect(input.value).toBe('');
      type(input, ' X-1 ');
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      fixture.detectChanges();
      expect(scanned[1]).toEqual({ text: 'X-1', format: null, source: 'manual' });
      expect(component.manualOpen()).toBe(false);
      expect(component.manualValue()).toBe('');
    });

    it('[C30] a blank value disables Confirm and emits nothing', () => {
      mount();
      const input = openManual();
      expect(button('manual-confirm')!.disabled).toBe(true);
      type(input, '   ');
      expect(button('manual-confirm')!.disabled).toBe(true);
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      fixture.detectChanges();
      component.handleManualConfirm();
      expect(scanned).toEqual([]);
      expect(component.manualOpen()).toBe(true);
    });

    it('[C31] Cancel or the backdrop closes, clears and emits nothing', () => {
      mount();
      let input = openManual();
      type(input, 'abc');
      button('manual-cancel')!.click();
      fixture.detectChanges();
      expect(component.manualOpen()).toBe(false);
      expect(component.manualValue()).toBe('');

      input = openManual();
      type(input, 'def');
      dismissModal('manual');
      expect(component.manualOpen()).toBe(false);
      expect(component.manualValue()).toBe('');
      expect(scanned).toEqual([]);
    });

    it('[C32] no camera read is emitted while the manual modal is open', () => {
      mount({ pauseAfterScan: 0 });
      grant();
      openManual();
      emit(() => zxing().scanComplete.emit(read('HIDDEN', BarcodeFormat.QR_CODE)));
      expect(scanned).toEqual([]);
      button('manual-cancel')!.click();
      fixture.detectChanges();
      emit(() => zxing().scanComplete.emit(read('SHOWN', BarcodeFormat.QR_CODE)));
      expect(scanned).toEqual([{ text: 'SHOWN', format: 'qr_code', source: 'camera' }]);
    });

    it('[C33] input beyond manualMaxLength (default 256) is not accepted', () => {
      mount();
      let input = openManual();
      expect(input.getAttribute('maxlength')).toBe('256');
      type(input, 'x'.repeat(300));
      expect(input.value.length).toBe(256);
      expect(component.manualValue().length).toBe(256);
      fixture.destroy();

      mount({ manualMaxLength: 5 });
      input = openManual();
      type(input, 'abcdefg');
      expect(input.value).toBe('abcde');
      button('manual-confirm')!.click();
      expect(scanned).toEqual([{ text: 'abcde', format: null, source: 'manual' }]);
    });
  });

  describe('S5 - accessibility and theme', () => {
    it('[C38] modals take the focus and return it to the opener; icon-only buttons are named touch targets', () => {
      mount({ showClose: true });
      const opener = button('manual')!;
      const input = openManual();
      expect(document.activeElement).toBe(input);
      button('manual-cancel')!.click();
      fixture.detectChanges();
      expect(document.activeElement).toBe(opener);

      opener.focus();
      emit(() => zxing().permissionResponse.emit(false));
      mountModal('error');
      expect(document.activeElement).toBe(button('error-close'));
      button('error-close')!.click();
      fixture.detectChanges();
      expect(document.activeElement).toBe(opener);

      for (const action of ['switch-camera', 'torch', 'close']) {
        const control = button(action)!;
        expect(control.getAttribute('aria-label'), action).toBeTruthy();
        expect(control.textContent?.trim(), action).toBe('');
        expect(control.classList.contains('min-h-(--dcf-control-height)') || control.classList.contains('size-(--dcf-control-height)'), action).toBe(true);
        expect(control.classList.contains('dcf-touch-target'), action).toBe(false);
      }
      expect(opener.classList.contains('dcf-touch-target')).toBe(false);
      expect(opener.classList.contains('min-h-(--dcf-control-height)') || opener.classList.contains('size-(--dcf-control-height)')).toBe(true);
      expect(scannerTheme.input).toContain('h-(--dcf-control-height)');
      expect(scannerTheme.input).toContain('text-sm');
    });

    it('[C39] the scanner theme sets a dark: class for every colour it sets', () => {
      const colour =
        /^(text|bg|border|ring|fill|stroke|outline|shadow)-(black|white|transparent|\[.*(rgb|#|var).*\]|(gray|primary|error|red|green|blue)-\d)/;
      for (const [slot, classes] of Object.entries(scannerTheme)) {
        const tokens = classes.split(' ').filter(Boolean);
        for (const token of tokens.filter((t) => !t.startsWith('dark:'))) {
          const parts = token.split(':');
          const utility = parts.pop()!;
          if (!colour.test(utility)) continue;
          const expected = ['dark', ...parts, utility.split('-')[0] + '-'].join(':').replace(/:([a-z]+-)$/, ':$1');
          expect(
            tokens.some((t) => t.startsWith(expected)),
            `${slot}: ${token} needs ${expected}`
          ).toBe(true);
        }
      }
    });
  });
});
