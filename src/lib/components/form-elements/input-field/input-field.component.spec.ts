import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DcfInputFieldComponent } from './input-field.component';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { DCF_CRUD_FIELD_HOST } from '../../../shared/tokens';
import { errorMessageTheme } from '../error-message/theme';
import { inputFieldTheme } from './theme';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';

describe('DcfInputFieldComponent', () => {
  let fixture: ComponentFixture<DcfInputFieldComponent>;
  let component: DcfInputFieldComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [DcfInputFieldComponent, ReactiveFormsModule, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfInputFieldComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'email');
    fixture.detectChanges();
  });

  it('creates', () => expect(component).toBeTruthy());

  it('announces required with aria-required and never adds the native required attribute', () => {
    const input = () => fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input().hasAttribute('aria-required')).toBe(false);
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();
    expect(input().getAttribute('aria-required')).toBe('true');
    expect(input().hasAttribute('required')).toBe(false);
    fixture.componentRef.setInput('required', false);
    fixture.detectChanges();
    expect(input().hasAttribute('aria-required')).toBe(false);
  });

  it.each([false, true])('combines description IDs and the error ID without duplicates (form group: %s)', (form) => {
    if (form) fixture.componentRef.setInput('formGroup', new FormGroup({ email: new FormControl('') }));
    // the error id must be rendered, not just referenced: a required touched control carries it
    const ctrl = new FormControl('', { validators: Validators.required });
    ctrl.markAsTouched();
    fixture.componentRef.setInput('formControl', ctrl);
    fixture.detectChanges();
    const nativeInput = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    // the required touched control already renders its own error id
    expect(nativeInput.getAttribute('aria-describedby')).toBe(component.errorDomId());
    fixture.componentRef.setInput('ariaDescribedBy', `help  ${component.helperDomId()} help`);
    fixture.detectChanges();
    expect(nativeInput.getAttribute('aria-describedby')).toBe(
      `help ${component.errorDomId()} ${component.helperDomId()}`
    );
    fixture.componentRef.setInput('ariaDescribedBy', 'help other');
    fixture.detectChanges();
    expect(nativeInput.getAttribute('aria-describedby')).toBe(`help other ${component.errorDomId()}`);
    fixture.componentRef.setInput('ariaDescribedBy', undefined);
    fixture.detectChanges();
    expect(nativeInput.getAttribute('aria-describedby')).toBe(component.errorDomId());
    fixture.componentRef.setInput('error', false);
    fixture.detectChanges();
    expect(nativeInput.hasAttribute('aria-describedby')).toBe(false);
  });

  it('standalone in error renders one shared field error and keeps the helper visible', () => {
    const ctrl = new FormControl('', { validators: Validators.required });
    fixture.componentRef.setInput('formControl', ctrl);
    fixture.componentRef.setInput('hint', 'Some hint');
    ctrl.markAsTouched();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const errors = root.querySelectorAll('ngx-decaf-field-error');
    expect(errors.length, 'exactly one own error element').toBe(1);
    expect(root.querySelector(`[id="${component.errorDomId()}"]`)).toBeTruthy();
    // real validation message: the error text never falls back to the helper text
    expect(errors[0].textContent).toContain('required');
    // the helper stays visible next to the error
    expect(root.textContent).toContain('Some hint');
    const nativeInput = root.querySelector('input') as HTMLInputElement;
    expect(nativeInput.getAttribute('aria-invalid')).toBe('true');
    // order: caller ids (none), then the error id, then the helper id
    expect(nativeInput.getAttribute('aria-describedby')).toBe(`${component.errorDomId()} ${component.helperDomId()}`);
    expect(root.querySelector(`[id="${component.helperDomId()}"]`)).toBeTruthy();
  });

  it('references only the helper id while the helper renders without an error', () => {
    fixture.componentRef.setInput('hint', 'Some hint');
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const input = root.querySelector('input') as HTMLInputElement;
    expect(input.getAttribute('aria-describedby')).toBe(component.helperDomId());
    expect(root.querySelector(`[id="${component.helperDomId()}"]`)).toBeTruthy();
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('omits aria-describedby entirely without a helper and without an error', () => {
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.hasAttribute('aria-describedby')).toBe(false);
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });

  it('keeps the helper id last whatever its source', () => {
    // a caller id in the helper position is moved after the error id, like the crud-field pass-through
    fixture.componentRef.setInput('ariaDescribedBy', `${component.helperDomId()} extra`);
    fixture.componentRef.setInput('hint', 'Some hint');
    const ctrl = new FormControl('', { validators: Validators.required });
    fixture.componentRef.setInput('formControl', ctrl);
    ctrl.markAsTouched();
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const input = root.querySelector('input') as HTMLInputElement;
    expect(input.getAttribute('aria-describedby')).toBe(`extra ${component.errorDomId()} ${component.helperDomId()}`);
    expect(root.querySelector(`[id="${component.helperDomId()}"]`)).toBeTruthy();
  });

  it('inside a crud-field host renders no own error and still points at the shared error id', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: DCF_CRUD_FIELD_HOST, useValue: { inputId: () => 'email-host' } }],
      imports: [DcfInputFieldComponent, ReactiveFormsModule, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfInputFieldComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'email');
    fixture.componentRef.setInput('hint', 'Some hint');
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    const nativeInput = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(nativeInput.getAttribute('aria-describedby')).toContain('email-host-error');
    expect(component.errorDomId()).toBe('email-host-error');
  });

  it.each([false, true])('renders the same single input template in both branches (form group: %s)', (form) => {
    if (form) fixture.componentRef.setInput('formGroup', new FormGroup({ email: new FormControl('') }));
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelectorAll('input'), 'exactly one input element').toHaveLength(1);
  });

  it('the form branch drives the group control through the standalone [formControl] directive', () => {
    const group = new FormGroup({ email: new FormControl('') });
    fixture.componentRef.setInput('formGroup', group);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'typed@x.com';
    input.dispatchEvent(new Event('input'));
    expect(group.get('email')!.value).toBe('typed@x.com');
  });

  it('the no-form branch applies disabled through the internal fallback control, never the native attribute', () => {
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.hasAttribute('disabled')).toBe(false);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(input.disabled).toBe(true);
    fixture.componentRef.setInput('disabled', false);
    fixture.detectChanges();
    expect(input.disabled).toBe(false);
  });

  it('applies error classes when error=true', () => {
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();
    expect(component.elementClass).toContain('error-500');
  });

  it('renders success with the default palette when success=true (no colour change)', () => {
    fixture.componentRef.setInput('success', true);
    fixture.detectChanges();
    expect(component.elementClass).not.toContain('success');
    for (const token of [
      'bg-transparent',
      'text-gray-800',
      'border-gray-300',
      'focus:border-primary-500',
      'focus:ring-primary-500/20',
      'dark:bg-gray-900',
      'dark:border-gray-700',
      'dark:text-white/90',
      'dark:focus:border-primary-300',
    ]) {
      expect(component.elementClass).toContain(token);
    }
  });

  it('keeps a single focus indicator: browser outline suppressed, strong border and ring width rendered', () => {
    const nativeInput = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    nativeInput.focus();
    fixture.detectChanges();
    expect(nativeInput.className).toContain('focus:outline-hidden');
    expect(nativeInput.className).toContain('focus:ring-3');
    expect(nativeInput.className).toContain('focus:border-primary-500');
    expect(nativeInput.className).toContain('dark:focus:border-primary-300');
  });

  it('keeps the outline suppressed in the error and success focus states', () => {
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();
    expect(component.elementClass).toContain('focus:outline-hidden');
    expect(component.elementClass).toContain('focus:border-error-500');
    expect(component.elementClass).toContain('dark:focus:border-error-400');
    fixture.componentRef.setInput('error', false);
    fixture.componentRef.setInput('success', true);
    fixture.detectChanges();
    expect(component.elementClass).toContain('focus:outline-hidden');
    expect(component.elementClass).toContain('focus:border-primary-500');
    expect(component.elementClass).not.toContain('success');
  });

  it('default type is text', () => {
    expect(component.type()).toBe('text');
  });

  it('accepts a label input and renders ngx-decaf-label (WithLabel story)', () => {
    fixture.componentRef.setInput('label', 'Email Address');
    fixture.detectChanges();
    expect(component.label()).toBe('Email Address');
    const labelEl = fixture.nativeElement.querySelector('ngx-decaf-label');
    expect(labelEl).toBeTruthy();
    expect(labelEl.textContent).toContain('Email Address');
  });

  it('applies disabled classes when disabled (Disabled story)', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(component.elementClass).toContain('cursor-not-allowed');
  });

  it('paints the reference dark surface from the state entries, never from the base list', () => {
    // The text input is the reference: gray-900 enabled, gray-800 disabled.
    expect(component.elementClass).toContain('dark:bg-gray-900');
    expect(component.elementClass).not.toContain('dark:bg-gray-950');

    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(component.elementClass).toContain('dark:bg-gray-800');
    expect(component.elementClass).not.toContain('dark:bg-gray-900');

    fixture.componentRef.setInput('disabled', false);
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();
    expect(component.elementClass).toContain('dark:bg-gray-900');

    fixture.componentRef.setInput('error', false);
    fixture.componentRef.setInput('success', true);
    fixture.detectChanges();
    expect(component.elementClass).toContain('dark:bg-gray-900');
  });

  it('accepts a password type (Password story)', () => {
    fixture.componentRef.setInput('type', 'password');
    expect(component.type()).toBe('password');
  });

  describe('clear button', () => {
    const clearButton = (): HTMLButtonElement | null =>
      fixture.nativeElement.querySelector('button') as HTMLButtonElement | null;

    it.each(['text', 'number', 'email', 'tel', 'url', 'search'])(
      'renders no clear button for typed input "%s", optional with a value or with clearInput',
      (type) => {
        fixture.componentRef.setInput('type', type);
        fixture.componentRef.setInput('value', type === 'number' ? 7 : 'some text');
        fixture.detectChanges();
        expect(clearButton()).toBeNull();

        fixture.componentRef.setInput('clearInput', true);
        fixture.detectChanges();
        expect(clearButton()).toBeNull();
      }
    );

    it.each(['date', 'time', 'datetime-local', 'month', 'week'])(
      'renders the clear button for browser picker "%s" when optional or with clearInput, not when required without it',
      (type) => {
        fixture.componentRef.setInput('type', type);
        fixture.componentRef.setInput('value', '2026-12-22');
        fixture.detectChanges();
        expect(clearButton()).toBeTruthy();

        fixture.componentRef.setInput('required', true);
        fixture.detectChanges();
        expect(clearButton()).toBeNull();

        fixture.componentRef.setInput('clearInput', true);
        fixture.detectChanges();
        expect(clearButton()).toBeTruthy();
      }
    );

    it('disableClear never renders the clear button, beating clearInput, a value and optional state', () => {
      fixture.componentRef.setInput('type', 'date');
      fixture.componentRef.setInput('value', '2026-12-22');
      fixture.componentRef.setInput('clearInput', true);
      fixture.detectChanges();
      expect(clearButton()).toBeTruthy();
      fixture.componentRef.setInput('disableClear', true);
      fixture.detectChanges();
      expect(clearButton()).toBeNull();
      const input = fixture.nativeElement.querySelector('input:not([type="hidden"])') as HTMLInputElement;
      expect(input.classList.contains(inputFieldTheme.controlClearable)).toBe(false);
      fixture.componentRef.setInput('disableClear', false);
      fixture.detectChanges();
      expect(clearButton()).toBeTruthy();
    });

    it('matches the clearable types case-insensitively', () => {
      fixture.componentRef.setInput('type', 'DATE');
      fixture.componentRef.setInput('value', '2026-12-22');
      fixture.detectChanges();
      expect(clearButton()).toBeTruthy();
    });

    it('keeps the clear button hidden for a date input when empty or disabled', () => {
      fixture.componentRef.setInput('type', 'date');
      fixture.detectChanges();
      expect(clearButton()).toBeNull();

      fixture.componentRef.setInput('value', '2026-12-22');
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(clearButton()).toBeNull();
    });

    it('clears the value and the control when the clear button of a date input is clicked', () => {
      const control = new FormControl('2026-12-22');
      fixture.componentRef.setInput('type', 'date');
      fixture.componentRef.setInput('formControl', control);
      fixture.componentRef.setInput('value', '2026-12-22');
      fixture.detectChanges();
      const button = clearButton() as HTMLButtonElement;
      expect(button).toBeTruthy();
      button.click();
      fixture.detectChanges();
      expect(component.value()).toBeUndefined();
      expect(control.value).toBeNull();
    });

    it('clears the control resolved from [formGroup] + name when no [formControl] input is bound', () => {
      const control = new FormControl('2026-12-22');
      fixture.componentRef.setInput('type', 'date');
      fixture.componentRef.setInput('formGroup', new FormGroup({ email: control }));
      fixture.componentRef.setInput('value', '2026-12-22');
      fixture.detectChanges();
      const button = clearButton() as HTMLButtonElement;
      expect(button).toBeTruthy();
      button.click();
      fixture.detectChanges();
      expect(component.value()).toBeUndefined();
      expect(control.value).toBeNull();
      expect(control.dirty).toBe(true);
      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
      expect(input.value).toBe('');
    });
  });

  it('emits inputEvent on input event', () => {
    let emittedValue: string | number | Array<string | number> | null | undefined;
    component.inputEvent.subscribe((e) => {
      emittedValue = e.value;
    });

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'test@example.com';
    input.dispatchEvent(new Event('input'));

    expect(emittedValue).toBe('test@example.com');
    expect(component.value()).toBe('test@example.com');
  });

  it('emits changeEvent on change event', () => {
    let emittedValue: string | number | Array<string | number> | null | undefined;
    component.changeEvent.subscribe((e) => {
      emittedValue = e.value;
    });

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'changed@example.com';
    input.dispatchEvent(new Event('change'));

    expect(emittedValue).toBe('changed@example.com');
  });

  it('emits blurEvent and focusEvent', () => {
    let blurred = false;
    let focused = false;
    component.blurEvent.subscribe(() => (blurred = true));
    component.focusEvent.subscribe(() => (focused = true));

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.dispatchEvent(new FocusEvent('focus'));
    expect(focused).toBe(true);

    input.dispatchEvent(new FocusEvent('blur'));
    expect(blurred).toBe(true);
  });

  describe('the native input has one writer (BUG-25-12-2026-01)', () => {
    const nativeValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!;

    /**
     * Counts every write to the element's `value` property (Angular renderer and native writes).
     * @param {HTMLInputElement} input - The rendered native input to instrument.
     * @return {unknown[]} The values written, in order.
     */
    function trackValueWrites(input: HTMLInputElement): unknown[] {
      const writes: unknown[] = [];
      Object.defineProperty(input, 'value', {
        configurable: true,
        get(): string {
          return nativeValue.get!.call(this) as string;
        },
        set(next: unknown): void {
          writes.push(next);
          nativeValue.set!.call(this, next);
        },
      });
      return writes;
    }

    /**
     * Simulates the user typing by writing the native value directly (bypassing the tracked
     * setter) and dispatching the input event.
     * @param {HTMLInputElement} input - The rendered native input.
     * @param {string} raw - The raw value the browser reports for the keystroke.
     * @return {void}
     */
    function typeRaw(input: HTMLInputElement, raw: string): void {
      nativeValue.set!.call(input, raw);
      input.dispatchEvent(new Event('input'));
    }

    it.each(['text', 'email', 'password', 'number', 'search', 'date'])(
      'typing through "%s" never writes the native value behind the user',
      (type) => {
        fixture.componentRef.setInput('type', type);
        fixture.detectChanges();
        const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
        const writes = trackValueWrites(input);
        const values =
          type === 'number' ? ['1', '1.5', '1e3'] : type === 'date' ? ['2026-12-24', '2026-12-25'] : ['a', 'ab', 'abc'];
        for (const raw of values) {
          typeRaw(input, raw);
          fixture.detectChanges();
          expect(input.value, `native text after typing "${raw}"`).toBe(raw);
        }
        expect(writes, 'no library write during typing').toEqual([]);
      }
    );

    it('keeps leading zeros as text for non-number types (numeric equivalence is number-only)', () => {
      fixture.componentRef.setInput('type', 'text');
      fixture.detectChanges();
      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
      const writes = trackValueWrites(input);
      typeRaw(input, '01');
      fixture.detectChanges();
      expect(input.value).toBe('01');
      expect(component.value()).toBe('01');
      typeRaw(input, '007');
      fixture.detectChanges();
      expect(input.value).toBe('007');
      expect(component.value()).toBe('007');
      expect(writes).toEqual([]);
    });

    it('type="number" keeps the typed text, exposes a number in value and the raw string in both events', () => {
      fixture.componentRef.setInput('type', 'number');
      fixture.detectChanges();
      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
      const inputs: (string | number | Array<string | number> | null | undefined)[] = [];
      const changes: (string | number | Array<string | number> | null | undefined)[] = [];
      component.inputEvent.subscribe((e) => inputs.push(e.value));
      component.changeEvent.subscribe((e) => changes.push(e.value));

      typeRaw(input, '1');
      fixture.detectChanges();
      expect(component.value()).toBe(1);
      expect(input.value).toBe('1');

      typeRaw(input, '1.5');
      fixture.detectChanges();
      expect(component.value()).toBe(1.5);

      // Chrome reports "" while the user is typing a partial number such as "-" or "1e"
      typeRaw(input, '');
      fixture.detectChanges();
      expect(component.value()).toBeNull();
      expect(input.value).toBe('');

      typeRaw(input, '1.5');
      input.dispatchEvent(new Event('change'));
      fixture.detectChanges();
      expect(component.value()).toBe(1.5);
      expect(inputs).toEqual(['1', '1.5', '', '1.5']);
      expect(changes).toEqual(['1.5']);
    });

    it('shows the first value without a form and follows a value changed by code, focused or not', () => {
      const fresh = TestBed.createComponent(DcfInputFieldComponent);
      fresh.componentRef.setInput('type', 'number');
      fresh.componentRef.setInput('value', 7);
      fresh.detectChanges();
      const input = fresh.nativeElement.querySelector('input') as HTMLInputElement;
      expect(input.value).toBe('7');

      fresh.componentRef.setInput('value', 42);
      fresh.detectChanges();
      expect(input.value).toBe('42');

      input.focus();
      fresh.componentRef.setInput('value', 99);
      fresh.detectChanges();
      expect(input.value).toBe('99');

      fresh.componentRef.setInput('value', null);
      fresh.detectChanges();
      expect(input.value).toBe('');
      fresh.destroy();
    });

    it('shows the first value with a form and follows a control set by code, focused or not, and reset', () => {
      const control = new FormControl<string | number>('7');
      const group = new FormGroup({ email: control });
      const fresh = TestBed.createComponent(DcfInputFieldComponent);
      fresh.componentRef.setInput('name', 'email');
      fresh.componentRef.setInput('type', 'number');
      fresh.componentRef.setInput('formGroup', group);
      fresh.componentRef.setInput('formControl', control);
      fresh.detectChanges();
      const input = fresh.nativeElement.querySelector('input') as HTMLInputElement;
      expect(input.value).toBe('7');

      control.setValue(42);
      fresh.detectChanges();
      expect(input.value).toBe('42');

      input.focus();
      control.setValue(99);
      fresh.detectChanges();
      expect(input.value).toBe('99');

      control.reset();
      fresh.detectChanges();
      expect(input.value).toBe('');
      fresh.destroy();
    });

    it('passes min, max and step through to the native number input', () => {
      fixture.componentRef.setInput('type', 'number');
      fixture.componentRef.setInput('min', '0');
      fixture.componentRef.setInput('max', '10');
      fixture.componentRef.setInput('step', 1);
      fixture.detectChanges();
      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
      expect(input.getAttribute('min')).toBe('0');
      expect(input.getAttribute('max')).toBe('10');
      expect(input.getAttribute('step')).toBe('1');
    });
  });

  describe('inputFieldTheme contract', () => {
    /**
     * @description Finds the rendered element carrying every class token of a theme slot.
     * @summary Scans the fixture subtree for an element whose class list contains all tokens
     * of the given class string, proving the slot renders token-complete through the DOM.
     * @param {string} classes - The theme slot class string.
     * @return {HTMLElement | null} The matching element, or null when absent.
     */
    function elementWithClasses(classes: string): HTMLElement | null {
      const tokens = classes.split(' ');
      const all = Array.from(fixture.nativeElement.querySelectorAll('*')) as HTMLElement[];
      return all.find((el) => tokens.every((token) => el.classList.contains(token))) ?? null;
    }

    /**
     * @description Asserts a theme slot renders token-complete on a single element.
     * @param {string} classes - The theme slot class string.
     * @return {void} Throws when no element carries every token.
     */
    function expectSlotRendered(classes: string): void {
      const el = elementWithClasses(classes);
      expect(el, `slot not rendered: "${classes}"`).toBeTruthy();
      for (const token of classes.split(' ')) {
        expect(el?.classList.contains(token)).toBe(true);
      }
    }

    it('renders the readonly branch slots', () => {
      fixture.componentRef.setInput('readonly', true);
      fixture.detectChanges();
      expectSlotRendered(inputFieldTheme.readonlyGroup);
      expectSlotRendered(inputFieldTheme.readonlyText);
    });

    it('renders the standalone branch slots: group wrapper, clear button and icon', () => {
      fixture.componentRef.setInput('type', 'date');
      fixture.componentRef.setInput('value', '2026-12-22');
      fixture.detectChanges();
      expectSlotRendered(inputFieldTheme.group.standalone);
      expectSlotRendered(inputFieldTheme.inputWrap);
      expectSlotRendered(inputFieldTheme.clearButton);
      expectSlotRendered(inputFieldTheme.clearIcon);
    });

    it('places the clear button at the START as a full-height strip sized from the control height token (8/9, 2rem floor) with a divider', () => {
      for (const token of [
        'left-px',
        'inset-y-px',
        'w-[max(2rem,calc(var(--dcf-control-height)*8/9))]',
        'border-r',
        'border-gray-300',
        'dark:border-gray-700',
      ])
        expect(inputFieldTheme.clearButton.split(' ')).toContain(token);
      expect(inputFieldTheme.clearButton).not.toMatch(/(^| )(right-|size-|top-1\/2)/);
    });

    it('reserves start padding for the clear strip only while it shows', () => {
      expect(inputFieldTheme.controlClearable).toBe('pl-[calc(max(2rem,calc(var(--dcf-control-height)*8/9))+0.75rem)]');
      const input = (): HTMLInputElement =>
        fixture.nativeElement.querySelector('input:not([type="hidden"])') as HTMLInputElement;
      fixture.detectChanges();
      expect(input().classList.contains(inputFieldTheme.controlClearable)).toBe(false);
      fixture.componentRef.setInput('type', 'date');
      fixture.componentRef.setInput('value', '2026-12-22');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('button[aria-label]')).toBeTruthy();
      expect(input().classList.contains(inputFieldTheme.controlClearable)).toBe(true);
    });

    it('renders the form-group branch slots: group wrapper, clear button and icon', () => {
      fixture.componentRef.setInput('type', 'date');
      fixture.componentRef.setInput('formGroup', new FormGroup({ email: new FormControl('') }));
      fixture.componentRef.setInput('value', '2026-12-22');
      fixture.detectChanges();
      expectSlotRendered(inputFieldTheme.group.form);
      expectSlotRendered(inputFieldTheme.inputWrap);
      expectSlotRendered(inputFieldTheme.clearButton);
      expectSlotRendered(inputFieldTheme.clearIcon);
    });

    it('renders the AA placeholder palette and a centered clear button around an 18px glyph', () => {
      fixture.componentRef.setInput('type', 'date');
      fixture.componentRef.setInput('value', '2026-12-22');
      fixture.detectChanges();

      const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
      expect(input.className).toContain('placeholder:text-gray-500');
      expect(input.className).toContain('dark:placeholder:text-white/50');
      expect(input.className).not.toContain('placeholder:text-gray-400');
      expect(input.className).not.toContain('placeholder:text-white/30');

      expectSlotRendered(inputFieldTheme.clearButton);
      const svg = fixture.nativeElement.querySelector('button ngx-decaf-icon svg') as SVGElement;
      expect(svg.getAttribute('width')).toBe('18');
      expect(svg.getAttribute('height')).toBe('18');
    });

    it('renders the hint slot', () => {
      fixture.componentRef.setInput('hint', 'Max 40 chars');
      fixture.detectChanges();
      expectSlotRendered(inputFieldTheme.hint);
    });

    it('renders the error and the hint together when invalid, stacked below the input', () => {
      const ctrl = new FormControl('', { validators: Validators.required });
      fixture.componentRef.setInput('formGroup', new FormGroup({ email: ctrl }));
      fixture.componentRef.setInput('formControl', ctrl);
      fixture.componentRef.setInput('hint', 'Invalid value');
      ctrl.markAsTouched();
      fixture.detectChanges();

      const root = fixture.nativeElement as HTMLElement;
      const input = root.querySelector('input') as HTMLInputElement;
      const error = root.querySelector('ngx-decaf-field-error') as HTMLElement;
      const hint = elementWithClasses(inputFieldTheme.hint) as HTMLElement;
      // error AND helper visible together
      expect(error, 'error element rendered').toBeTruthy();
      expect(hint, 'helper stays visible while the error shows').toBeTruthy();
      expect(root.textContent).toContain('Invalid value');
      // real validation message: the error text never falls back to the helper text
      expect(error.textContent).toContain('required');
      // the error element carries its error classes (shared field-error theme)
      expect(elementWithClasses(errorMessageTheme.text), 'error text classes rendered').toBeTruthy();
      // both lines sit BELOW the input in document order, never beside it in a row
      expect(input.compareDocumentPosition(error) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(input.compareDocumentPosition(hint) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      // the group wrapper is a block container, never a row flex
      const group = error.parentElement as HTMLElement;
      expect(group.classList.contains('flex'), 'error must not be a row-flex sibling of the input').toBe(false);
      expectSlotRendered(inputFieldTheme.group.form);
    });
  });

  it('DcfInputFieldComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
});
