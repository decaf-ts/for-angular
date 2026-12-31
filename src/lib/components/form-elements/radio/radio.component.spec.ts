import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { DCF_CRUD_FIELD_HOST } from '../../../shared/tokens';
import { DcfRadioComponent } from './radio.component';
import { radioTheme } from './theme';
import { checkboxTheme } from '../checkbox/theme';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';

describe('DcfRadioComponent', () => {
  let fixture: ComponentFixture<DcfRadioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [DcfRadioComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfRadioComponent);
    fixture.componentRef.setInput('name', 'plan');
    fixture.componentRef.setInput('value', 'basic');
    fixture.detectChanges();
  });

  it('creates', () => expect(fixture.componentInstance).toBeTruthy());

  it('announces required on the radiogroup and on the single radio outside a group', () => {
    const single = () => fixture.nativeElement.querySelector('input[type="radio"]') as HTMLInputElement;
    expect(single().hasAttribute('aria-required')).toBe(false);
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();
    expect(single().getAttribute('aria-required')).toBe('true');
    expect(single().hasAttribute('required')).toBe(false);
    fixture.componentRef.setInput('required', false);
    fixture.detectChanges();
    expect(single().hasAttribute('aria-required')).toBe(false);
    fixture.componentRef.setInput('required', true);
    fixture.componentRef.setInput('options', [
      { text: 'A', value: 'a' },
      { text: 'B', value: 'b' },
    ]);
    fixture.detectChanges();
    const group = () => fixture.nativeElement.querySelector('[role="radiogroup"]') as HTMLElement;
    expect(group().getAttribute('aria-required')).toBe('true');
    for (const radio of Array.from(
      fixture.nativeElement.querySelectorAll('input[type="radio"]')
    ) as HTMLInputElement[]) {
      expect(radio.hasAttribute('aria-required')).toBe(false);
    }
    fixture.componentRef.setInput('formGroup', new FormGroup({ plan: new FormControl('') }));
    fixture.detectChanges();
    expect(group().getAttribute('aria-required')).toBe('true');
    expect(group().hasAttribute('required')).toBe(false);
    fixture.componentRef.setInput('required', false);
    fixture.detectChanges();
    expect(group().hasAttribute('aria-required')).toBe(false);
  });

  it('renders label', () => {
    fixture.componentRef.setInput('label', 'Basic Plan');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Basic Plan');
  });

  it('renders a label value containing markup as text', () => {
    fixture.componentRef.setInput('label', '<em>Basic Plan</em>');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('<em>Basic Plan</em>');
    expect(fixture.nativeElement.querySelector('em')).toBeNull();
  });

  it('shows keyboard focus on the visible radio control', () => {
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input[type="radio"]') as HTMLInputElement;
    const control = fixture.nativeElement.querySelector('.radio-control') as HTMLElement;
    expect(input.classList.contains('peer')).toBe(true);
    expect(control.classList.contains('peer-focus-visible:outline-2')).toBe(true);
    expect(control.classList.contains('dark:peer-focus-visible:outline-primary-tint')).toBe(true);
  });

  it('renders ngx-decaf-label when options group has label', () => {
    fixture.componentRef.setInput('label', 'Choose a Plan');
    fixture.componentRef.setInput('options', [
      { text: 'Option A', value: 'a' },
      { text: 'Option B', value: 'b' },
    ]);
    fixture.detectChanges();
    const labelEl = fixture.nativeElement.querySelector('ngx-decaf-label');
    expect(labelEl).toBeTruthy();
    expect(labelEl.textContent).toContain('Choose a Plan');
  });

  it('reflects the checked state on the input', () => {
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input[type="radio"]') as HTMLInputElement;
    expect(input.checked).toBe(true);
  });

  it('renders radio options group when options are provided', () => {
    fixture.componentRef.setInput('options', [
      { text: 'Option A', value: 'a' },
      { text: 'Option B', value: 'b' },
    ]);
    fixture.componentRef.setInput('value', 'b');
    fixture.detectChanges();

    const inputs = fixture.nativeElement.querySelectorAll('input[type="radio"]');
    expect(inputs.length).toBe(2);
    expect(inputs[1].checked).toBe(true);
  });

  it('keeps the value unchanged on change when disabled', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    fixture.componentInstance.handleChange();
    expect(fixture.componentInstance.value()).toBe('basic');
  });

  it('allows empty selection if allowEmptySelection is true', () => {
    fixture.componentRef.setInput('allowEmptySelection', true);
    fixture.componentRef.setInput('value', 'opt1');
    fixture.detectChanges();
    fixture.componentInstance.handleSelectOption('opt1');
    expect(fixture.componentInstance.value()).toBeUndefined();
  });

  it('does not allow empty selection if allowEmptySelection is false', () => {
    fixture.componentRef.setInput('allowEmptySelection', false);
    fixture.componentRef.setInput('value', 'opt1');
    fixture.detectChanges();
    fixture.componentInstance.handleSelectOption('opt1');
    expect(fixture.componentInstance.value()).toBe('opt1');
  });

  describe('size variants', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('options', [
        { text: 'Option A', value: 'a' },
        { text: 'Option B', value: 'b' },
      ]);
    });

    const getControl = (): HTMLElement => fixture.nativeElement.querySelector('.radio-control');

    const getLabel = (): HTMLElement => fixture.nativeElement.querySelector('label');

    it('defaults to size md', () => {
      expect(fixture.componentInstance.size()).toBe('md');
    });

    it('renders md layout classes by default', () => {
      fixture.detectChanges();
      expect(getControl().className).toContain('h-[calc(var(--dcf-control-height)*5/9)]');
      expect(getControl().className).toContain('w-[calc(var(--dcf-control-height)*5/9)]');
      expect(getControl().className).toContain('border-2');
      expect(getLabel().className).toContain('text-[length:calc(var(--dcf-control-height)*7/18)]');
      expect(getLabel().className).not.toContain('text-[length:calc(var(--dcf-control-height)/3)]');
    });

    it('renders sm layout classes when size is sm', () => {
      fixture.componentRef.setInput('size', 'sm');
      fixture.detectChanges();
      expect(getControl().className).toContain('h-[calc(var(--dcf-control-height)*4/9)]');
      expect(getControl().className).toContain('w-[calc(var(--dcf-control-height)*4/9)]');
      expect(getControl().className).toContain('border');
      expect(getLabel().className).toContain('text-[length:calc(var(--dcf-control-height)/3)]');
    });

    it('uses tighter spacing for sm and regular spacing for md', () => {
      fixture.detectChanges();
      const group = fixture.nativeElement.querySelector('div.flex.flex-col');
      expect(group.className).toContain('gap-2');
      fixture.componentRef.setInput('size', 'sm');
      fixture.detectChanges();
      expect(group.className).toContain('gap-1.5');
    });
  });

  describe('visual states', () => {
    beforeEach(() => {
      fixture.componentRef.setInput('options', [
        { text: 'Option A', value: 'a' },
        { text: 'Option B', value: 'b' },
      ]);
      fixture.componentRef.setInput('value', 'a');
      fixture.detectChanges();
    });

    const getControl = (): HTMLElement => fixture.nativeElement.querySelector('.radio-control');

    it('renders the unchecked state with a hover-only ring and no active ring', () => {
      const unchecked = fixture.nativeElement.querySelectorAll('.radio-control')[1];
      const tokens = (unchecked.className as string).split(' ');
      expect(tokens).toContain('border-gray-300');
      expect(tokens).toContain('hover:ring-3');
      expect(tokens).toContain('hover:ring-primary-500/20');
      expect(tokens).not.toContain('ring-3');
      expect(tokens).not.toContain('ring-primary-500/20');
    });

    it('renders the checked state with the active colour and focus ring', () => {
      expect(getControl().className).toContain('border-primary-500');
      expect(getControl().className).toContain('ring-3');
      expect(getControl().className).toContain('ring-primary-500/20');
      expect(getControl().querySelector('.radio-dot')).toBeTruthy();
    });

    it('renders the disabled state with muted colours and a disabled input', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      const input = fixture.nativeElement.querySelector('input[type="radio"]') as HTMLInputElement;
      expect(input.disabled).toBe(true);
      expect(getControl().className).toContain('bg-gray-100');
      expect(getControl().className).not.toContain('ring-3');
    });

    it('renders plain text instead of the control when readonly', () => {
      fixture.componentRef.setInput('readonly', true);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.radio-control')).toBeNull();
      expect(fixture.nativeElement.textContent).toContain('Option A');
    });

    it('keeps rendering the control when an error is present', () => {
      fixture.componentRef.setInput('error', true);
      fixture.detectChanges();
      expect(getControl()).toBeTruthy();
    });
  });

  describe('radioTheme contract', () => {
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
      expectSlotRendered(radioTheme.readonlyGroup);
      expectSlotRendered(radioTheme.readonlyText);
    });

    it('renders the single appearance slots: group, label, input, control and dot', () => {
      expectSlotRendered(radioTheme.group);
      expectSlotRendered(`${radioTheme.label.base} ${radioTheme.label.md} ${radioTheme.label.enabled}`);
      expectSlotRendered(radioTheme.input);
      expectSlotRendered(`${radioTheme.control.base} ${radioTheme.control.md} ${radioTheme.control.unchecked}`);
      expectSlotRendered(`${radioTheme.dot.base} ${radioTheme.dot.md} ${radioTheme.dot.enabled}`);
    });

    it('renders the single appearance disabled state', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expectSlotRendered(`${radioTheme.label.base} ${radioTheme.label.md} ${radioTheme.label.disabled}`);
      expectSlotRendered(`${radioTheme.control.base} ${radioTheme.control.md} ${radioTheme.control.disabled}`);
      expectSlotRendered(`${radioTheme.dot.base} ${radioTheme.dot.md} ${radioTheme.dot.disabled}`);
    });

    it('renders the options group slots in both sizes, including disabled and checked states', () => {
      fixture.componentRef.setInput('options', [
        { text: 'Option A', value: 'a' },
        { text: 'Option B', value: 'b', disabled: true },
        { text: 'Option C', value: 'c' },
      ]);
      fixture.componentRef.setInput('value', 'a');
      fixture.componentRef.setInput('hint', 'Some hint');
      fixture.detectChanges();
      expectSlotRendered(`${radioTheme.optionsGroup.base} ${radioTheme.optionsGroup.md}`);
      expectSlotRendered(
        `${radioTheme.optionLabel.base} ${radioTheme.optionLabel.md} ${radioTheme.optionLabel.enabled}`
      );
      expectSlotRendered(
        `${radioTheme.optionLabel.base} ${radioTheme.optionLabel.md} ${radioTheme.optionLabel.disabled}`
      );
      expectSlotRendered(`${radioTheme.control.base} ${radioTheme.control.md} ${radioTheme.control.checked}`);
      expectSlotRendered(`${radioTheme.control.base} ${radioTheme.control.md} ${radioTheme.control.unchecked}`);
      expectSlotRendered(`${radioTheme.control.base} ${radioTheme.control.md} ${radioTheme.control.disabled}`);
      expectSlotRendered(`${radioTheme.dot.base} ${radioTheme.dot.md} ${radioTheme.dot.enabled}`);
      expectSlotRendered(`${radioTheme.dot.base} ${radioTheme.dot.md} ${radioTheme.dot.disabled}`);
      expectSlotRendered(radioTheme.hint.options);

      fixture.componentRef.setInput('size', 'sm');
      fixture.detectChanges();
      expectSlotRendered(`${radioTheme.optionsGroup.base} ${radioTheme.optionsGroup.sm}`);
      expectSlotRendered(
        `${radioTheme.optionLabel.base} ${radioTheme.optionLabel.sm} ${radioTheme.optionLabel.enabled}`
      );
      expectSlotRendered(`${radioTheme.control.base} ${radioTheme.control.sm} ${radioTheme.control.checked}`);
      expectSlotRendered(`${radioTheme.dot.base} ${radioTheme.dot.sm} ${radioTheme.dot.enabled}`);
    });

    it('renders the required mark and the single-branch hint', () => {
      fixture.componentRef.setInput('label', 'Plan');
      fixture.componentRef.setInput('required', true);
      fixture.componentRef.setInput('hint', 'Some hint');
      fixture.detectChanges();
      expectSlotRendered(radioTheme.requiredMark);
      expectSlotRendered(radioTheme.hint.single);
    });
  });

  describe('layout and color props (ion-radio parity)', () => {
    it('applies justify/alignment/labelPlacement classes on the option rows', () => {
      // The label span only renders when `label` is set (@if (label())); without it order-1
      // never appears in the DOM regardless of labelPlacement.
      fixture.componentRef.setInput('label', 'Plan');
      fixture.componentRef.setInput('justify', 'space-between');
      fixture.componentRef.setInput('alignment', 'end');
      fixture.detectChanges();
      const row = fixture.nativeElement.querySelector(
        'label[role="radiogroup"] + div label, div[role="radiogroup"] label, label'
      ) as HTMLElement;
      expect(row.classList.contains('justify-between')).toBe(true);
      expect(row.classList.contains('items-end')).toBe(true);

      fixture.componentRef.setInput('labelPlacement', 'start');
      fixture.detectChanges();
      expect(row.querySelector('.order-1')).toBeTruthy();
      expect(row.querySelector('.order-2')).toBeTruthy();

      fixture.componentRef.setInput('labelPlacement', 'stacked');
      fixture.detectChanges();
      expect(row.classList.contains('flex-col')).toBe(true);
    });

    it('applies the color palette to the checked control and dot', () => {
      fixture.componentRef.setInput('value', '1');
      fixture.detectChanges();
      const dot = fixture.nativeElement.querySelector('.radio-dot') as HTMLElement;
      expect(dot.classList.contains('bg-primary-500')).toBe(true);

      fixture.componentRef.setInput('color', 'gray');
      fixture.detectChanges();
      expect(dot.classList.contains('bg-gray-800')).toBe(true);
    });
  });

  describe.each(['read', 'delete'])('%s view option label', (operation) => {
    function render(translatable: boolean, value: string): string {
      const translate = TestBed.inject(TranslateService);
      translate.setTranslation('en', { 'opt.alpha': 'Alpha label', 'raw.key': 'Translated raw' });
      translate.use('en');
      fixture.componentRef.setInput('options', [{ text: 'opt.alpha', value: 'a' }]);
      fixture.componentRef.setInput('operation', operation);
      fixture.componentRef.setInput('translatable', translatable);
      fixture.componentRef.setInput('value', value);
      fixture.detectChanges();
      return (fixture.nativeElement as HTMLElement).textContent?.trim() ?? '';
    }

    it('translates the matched label when translatable', () => {
      expect(render(true, 'a')).toContain('Alpha label');
    });

    it('shows the raw label when not translatable', () => {
      expect(render(false, 'a')).toContain('opt.alpha');
    });

    it('never translates a value that matches no option', () => {
      expect(render(true, 'raw.key')).toContain('raw.key');
    });
  });

  describe('mode input (default | checkbox | switcher)', () => {
    /**
     * @description Finds the rendered element carrying every class token of a class string.
     * @summary Tokens are filtered against empty entries so concatenated class bindings with
     * double separators never throw (L-048).
     * @param {string} classes - The class string to match.
     * @return {HTMLElement | null} The matching element, or null when absent.
     */
    function elementWithClasses(classes: string): Element | null {
      const tokens = classes.split(' ').filter(Boolean);
      const all = Array.from(fixture.nativeElement.querySelectorAll('*')) as Element[];
      return all.find((el) => tokens.every((token) => el.classList.contains(token))) ?? null;
    }

    /**
     * @description Asserts an element carries every token of a class string.
     * @param {Element} el - The element to check.
     * @param {string} classes - The class string whose tokens must all be present.
     * @return {void} Throws listing the missing tokens.
     */
    function expectTokens(el: Element, classes: string): void {
      const missing = classes.split(' ').filter((token) => token && !el.classList.contains(token));
      expect(missing).toEqual([]);
    }

    /**
     * @description Configures the two-option group fixture and selects the mode.
     * @param {string} mode - The `mode` input value to set.
     * @param {string} value - The initial group value.
     * @return {void}
     */
    function setupGroup(mode: string, value = 'a'): void {
      fixture.componentRef.setInput('options', [
        { text: 'Option A', value: 'a' },
        { text: 'Option B', value: 'b' },
      ]);
      fixture.componentRef.setInput('value', value);
      fixture.componentRef.setInput('mode', mode);
      fixture.detectChanges();
    }

    it('keeps the default radio appearance untouched in default mode', () => {
      setupGroup('default');
      expect(fixture.nativeElement.querySelector('.radio-control')).toBeTruthy();
      expect(fixture.nativeElement.querySelector('.radio-dot')).toBeTruthy();
      expect(elementWithClasses(radioTheme.modeControl.checkbox)).toBeNull();
      expect(elementWithClasses(radioTheme.modeControl.switcher)).toBeNull();
    });

    it('falls an unknown mode value back to the default appearance', () => {
      setupGroup('bogus');
      expect(fixture.componentInstance.mode()).toBe('default');
      expect(fixture.nativeElement.querySelector('.radio-control')).toBeTruthy();
      expect(elementWithClasses(radioTheme.modeControl.checkbox)).toBeNull();
    });

    it('renders the checkbox-mode box input, wrapper and check mark for the blue palette', () => {
      setupGroup('checkbox');
      const input = fixture.nativeElement.querySelector('input[type="radio"]') as Element;
      expectTokens(input, `${radioTheme.modeInput.checkbox} ${radioTheme.modeChecked.blue}`);
      expect(elementWithClasses(radioTheme.modeControl.checkbox)).toBeTruthy();
      expect(elementWithClasses(radioTheme.modeCheckIcon.blue)).toBeTruthy();

      fixture.componentRef.setInput('value', 'b');
      fixture.detectChanges();
      const inputs = fixture.nativeElement.querySelectorAll('input[type="radio"]');
      const hasIcon = (index: number): boolean => !!inputs[index].parentElement?.querySelector('svg');
      expect(hasIcon(0)).toBe(false);
      expect(hasIcon(1)).toBe(true);
    });

    it('renders the checkbox-mode checked palette for the gray palette', () => {
      setupGroup('checkbox');
      fixture.componentRef.setInput('color', 'gray');
      fixture.detectChanges();
      const input = fixture.nativeElement.querySelector('input[type="radio"]') as Element;
      expectTokens(input, radioTheme.modeChecked.gray);
    });

    it('renders the switcher-mode track and knob keyed by the checked state and color', () => {
      setupGroup('switcher', 'a');
      const input = fixture.nativeElement.querySelector('input[type="radio"]') as Element;
      expectTokens(input, radioTheme.modeInput.switcher);
      expect(
        elementWithClasses(`${radioTheme.modeControl.switcher} ${radioTheme.modeSwitchTrack.blue.on}`)
      ).toBeTruthy();
      expect(elementWithClasses(radioTheme.modeSwitchKnob.on)).toBeTruthy();

      fixture.componentRef.setInput('value', 'b');
      fixture.detectChanges();
      expect(
        elementWithClasses(`${radioTheme.modeControl.switcher} ${radioTheme.modeSwitchTrack.blue.off}`)
      ).toBeTruthy();
      expect(elementWithClasses(radioTheme.modeSwitchKnob.off)).toBeTruthy();

      fixture.componentRef.setInput('color', 'gray');
      fixture.detectChanges();
      expect(
        elementWithClasses(`${radioTheme.modeControl.switcher} ${radioTheme.modeSwitchTrack.gray.off}`)
      ).toBeTruthy();

      fixture.componentRef.setInput('value', 'a');
      fixture.detectChanges();
      expect(
        elementWithClasses(`${radioTheme.modeControl.switcher} ${radioTheme.modeSwitchTrack.gray.on}`)
      ).toBeTruthy();
    });

    it('renders the disabled switcher track when the group is disabled', () => {
      setupGroup('switcher');
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(
        elementWithClasses(`${radioTheme.modeControl.switcher} ${radioTheme.modeSwitchTrackDisabled}`)
      ).toBeTruthy();
    });

    it('keeps single radio selection and the change event in checkbox mode', () => {
      setupGroup('checkbox', 'a');
      const emitted: { value?: unknown }[] = [];
      const sub = fixture.componentInstance.changeEvent.subscribe((e) => emitted.push(e));
      const inputs = () => fixture.nativeElement.querySelectorAll('input[type="radio"]');
      expect(inputs()[0].checked).toBe(true);
      (inputs()[1] as HTMLInputElement).click();
      fixture.detectChanges();
      expect(fixture.componentInstance.value()).toBe('b');
      expect(inputs()[0].checked).toBe(false);
      expect(inputs()[1].checked).toBe(true);
      expect(emitted.length).toBe(1);
      sub.unsubscribe();
    });

    it('ignores a click on a disabled option in switcher mode', () => {
      fixture.componentRef.setInput('options', [
        { text: 'Option A', value: 'a' },
        { text: 'Option B', value: 'b', disabled: true },
      ]);
      fixture.componentRef.setInput('value', 'a');
      fixture.componentRef.setInput('mode', 'switcher');
      fixture.detectChanges();
      const emitted: { value?: unknown }[] = [];
      const sub = fixture.componentInstance.changeEvent.subscribe((e) => emitted.push(e));
      (fixture.nativeElement.querySelectorAll('input[type="radio"]')[1] as HTMLInputElement).click();
      fixture.detectChanges();
      expect(fixture.componentInstance.value()).toBe('a');
      expect(emitted.length).toBe(0);
      sub.unsubscribe();
    });

    it('syncs the form control on selection in switcher mode', () => {
      setupGroup('switcher', 'a');
      const ctrl = new FormControl('a');
      fixture.componentRef.setInput('formControl', ctrl);
      fixture.detectChanges();
      fixture.componentInstance.handleSelectOption('b');
      expect(ctrl.value).toBe('b');
      expect(ctrl.dirty).toBe(true);
    });

    it('keeps native radio inputs with a shared name in every mode (arrow-key group semantics)', () => {
      for (const mode of ['default', 'checkbox', 'switcher']) {
        setupGroup(mode);
        const inputs = Array.from(fixture.nativeElement.querySelectorAll('input[type="radio"]')) as HTMLInputElement[];
        expect(inputs.length).toBe(2);
        for (const input of inputs) {
          expect(input.type).toBe('radio');
          expect(input.name).toBe('plan');
        }
      }
    });

    it('inverts the checkbox-mode check glyph of the gray palette in dark mode', () => {
      fixture.componentRef.setInput('color', 'gray');
      setupGroup('checkbox');
      expectTokens(elementWithClasses(radioTheme.modeCheckIcon.gray) as Element, radioTheme.modeCheckIcon.gray);
      expect(radioTheme.modeCheckIcon.gray).toContain('dark:text-gray-900');
      expect(radioTheme.modeCheckIcon.blue).not.toContain('dark:text-gray-900');
    });

    it('keeps the single-box branch in checkbox and switcher modes', () => {
      fixture.componentRef.setInput('mode', 'checkbox');
      fixture.componentRef.setInput('checked', true);
      fixture.detectChanges();
      expect(elementWithClasses(radioTheme.modeControl.checkbox)).toBeTruthy();
      expect(elementWithClasses(radioTheme.modeCheckIcon.blue)).toBeTruthy();
      expectTokens(
        fixture.nativeElement.querySelector('input[type="radio"]') as Element,
        radioTheme.modeInput.checkbox
      );

      fixture.componentRef.setInput('mode', 'switcher');
      fixture.detectChanges();
      expect(elementWithClasses(`${radioTheme.modeSwitchKnobBase} ${radioTheme.modeSwitchKnob.on}`)).toBeTruthy();
    });

    describe('switcher knob base contract', () => {
      /**
       * @description Asserts a rendered knob carries the checkbox knob base plus the state palette.
       * @summary The knob element must carry every class token of
       * `checkboxTheme.switch.knobBase` (position, size, shape, shadow) AND the on/off state
       * classes — the state classes alone render an invisible knob (no size, no position).
       * @param {boolean} checked - The checked state the knob must resolve to.
       * @param {string} where - Branch description used in the assertion messages.
       * @return {void}
       */
      function expectKnob(checked: boolean, where: string): void {
        const state = radioTheme.modeSwitchKnob[checked ? 'on' : 'off'];
        const knob = elementWithClasses(`${radioTheme.modeSwitchKnobBase} ${state}`);
        expect(knob, `knob not rendered (${where}): "${radioTheme.modeSwitchKnobBase} ${state}"`).toBeTruthy();
        for (const token of checkboxTheme.switch.knobBase.split(' ')) {
          expect(knob?.classList.contains(token), `${where}: missing knob token "${token}"`).toBe(true);
        }
        expectTokens(knob as Element, state);
      }

      /**
       * @description Asserts the switcher track renders with the given palette and `relative`.
       * @summary The knob positions absolutely against the track, so the track must always
       * carry `relative` in every switcher branch.
       * @param {boolean} checked - The checked state the track palette must resolve to.
       * @param {string} where - Branch description used in the assertion messages.
       * @return {void}
       */
      function expectTrackRelative(checked: boolean, where: string): void {
        const track = elementWithClasses(
          `${radioTheme.modeControl.switcher} ${radioTheme.modeSwitchTrack.blue[checked ? 'on' : 'off']}`
        );
        expect(track, `track not rendered (${where})`).toBeTruthy();
        expect(track?.classList.contains('relative'), `${where}: track missing "relative"`).toBe(true);
      }

      it('renders the knob with the checkbox knob base and the track relative in every switcher branch', () => {
        // options group branch, no form group
        setupGroup('switcher', 'a');
        expectKnob(true, 'options group without form group');
        expectKnob(false, 'options group without form group');
        expectTrackRelative(true, 'options group without form group');

        // options group branch, with form group
        fixture.componentRef.setInput('formGroup', new FormGroup({}));
        fixture.detectChanges();
        expectKnob(true, 'options group with form group');
        expectKnob(false, 'options group with form group');
        expectTrackRelative(true, 'options group with form group');

        // single-box branch, with form group
        fixture.componentRef.setInput('options', undefined);
        fixture.componentRef.setInput('checked', true);
        fixture.detectChanges();
        expectKnob(true, 'single with form group');
        expectTrackRelative(true, 'single with form group');
        fixture.componentRef.setInput('checked', false);
        fixture.detectChanges();
        expectKnob(false, 'single with form group');

        // single-box branch, no form group
        fixture.componentRef.setInput('formGroup', undefined);
        fixture.componentRef.setInput('checked', true);
        fixture.detectChanges();
        expectKnob(true, 'single without form group');
        expectTrackRelative(true, 'single without form group');
        fixture.componentRef.setInput('checked', false);
        fixture.detectChanges();
        expectKnob(false, 'single without form group');
      });
    });
  });

  it('standalone in error renders one shared field error, keeps the helper visible and describes both ids', () => {
    const ctrl = new FormControl('', { validators: Validators.required });
    fixture.componentRef.setInput('formControl', ctrl);
    fixture.componentRef.setInput('hint', 'Some hint');
    ctrl.markAsTouched();
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const errors = root.querySelectorAll('ngx-decaf-field-error');
    expect(errors.length, 'exactly one own error element').toBe(1);
    expect(root.querySelector(`[id="${fixture.componentInstance.errorDomId()}"]`)).toBeTruthy();
    // real validation message: never a fallback to the helper text
    expect(errors[0].textContent).toContain('required');
    expect(root.textContent).toContain('Some hint');
    expect(root.querySelector(`[id="${fixture.componentInstance.helperDomId()}"]`)).toBeTruthy();
    const renderedIds = new Set(Array.from(root.querySelectorAll('[id]')).map((el) => el.id));
    const described = Array.from(root.querySelectorAll('[aria-describedby]')) as HTMLElement[];
    expect(described.length, 'error state did not describe any control').toBeGreaterThan(0);
    for (const el of described) {
      const ids = (el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
      expect(ids, 'control must point at its own error id').toContain(fixture.componentInstance.errorDomId());
      expect(ids, 'control must point at the rendered helper id').toContain(fixture.componentInstance.helperDomId());
      for (const id of ids) {
        expect(renderedIds.has(id), `dangling aria-describedby reference: ${id}`).toBe(true);
      }
    }
  });

  it('inside a crud-field host renders no own error and still points at the shared error id', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: DCF_CRUD_FIELD_HOST, useValue: { inputId: () => 'plan-host' } }],
      imports: [DcfRadioComponent, TranslateModule.forRoot()],
    });
    fixture = TestBed.createComponent(DcfRadioComponent);
    fixture.componentRef.setInput('name', 'plan');
    fixture.componentRef.setInput('hint', 'Some hint');
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    const described = Array.from(fixture.nativeElement.querySelectorAll('[aria-describedby]')) as HTMLElement[];
    expect(described.length, 'error state did not describe any control').toBeGreaterThan(0);
    for (const el of described) {
      expect(
        el.getAttribute('aria-describedby') ?? '',
        'wrapped control still points at the shared error id'
      ).toContain('plan-host-error');
    }
  });

  it('without an error shows the hint and renders no error element', () => {
    fixture.componentRef.setInput('hint', 'Some hint');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Some hint');
  });

  it('DcfRadioComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
});
