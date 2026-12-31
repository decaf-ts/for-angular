/**
 * @module lib/components/form-elements/pin/pin.component.spec
 * @description Contract tests for {@link DcfPinComponent}.
 * @summary Covers rendering, masking (including the password-type default), keyboard and paste
 * behavior, form integration, the confirm step with the `resetOnMismatch` modes, the theme
 * contract, the locale catalogs and the `presentModalPin` helper modes.
 */
import { EnvironmentInjector } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { of, Subject } from 'rxjs';
import libEn from '../../../i18n/data/en.json';
import libPt from '../../../i18n/data/pt.json';
import { DCF_CRUD_FIELD_HOST } from '../../../shared/tokens';
import type {
  InputChangeEventDetail,
  InputInputEventDetail,
} from '../../../directives/form-field/form-field.directive';
import { NgxRenderingEngine } from '../../../engine/NgxRenderingEngine';
import { DcfModalComponent } from '../../modal/modal.component';
import { ModalTestProviders } from '../../modal/testing/theme';
import { DcfPinComponent } from './pin.component';
import { presentModalPin } from './pin-modal';
import type { IPinCodeCompleteEvent } from './theme';
import { pinTheme } from './theme';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';

describe('DcfPinComponent', () => {
  let fixture: ComponentFixture<DcfPinComponent>;
  let component: DcfPinComponent;

  const boxes = (): HTMLInputElement[] =>
    Array.from(fixture.nativeElement.querySelectorAll('input')) as HTMLInputElement[];

  const typeInto = async (box: HTMLInputElement, value: string): Promise<void> => {
    box.value = value;
    box.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
  };

  const typeCode = async (code: string): Promise<void> => {
    for (const char of code) {
      const index = component.boxes().findIndex((value) => !value);
      const target = boxes()[index] ?? boxes()[boxes().length - 1];
      await typeInto(target, char);
    }
  };

  const catalog = (): Record<string, string> => ({
    'component.pin.intro': 'Enter your PIN',
    'component.pin.confirm': 'Confirm your PIN',
    'component.pin.mismatch': 'The PINs do not match. Try again.',
    'component.pin.digit': 'Digit {0} of {1}',
  });

  const translateMock = (): TranslateService => {
    const messages = catalog();
    const resolve = (key: string | string[], params?: Record<string, string | number>): string => {
      const keys = Array.isArray(key) ? key : [key];
      return keys
        .map((entry) => {
          const text = messages[entry] ?? entry;
          if (!params) return text;
          return text.replace(/\{(\d+)\}/g, (match, index: string) =>
            params[index] !== undefined && params[index] !== null ? String(params[index]) : match
          );
        })
        .join(',');
    };
    return {
      instant: (key: string | string[], params?: Record<string, string | number>) => of(resolve(key, params)),
      get: (key: string | string[], params?: Record<string, string | number>) => of(resolve(key, params)),
      onTranslationChange: new Subject(),
      onLangChange: new Subject(),
      onFallbackLangChange: new Subject(),
      getDefaultLang: () => 'en',
      getCurrentLang: () => 'en',
      getFallbackLang: () => 'en',
      currentLang: 'en',
    } as unknown as TranslateService;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: TranslateService, useValue: translateMock() }],
      imports: [DcfPinComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DcfPinComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'pin');
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('creates the instance and registers under the ngx-decaf-pin tag', () => {
    expect(component).toBeTruthy();
    expect(NgxRenderingEngine.components('ngx-decaf-pin').constructor).toBe(DcfPinComponent);
  });

  it('announces required on every box input without a native required attribute', () => {
    expect(boxes().every((box) => !box.hasAttribute('aria-required'))).toBe(true);
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();
    for (const box of boxes()) {
      expect(box.getAttribute('aria-required')).toBe('true');
      expect(box.hasAttribute('required')).toBe(false);
    }
    fixture.componentRef.setInput('required', false);
    fixture.detectChanges();
    expect(boxes().every((box) => !box.hasAttribute('aria-required'))).toBe(true);
  });

  it('renders four one-digit boxes by default with sr-only labels and numeric attributes', () => {
    const inputs = boxes();
    expect(inputs.length).toBe(4);
    expect(component.boxes().length).toBe(4);
    for (const input of inputs) {
      expect(input.getAttribute('maxlength')).toBe('1');
      expect(input.getAttribute('inputmode')).toBe('numeric');
      expect(input.getAttribute('autocomplete')).toBe('one-time-code');
      expect(input.type).toBe('tel');
    }
    const labels = Array.from(fixture.nativeElement.querySelectorAll('label')) as HTMLLabelElement[];
    expect(labels.length).toBe(4);
    expect(labels[0].classList.contains('sr-only')).toBe(true);
    expect(labels[0].textContent?.trim()).toBe('Digit 1 of 4');
    expect(labels[3].textContent?.trim()).toBe('Digit 4 of 4');
  });

  it('masks filled boxes by default and renders digits plainly when isCodeHidden is false', () => {
    fixture.componentRef.setInput('value', '12');
    fixture.detectChanges();
    let inputs = boxes();
    expect(inputs[0].value).toBe('1');
    expect(inputs[1].value).toBe('2');
    expect(inputs[0].classList.contains('[-webkit-text-security:disc]')).toBe(true);

    fixture.componentRef.setInput('isCodeHidden', false);
    fixture.detectChanges();
    inputs = boxes();
    expect(inputs[0].classList.contains('[-webkit-text-security:disc]')).toBe(false);
    expect(inputs[0].value).toBe('1');
  });

  it('advances focus, emits partial input/change/codeChange events and emits codeCompleteEvent on completion', async () => {
    const inputDetails: InputInputEventDetail[] = [];
    const changeDetails: (InputChangeEventDetail | { value: (string | number)[] })[] = [];
    const partials: string[] = [];
    const completes: IPinCodeCompleteEvent[] = [];
    component.inputEvent.subscribe((detail) => inputDetails.push(detail));
    component.changeEvent.subscribe((detail) => changeDetails.push(detail));
    component.codeChangeEvent.subscribe((code) => partials.push(code));
    component.codeCompleteEvent.subscribe((event) => completes.push(event));

    const inputs = boxes();
    await typeInto(inputs[0], '1');
    expect(component.boxes()).toEqual(['1', '', '', '']);
    expect(document.activeElement).toBe(inputs[1]);
    expect(inputDetails[0].value).toBe('1');
    expect(changeDetails[0].value).toBe('1');
    expect(partials).toEqual(['1']);
    expect(completes.length).toBe(0);

    await typeInto(inputs[1], '2');
    await typeInto(inputs[2], '3');
    expect(partials).toEqual(['1', '12', '123']);
    await typeInto(inputs[3], '4');
    expect(component.boxes()).toEqual(['1', '2', '3', '4']);
    expect(component.value()).toBe('1234');
    expect(completes).toEqual([{ code: '1234', data: '1234' }]);
    expect(partials).not.toContain('1234');
    expect(component.stage()).toBe('entry');
  });

  it('rejects characters outside onlyNumbers and filters pasted text to allowed digits from the focused box', async () => {
    const inputs = boxes();
    await typeInto(inputs[0], 'a');
    expect(component.boxes()).toEqual(['', '', '', '']);
    expect(inputs[0].value).toBe('');

    const pasteEvent = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent;
    Object.defineProperty(pasteEvent, 'clipboardData', {
      value: { getData: () => '12a4' },
    });
    inputs[0].dispatchEvent(pasteEvent);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(component.boxes()).toEqual(['1', '2', '4', '']);
    expect(boxes().map((input) => input.value)).toEqual(['1', '2', '4', '']);
  });

  it('clears the current box on Backspace and moves focus back, and clears in place on Delete', async () => {
    fixture.componentRef.setInput('value', '12');
    fixture.detectChanges();
    let inputs = boxes();

    inputs[1].focus();
    inputs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(component.boxes()[1]).toBe('');
    expect(document.activeElement).toBe(inputs[0]);

    inputs = boxes();
    inputs[0].focus();
    inputs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(component.boxes()[0]).toBe('');
    expect(document.activeElement).toBe(inputs[0]);
  });

  it('focuses the last box on click when filled and isFocusingOnLastByClickIfFilled is true', async () => {
    fixture.componentRef.setInput('value', '1234');
    fixture.componentRef.setInput('isFocusingOnLastByClickIfFilled', true);
    fixture.detectChanges();
    const inputs = boxes();
    inputs[0].click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.activeElement).toBe(inputs[3]);
  });

  it('renders a masked value (never plain) in read-only mode', () => {
    fixture.componentRef.setInput('value', '1234');
    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('••••');
    expect(text).not.toContain('1234');
  });

  it('runs the confirm step when mustConfirmCode is true and reports a mismatch inline without completing', async () => {
    fixture.componentRef.setInput('mustConfirmCode', true);
    fixture.componentRef.setInput('resetOnMismatch', true);
    fixture.detectChanges();
    const completes: IPinCodeCompleteEvent[] = [];
    component.codeCompleteEvent.subscribe((event) => completes.push(event));

    await typeCode('1234');
    expect(component.stage()).toBe('confirm');
    expect(completes.length).toBe(0);
    expect(component.boxes()).toEqual(['', '', '', '']);
    expect(component.value()).toBe('');
    expect(fixture.nativeElement.textContent).toContain('Confirm your PIN');

    await typeCode('9999');
    expect(component.mismatch()).toBe(true);
    expect(component.stage()).toBe('confirm');
    expect(completes.length).toBe(0);
    expect(fixture.nativeElement.textContent).toContain('The PINs do not match. Try again.');
    expect(component.boxes()).toEqual(['', '', '', '']);

    await typeCode('1234');
    expect(component.mismatch()).toBe(false);
    expect(completes).toEqual([{ code: '1234', data: '1234' }]);
  });

  it('keeps the confirming entry on mismatch by default and completes after the correction', async () => {
    fixture.componentRef.setInput('mustConfirmCode', true);
    fixture.detectChanges();
    const completes: IPinCodeCompleteEvent[] = [];
    component.codeCompleteEvent.subscribe((event) => completes.push(event));

    await typeCode('1234');
    await typeCode('9999');

    expect(component.mismatch()).toBe(true);
    expect(component.stage()).toBe('confirm');
    expect(completes.length).toBe(0);
    expect(fixture.nativeElement.textContent).toContain('The PINs do not match. Try again.');
    expect(component.boxes()).toEqual(['9', '9', '9', '9']);
    expect(component.value()).toBe('9999');

    const inputs = boxes();
    await typeInto(inputs[0], '1');
    await typeInto(inputs[1], '2');
    await typeInto(inputs[2], '3');
    await typeInto(inputs[3], '4');

    expect(component.mismatch()).toBe(false);
    expect(completes).toEqual([{ code: '1234', data: '1234' }]);
  });

  it('masks the boxes by default when type is password', () => {
    fixture.componentRef.setInput('type', 'password');
    fixture.componentRef.setInput('value', '12');
    fixture.detectChanges();
    const inputs = boxes();
    expect(inputs[0].type).toBe('password');
    expect(inputs[1].type).toBe('password');
    expect(inputs[0].classList.contains('[-webkit-text-security:disc]')).toBe(true);
  });

  it('integrates with a metadata FormControl and updates value on every keystroke', async () => {
    const ctrl = new FormControl('', [Validators.required, Validators.minLength(4), Validators.maxLength(4)]);
    fixture.componentRef.setInput('formControl', ctrl);
    fixture.detectChanges();

    const inputs = boxes();
    await typeInto(inputs[0], '1');
    expect(ctrl.value).toBe('1');
    expect(component.value()).toBe('1');
    expect(ctrl.dirty).toBe(true);
    expect(ctrl.invalid).toBe(true);

    await typeInto(inputs[1], '2');
    await typeInto(inputs[2], '3');
    await typeInto(inputs[3], '4');
    expect(ctrl.value).toBe('1234');
    expect(ctrl.valid).toBe(true);
  });

  it('renders the shared error contract standalone and skips its own error inside a crud-field host', () => {
    const ctrl = new FormControl('', { validators: Validators.required });
    fixture.componentRef.setInput('formControl', ctrl);
    fixture.componentRef.setInput('hint', 'Some hint');
    ctrl.markAsTouched();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('ngx-decaf-field-error').length).toBe(1);
    expect(root.querySelector(`[id="${component.errorDomId()}"]`)).toBeTruthy();
    expect(root.querySelector(`[id="${component.helperDomId()}"]`)).toBeTruthy();
    const input = boxes()[0];
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(`${component.errorDomId()} ${component.helperDomId()}`);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DCF_CRUD_FIELD_HOST, useValue: { inputId: () => 'pin-host' } },
        { provide: TranslateService, useValue: translateMock() },
      ],
      imports: [DcfPinComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfPinComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'pin');
    fixture.componentRef.setInput('hint', 'Some hint');
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    expect(boxes()[0].getAttribute('aria-describedby')).toContain('pin-host-error');
  });

  it('resolves a raw FormGroup written over the formGroup model signal by the engine root path', async () => {
    const group = new FormGroup({ pin: new FormControl('12') });
    const fresh = TestBed.createComponent(DcfPinComponent);
    (fresh.componentInstance as unknown as Record<string, unknown>)['formGroup'] = group;
    fresh.componentRef.setInput('name', 'pin');
    fresh.detectChanges();
    await fresh.whenStable();
    const inputs = Array.from(fresh.nativeElement.querySelectorAll('input')) as HTMLInputElement[];
    expect(inputs[0].value).toBe('1');
    expect(inputs[1].value).toBe('2');

    inputs[1].value = '3';
    inputs[1].dispatchEvent(new Event('input', { bubbles: true }));
    fresh.detectChanges();
    await fresh.whenStable();
    expect(group.get('pin')?.value).toBe('13');
  });

  it('declares the component.pin keys in both locale catalogs', () => {
    const en = (libEn as { component: { pin: Record<string, string> } }).component.pin;
    const pt = (libPt as { component: { pin: Record<string, string> } }).component.pin;
    expect(en).toEqual({
      intro: 'Enter your PIN',
      confirm: 'Confirm your PIN',
      mismatch: 'The PINs do not match. Try again.',
      digit: 'Digit {0} of {1}',
    });
    expect(pt).toEqual({
      intro: 'Introduza o seu PIN',
      confirm: 'Confirme o seu PIN',
      mismatch: 'Os PINs não coincidem. Tente novamente.',
      digit: 'Dígito {0} de {1}',
    });
  });

  describe('pinTheme contract', () => {
    function elementWithClasses(classes: string): HTMLElement | null {
      const tokens = classes.split(' ').filter(Boolean);
      const all = Array.from(fixture.nativeElement.querySelectorAll('*')) as HTMLElement[];
      return all.find((el) => tokens.every((token) => el.classList.contains(token))) ?? null;
    }

    function expectSlotRendered(classes: string): void {
      const el = elementWithClasses(classes);
      expect(el, `slot not rendered: "${classes}"`).toBeTruthy();
      for (const token of classes.split(' ').filter(Boolean)) {
        expect(el?.classList.contains(token)).toBe(true);
      }
    }

    it('renders the read-only branch slots', () => {
      fixture.componentRef.setInput('value', '1234');
      fixture.componentRef.setInput('readonly', true);
      fixture.detectChanges();
      expectSlotRendered(pinTheme.readonlyGroup);
      expectSlotRendered(pinTheme.readonlyText);
    });

    it('renders the editable standalone branch slots with default state and outline fill', () => {
      fixture.detectChanges();
      expectSlotRendered(pinTheme.group.standalone);
      expectSlotRendered(pinTheme.row);
      expectSlotRendered(pinTheme.box);
      expectSlotRendered(pinTheme.boxIdle);
      expectSlotRendered(pinTheme.fill.outline);
      expectSlotRendered(pinTheme.srOnly);
    });

    it('renders the filled, masked, error, success, disabled and solid-fill box slots', () => {
      fixture.componentRef.setInput('value', '1234');
      fixture.detectChanges();
      expectSlotRendered(pinTheme.boxFilled);
      expectSlotRendered(pinTheme.codeHidden);

      fixture.componentRef.setInput('isCodeHidden', false);
      fixture.componentRef.setInput('error', true);
      fixture.detectChanges();
      expectSlotRendered(pinTheme.boxError);
      expect(pinTheme.boxError).toContain('focus:border-error-500');
      expect(pinTheme.boxError).toContain('dark:focus:border-error-400');

      fixture.componentRef.setInput('error', false);
      fixture.componentRef.setInput('success', true);
      fixture.detectChanges();
      expectSlotRendered(pinTheme.boxFilled);
      const successBoxes = Array.from(fixture.nativeElement.querySelectorAll('input')) as HTMLInputElement[];
      for (const box of successBoxes) expect(box.className).not.toContain('success');

      fixture.componentRef.setInput('success', false);
      fixture.componentRef.setInput('disabled', true);
      fixture.componentRef.setInput('fill', 'solid');
      fixture.detectChanges();
      expectSlotRendered(pinTheme.boxDisabled);
      expectSlotRendered(pinTheme.fill.solid);
    });

    it('renders the form-group wrapper, icon, title, reason, mismatch and hint slots', () => {
      fixture.componentRef.setInput('formGroup', new FormGroup({ pin: new FormControl('') }));
      fixture.componentRef.setInput('showIcon', true);
      fixture.componentRef.setInput('reasonText', 'Enter a 4 digit code');
      fixture.componentRef.setInput('reasonPosition', 'below');
      fixture.componentRef.setInput('hint', 'Some hint');
      fixture.componentRef.setInput('mustConfirmCode', true);
      fixture.detectChanges();
      expectSlotRendered(pinTheme.group.form);
      expectSlotRendered(pinTheme.iconWrap);
      expectSlotRendered(pinTheme.title);
      expectSlotRendered(pinTheme.reasonWrap);
      expectSlotRendered(pinTheme.reason);
      expectSlotRendered(pinTheme.hint);
      expect(component.reasonPosition()).toBe('below');

      component.mismatch.set(true);
      fixture.detectChanges();
      expectSlotRendered(pinTheme.mismatch);
    });
  });

  it('DcfPinComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
});

describe('presentModalPin and modal contract', () => {
  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      providers: [...ModalTestProviders],
      imports: [DcfModalComponent],
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('presents ngx-decaf-pin inside ngx-decaf-modal with the modal-pin classes and simplified props', async () => {
    const injector = TestBed.inject(EnvironmentInjector);
    const fakeModal = { present: vi.fn() };
    const created = {
      create: vi.fn().mockResolvedValue(undefined),
      modal: () => fakeModal,
    };
    const createSpy = vi.spyOn(NgxRenderingEngine, 'createComponent').mockReturnValue(created as never);
    const props = {
      length: 6,
      mustConfirmCode: true,
      reasonText: 'component.pin.intro',
      reasonPosition: 'below' as const,
      isCodeHidden: false,
      onlyNumbers: true,
      showIcon: true,
      fill: 'solid' as const,
    };

    const modal = await presentModalPin(props, false, injector);

    expect(modal).toBe(fakeModal);
    expect(createSpy).toHaveBeenCalledTimes(1);
    const [component, inputs, passedInjector] = createSpy.mock.calls[0] as unknown as [
      unknown,
      { tag: string; headerTransparent: boolean; className: string; globals: Record<string, unknown> },
      EnvironmentInjector,
    ];
    expect(component).toBe(DcfModalComponent);
    expect(passedInjector).toBe(injector);
    expect(inputs.tag).toBe('ngx-decaf-pin');
    expect(inputs.headerTransparent).toBe(true);
    expect(inputs.className).toBe('dcf-modal-pin');
    expect(inputs.globals).toMatchObject({ ...props, alert: false });
    expect(created.create).toHaveBeenCalledWith({});
  });

  it('confirms the modal with the code when codeCompleteEvent carries data and ignores a data-less codeChangeEvent', async () => {
    const host = TestBed.createComponent(DcfModalComponent);
    host.detectChanges();
    const modal = host.componentInstance;
    const confirmSpy = vi.spyOn(modal, 'confirm').mockResolvedValue(undefined);
    const cancelSpy = vi.spyOn(modal, 'cancel').mockResolvedValue(undefined);

    await modal.handleEvent({ component: 'DcfPinComponent', name: 'codeChangeEvent', 0: '1' } as never);
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(cancelSpy).not.toHaveBeenCalled();

    const payload: IPinCodeCompleteEvent = { code: '1234', data: '1234' };
    await modal.handleEvent({ component: 'DcfPinComponent', name: 'codeCompleteEvent', ...payload } as never);
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(confirmSpy.mock.calls[0][0]).toMatchObject({ data: '1234' });
    expect(cancelSpy).not.toHaveBeenCalled();
  });

  it('returns the modal instance by default and never presents or awaits the dismiss itself', async () => {
    const injector = TestBed.inject(EnvironmentInjector);
    const fakeModal = { present: vi.fn().mockResolvedValue(undefined), onDidDismiss: vi.fn() };
    const created = {
      create: vi.fn().mockResolvedValue(undefined),
      modal: () => fakeModal,
    };
    vi.spyOn(NgxRenderingEngine, 'createComponent').mockReturnValue(created as never);

    const modal = await presentModalPin({ length: 4, mustConfirmCode: true }, false, injector);

    expect(modal).toBe(fakeModal);
    expect(fakeModal.present).not.toHaveBeenCalled();
    expect(fakeModal.onDidDismiss).not.toHaveBeenCalled();
  });

  it('resolves the confirmed code when awaitDismiss is true', async () => {
    const injector = TestBed.inject(EnvironmentInjector);
    const fakeModal = {
      present: vi.fn().mockResolvedValue(undefined),
      onDidDismiss: vi.fn().mockResolvedValue({ role: 'confirm', data: '4321' }),
    };
    const created = {
      create: vi.fn().mockResolvedValue(undefined),
      modal: () => fakeModal,
    };
    vi.spyOn(NgxRenderingEngine, 'createComponent').mockReturnValue(created as never);

    const code = await presentModalPin({ length: 4, mustConfirmCode: true }, true, injector);

    expect(fakeModal.present).toHaveBeenCalledTimes(1);
    expect(fakeModal.onDidDismiss).toHaveBeenCalledTimes(1);
    expect(code).toBe('4321');
  });

  it('resolves undefined when awaitDismiss is true and the modal is dismissed without a code', async () => {
    const injector = TestBed.inject(EnvironmentInjector);
    const fakeModal = {
      present: vi.fn().mockResolvedValue(undefined),
      onDidDismiss: vi.fn().mockResolvedValue({ role: 'cancel', data: undefined }),
    };
    const created = {
      create: vi.fn().mockResolvedValue(undefined),
      modal: () => fakeModal,
    };
    vi.spyOn(NgxRenderingEngine, 'createComponent').mockReturnValue(created as never);

    const code = await presentModalPin({ length: 4, mustConfirmCode: true }, true, injector);

    expect(code).toBeUndefined();
  });

})
