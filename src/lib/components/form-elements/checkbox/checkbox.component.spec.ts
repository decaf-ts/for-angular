import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { DCF_CRUD_FIELD_HOST } from '../../../shared/tokens';
import { DcfCheckboxComponent } from './checkbox.component';
import { checkboxTheme } from './theme';
import { TranslateModule } from '@ngx-translate/core';
import type { InputChangeEventDetail } from '../../../directives/form-field/form-field.directive';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';

describe('DcfCheckboxComponent', () => {
  let fixture: ComponentFixture<DcfCheckboxComponent>;
  let component: DcfCheckboxComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [DcfCheckboxComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfCheckboxComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'agree');
    fixture.detectChanges();
  });

  it('creates', () => expect(component).toBeTruthy());

  it('announces required with aria-required on the single checkbox inputs, never on the options group', () => {
    const input = () => fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(input().hasAttribute('aria-required')).toBe(false);
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();
    expect(input().getAttribute('aria-required')).toBe('true');
    expect(input().hasAttribute('required')).toBe(false);
    fixture.componentRef.setInput('required', false);
    fixture.detectChanges();
    expect(input().hasAttribute('aria-required')).toBe(false);
    fixture.componentRef.setInput('required', true);
    fixture.componentRef.setInput('switcher', true);
    fixture.detectChanges();
    expect(input().getAttribute('aria-required')).toBe('true');
    expect(input().hasAttribute('required')).toBe(false);
    fixture.componentRef.setInput('switcher', false);
    fixture.componentRef.setInput('options', [
      { value: 'a', text: 'A' },
      { value: 'b', text: 'B' },
    ]);
    fixture.detectChanges();
    for (const option of Array.from(
      fixture.nativeElement.querySelectorAll('input[type="checkbox"]')
    ) as HTMLInputElement[]) {
      expect(option.hasAttribute('aria-required')).toBe(false);
    }
  });

  it('defaults unchecked', () => expect(component.checked()).toBe(false));

  it('toggles on change event and emits changeEvent', () => {
    let detail: InputChangeEventDetail | { value: Array<string | number> } | undefined;
    component.changeEvent.subscribe((d) => (detail = d));

    const input = fixture.nativeElement.querySelector('input[type="checkbox"]');
    input.checked = true;
    input.dispatchEvent(new Event('change'));
    expect(component.checked()).toBe(true);
    expect(detail?.value).toBe('true');
  });

  it('does not toggle when disabled', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input');
    expect(input.disabled).toBe(true);
  });

  it('renders the checked state', () => {
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(component.checked()).toBe(true);
    expect(input.checked).toBe(true);
    expect(fixture.nativeElement.querySelector('[class*="h-[calc"] input + svg, [class*="h-[calc"] svg')).toBeTruthy();
  });

  it('renders a label value containing markup as text', () => {
    fixture.componentRef.setInput('label', '<em>Agree</em>');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('<em>Agree</em>');
    expect(fixture.nativeElement.querySelector('em')).toBeNull();
  });

  it('shows keyboard focus on the visible switch track', () => {
    fixture.componentRef.setInput('switcher', true);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
    const track = input.nextElementSibling as HTMLElement;
    expect(input.classList.contains('peer')).toBe(true);
    expect(track.classList.contains('peer-focus-visible:outline-2')).toBe(true);
    expect(track.classList.contains('dark:peer-focus-visible:outline-primary-tint')).toBe(true);
  });

  it('renders indeterminate state with minus icon', () => {
    fixture.componentRef.setInput('indeterminate', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[class*="h-[calc"] input + svg, [class*="h-[calc"] svg')).toBeTruthy();
  });

  it('renders checked and disabled together', () => {
    fixture.componentRef.setInput('checked', true);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(input.checked).toBe(true);
    expect(input.disabled).toBe(true);
  });

  it('sets checked explicitly via setChecked', () => {
    component.setChecked(true);
    expect(component.checked()).toBe(true);
    component.setChecked(false);
    expect(component.checked()).toBe(false);
  });

  it('toggles checked state via toggleChecked', () => {
    component.setChecked(false);
    component.toggleChecked();
    expect(component.checked()).toBe(true);
    component.toggleChecked();
    expect(component.checked()).toBe(false);
  });

  it('derives checked from the bound value (upstream value-accessor parity)', () => {
    fixture.componentRef.setInput('value', 'Male');
    fixture.detectChanges();
    expect(component.checked()).toBe(true);
    const input = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
    expect(input.checked).toBe(true);

    fixture.componentRef.setInput('value', 'false');
    fixture.detectChanges();
    expect(component.checked()).toBe(false);
  });

  it('renders a checkbox per option and toggles the array value (group parity)', () => {
    fixture.componentRef.setInput('options', [
      { value: 'Male', text: 'demo.gender.options.male' },
      { value: 'Female', text: 'demo.gender.options.female' },
    ]);
    fixture.detectChanges();
    const inputs = fixture.nativeElement.querySelectorAll('input[type="checkbox"]');
    expect(inputs.length).toBe(2);
    expect(component.isOptionChecked('Male')).toBe(false);

    // crud-field's applyValue re-applies the emitted detail to the control, so the
    // detail must carry the FULL selection array — a single-option string clobbers
    // the array and unchecks every other option.
    const emissions: Array<{ value: unknown }> = [];
    component.changeEvent.subscribe((event) => emissions.push(event as { value: unknown }));

    inputs[0].checked = true;
    inputs[0].dispatchEvent(new Event('change'));
    expect(component.value()).toEqual(['Male']);
    expect(component.isOptionChecked('Male')).toBe(true);
    expect(emissions[0]?.value).toEqual(['Male']);

    inputs[1].checked = true;
    inputs[1].dispatchEvent(new Event('change'));
    expect(component.value()).toEqual(['Male', 'Female']);
    expect(emissions[1]?.value).toEqual(['Male', 'Female']);

    inputs[0].checked = false;
    inputs[0].dispatchEvent(new Event('change'));
    expect(component.value()).toEqual(['Female']);
    expect(emissions[2]?.value).toEqual(['Female']);
  });

  // Note: hover styling is CSS-only (no hover:* utility classes exist in this component's
  // markup) and error presentation is centralized in crud-field, not here — neither is
  // asserted in this suite.

  function switchInput(): HTMLInputElement {
    return fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
  }

  function switchTrack(): HTMLElement {
    return switchInput().nextElementSibling as HTMLElement;
  }

  function switchKnob(): HTMLElement {
    return fixture.nativeElement.querySelector('.relative > .absolute') as HTMLElement;
  }

  it('renders the switch appearance unchecked when switcher is true', () => {
    fixture.componentRef.setInput('switcher', true);
    fixture.detectChanges();
    expect(switchInput().getAttribute('role')).toBe('switch');
    expect(switchInput().classList.contains('sr-only')).toBe(true);
    expect(switchTrack().classList.contains('shrink-0')).toBe(true);
    expect(switchTrack().classList.contains('bg-gray-500')).toBe(true);
    expect(switchKnob().classList.contains('translate-x-0')).toBe(true);
  });

  it('sizes the switch track and knob as fractions of --dcf-control-height (desktop and pointer coarse)', () => {
    fixture.componentRef.setInput('switcher', true);
    fixture.detectChanges();
    // Every dimension is a fraction of the control token C, never a fixed size: track 2C/3 high and
    // 11C/9 wide, knob 5C/9 inset C/18 (24x44px, knob 20px, inset 2px at 36px). Width = 2 * knob +
    // 2 * inset, so `translate-x-full` seats the knob with equal gaps at any token value.
    expect(checkboxTheme.switch.trackBase).toContain('h-[calc(var(--dcf-control-height)*2/3)]');
    expect(checkboxTheme.switch.trackBase).toContain('w-[calc(var(--dcf-control-height)*11/9)]');
    expect(checkboxTheme.switch.trackBase).not.toMatch(/\bh-6\b|\bw-11\b|h-\(--dcf-control-height\)/);
    expect(checkboxTheme.switch.knobBase).toContain('size-[calc(var(--dcf-control-height)*5/9)]');
    expect(checkboxTheme.switch.knobBase).toContain('left-[calc(var(--dcf-control-height)/18)]');
    expect(checkboxTheme.switch.knobBase).toContain('top-[calc(var(--dcf-control-height)/18)]');
    expect(checkboxTheme.switch.knobBase).not.toMatch(/\bh-5\b|\bw-5\b/);
    expect(switchTrack().classList.contains('h-[calc(var(--dcf-control-height)*2/3)]')).toBe(true);
    expect(switchTrack().classList.contains('w-[calc(var(--dcf-control-height)*11/9)]')).toBe(true);
    expect(switchKnob().classList.contains('size-[calc(var(--dcf-control-height)*5/9)]')).toBe(true);
    // Label text follows the derived font scale (text-sm = var(--dcf-font-size)); no fixed px size.
    expect(checkboxTheme.switchLabel.base).toContain('text-sm');
  });

  it('exposes role="switch" on both standalone and reactive-form switcher inputs, and omits it on box checkboxes (BUG-08-12-2026-03)', async () => {
    expect(switchInput().hasAttribute('role')).toBe(false);

    fixture.componentRef.setInput('switcher', true);
    fixture.detectChanges();
    expect(switchInput().getAttribute('role')).toBe('switch');

    const { FormControl, FormGroup } = await import('@angular/forms');
    const group = new FormGroup({ agree: new FormControl(true) });
    fixture.componentRef.setInput('formGroup', group);
    fixture.componentRef.setInput('formControl', group.get('agree'));
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    expect(switchInput().getAttribute('role')).toBe('switch');
    expect(switchTrack().classList.contains('shrink-0')).toBe(true);
    expect(switchTrack().classList.contains('dark:bg-primary-400')).toBe(true);
    expect(switchKnob().classList.contains('dark:bg-gray-900')).toBe(true);
  });

  it('renders the checked switch with primary track and translated knob', () => {
    fixture.componentRef.setInput('switcher', true);
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    expect(switchTrack().classList.contains('bg-primary-500')).toBe(true);
    expect(switchKnob().classList.contains('translate-x-full')).toBe(true);
  });

  it('toggles via the hidden switch input and emits changeEvent', () => {
    fixture.componentRef.setInput('switcher', true);
    fixture.detectChanges();
    let detail: InputChangeEventDetail | { value: Array<string | number> } | undefined;
    component.changeEvent.subscribe((d) => (detail = d));

    switchInput().checked = true;
    switchInput().dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(component.checked()).toBe(true);
    expect(detail?.value).toBe('true');
    expect(switchTrack().classList.contains('bg-primary-500')).toBe(true);
    expect(switchKnob().classList.contains('translate-x-full')).toBe(true);
  });

  it('renders a disabled switch with muted track', () => {
    fixture.componentRef.setInput('switcher', true);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(switchInput().disabled).toBe(true);
    expect(switchTrack().classList.contains('bg-gray-100')).toBe(true);
    expect(switchTrack().classList.contains('pointer-events-none')).toBe(true);
  });

  it('applies the gray color to a checked switch track', () => {
    fixture.componentRef.setInput('switcher', true);
    fixture.componentRef.setInput('color', 'gray');
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    expect(switchTrack().classList.contains('bg-gray-800')).toBe(true);
  });

  it('applies color to the box appearance when switcher is false', () => {
    // `color` also drives the box checked palette (not only the switch track) per the
    // component's own doc comment: "Drives the switch track when switcher is true and the
    // box checked palette otherwise."
    fixture.componentRef.setInput('color', 'gray');
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    const input = switchInput();
    expect(input.classList.contains('checked:bg-gray-800')).toBe(true);
    expect(input.classList.contains('checked:bg-primary-500')).toBe(false);
  });

  it('renders the readonly badge instead of the switch for switcher true', () => {
    fixture.componentRef.setInput('checked', true);
    fixture.componentRef.setInput('switcher', true);
    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('input')).toBeNull();
    expect(fixture.nativeElement.querySelector('.relative')).toBeNull();
    // Asserted by badge palette class, not text: the badge keys translate at runtime
    // and the raw-key fallback must never be locked in as expected output.
    expect(fixture.nativeElement.querySelector('.bg-primary-100')).toBeTruthy();
  });

  it('renders the readonly badge for the default box appearance too', () => {
    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('input')).toBeNull();
    expect(fixture.nativeElement.querySelector('.relative')).toBeNull();
    expect(fixture.nativeElement.querySelector('.bg-gray-100')).toBeTruthy();
  });

  it('uses the yes/no badge keys for the checkbox appearance', () => {
    fixture.componentRef.setInput('readonly', true);
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    // TranslateModule.forRoot() falls back to the raw key, so the key is assertable.
    expect(fixture.nativeElement.textContent).toContain('common.yes');

    fixture.componentRef.setInput('checked', false);
    fixture.detectChanges();
    expect(component.badgeTranslationKey).toBe('common.no');
  });

  it('uses the enabled/disabled badge keys for the switch appearance', () => {
    fixture.componentRef.setInput('switcher', true);
    fixture.componentRef.setInput('readonly', true);
    fixture.componentRef.setInput('checked', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('common.enabled');
    expect(fixture.nativeElement.textContent).not.toContain('common.yes');

    fixture.componentRef.setInput('checked', false);
    fixture.detectChanges();
    expect(component.badgeTranslationKey).toBe('common.disabled');
  });

  it('keeps the switch label associated with its input when no name/for is set (label click toggles)', () => {
    fixture.componentRef.setInput('name', '');
    fixture.componentRef.setInput('switcher', true);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLInputElement;
    const label = fixture.nativeElement.querySelector('label') as HTMLLabelElement;
    // an EMPTY for attribute disables the association entirely and dead-ends the click
    expect(label.getAttribute('for')).toBeNull();
    expect(input.labels?.length).toBe(1);

    const emissions: Array<{ value: string }> = [];
    component.changeEvent.subscribe((event) => emissions.push(event as { value: string }));
    label.click();
    expect(input.checked).toBe(true);
    expect(emissions[0]?.value).toBe('true');
  });

  describe('checkboxTheme contract', () => {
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

    it('renders the box appearance slots: label, wrap, native input, text and group', () => {
      fixture.componentRef.setInput('label', 'Accept terms');
      fixture.detectChanges();
      expectSlotRendered(checkboxTheme.group);
      expectSlotRendered(`${checkboxTheme.boxLabel.base} ${checkboxTheme.boxLabel.enabled}`);
      expectSlotRendered(checkboxTheme.boxWrap);
      expectSlotRendered(checkboxTheme.boxInput);
      expectSlotRendered(checkboxTheme.optionText);
    });

    it('derives box, mark and label text size from --dcf-control-height', () => {
      const box = 'w-[calc(var(--dcf-control-height)*5/9)] h-[calc(var(--dcf-control-height)*5/9)]';
      const mark = 'w-[calc(var(--dcf-control-height)/3)] h-[calc(var(--dcf-control-height)/3)]';
      expect(checkboxTheme.boxWrap).toContain(box);
      expect(checkboxTheme.boxInput).toContain(box);
      for (const color of ['blue', 'gray'] as const) {
        expect(checkboxTheme.checkIcon[color]).toContain(mark);
        expect(checkboxTheme.minusIcon[color]).toContain(mark);
      }
      expect(checkboxTheme.optionText).toContain('text-[length:calc(var(--dcf-control-height)*7/18)]');
      expect(checkboxTheme.boxLabel.base).toContain('min-h-6');
      const fixed = /\b(w|h)-(3|5)\b|\btext-sm\b/;
      for (const slot of [checkboxTheme.boxWrap, checkboxTheme.boxInput, checkboxTheme.optionText, checkboxTheme.checkIcon.blue, checkboxTheme.minusIcon.gray]) {
        expect(slot).not.toMatch(fixed);
      }
    });

    it('renders the box label disabled state and the disabled input state', () => {
      fixture.componentRef.setInput('label', 'Accept terms');
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expectSlotRendered(`${checkboxTheme.boxLabel.base} ${checkboxTheme.boxLabel.disabled}`);
      expectSlotRendered(`${checkboxTheme.optionText} ${checkboxTheme.optionTextDisabled}`);
      expectSlotRendered(checkboxTheme.boxInput);
    });

    it('renders the check icon on checked and the minus icon on indeterminate', () => {
      fixture.componentRef.setInput('checked', true);
      fixture.detectChanges();
      expectSlotRendered(checkboxTheme.checkIcon.blue);

      fixture.componentRef.setInput('checked', false);
      fixture.componentRef.setInput('indeterminate', true);
      fixture.detectChanges();
      expectSlotRendered(checkboxTheme.minusIcon.blue);
    });

    it('inverts the check glyph of the gray box in dark mode', () => {
      fixture.componentRef.setInput('color', 'gray');
      fixture.componentRef.setInput('checked', true);
      fixture.detectChanges();
      expectSlotRendered(checkboxTheme.checkIcon.gray);
      expect(checkboxTheme.checkIcon.gray).toContain('dark:text-gray-900');
      expect(checkboxTheme.checkIcon.blue).not.toContain('dark:text-gray-900');
    });

    it('renders the switch appearance slots and both knob states', () => {
      fixture.componentRef.setInput('switcher', true);
      fixture.detectChanges();
      expectSlotRendered(checkboxTheme.group);
      expectSlotRendered(`${checkboxTheme.switchLabel.base} ${checkboxTheme.switchLabel.enabled}`);
      expectSlotRendered(checkboxTheme.hiddenInput);
      expectSlotRendered(`${checkboxTheme.switch.trackBase} ${checkboxTheme.switchTrack.blue.off}`);
      expectSlotRendered(`${checkboxTheme.switch.knobBase} ${checkboxTheme.switchKnob.off}`);

      fixture.componentRef.setInput('checked', true);
      fixture.detectChanges();
      expectSlotRendered(`${checkboxTheme.switch.trackBase} ${checkboxTheme.switchTrack.blue.on}`);
      expectSlotRendered(`${checkboxTheme.switch.knobBase} ${checkboxTheme.switchKnob.on}`);
    });

    it('renders every switchTrack palette member through the DOM (blue/gray x on/off)', () => {
      fixture.componentRef.setInput('switcher', true);
      fixture.detectChanges();
      expectSlotRendered(`${checkboxTheme.switch.trackBase} ${checkboxTheme.switchTrack.blue.off}`);

      fixture.componentRef.setInput('checked', true);
      fixture.detectChanges();
      expectSlotRendered(`${checkboxTheme.switch.trackBase} ${checkboxTheme.switchTrack.blue.on}`);

      fixture.componentRef.setInput('color', 'gray');
      fixture.detectChanges();
      expectSlotRendered(`${checkboxTheme.switch.trackBase} ${checkboxTheme.switchTrack.gray.on}`);

      fixture.componentRef.setInput('checked', false);
      fixture.detectChanges();
      expectSlotRendered(`${checkboxTheme.switch.trackBase} ${checkboxTheme.switchTrack.gray.off}`);
    });

    it('renders the disabled switch label and muted track', () => {
      fixture.componentRef.setInput('switcher', true);
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expectSlotRendered(`${checkboxTheme.switchLabel.base} ${checkboxTheme.switchLabel.disabled}`);
      expectSlotRendered(`${checkboxTheme.switch.trackBase} ${checkboxTheme.switch.trackDisabled}`);
    });

    it('renders the options group slots including the per-option disabled label', () => {
      fixture.componentRef.setInput('options', [
        { value: 'a', text: 'Option A' },
        { value: 'b', text: 'Option B', disabled: true },
      ]);
      fixture.detectChanges();
      expectSlotRendered(checkboxTheme.optionsGroup);
      expectSlotRendered(`${checkboxTheme.boxLabel.base} ${checkboxTheme.boxLabel.enabled}`);
      expectSlotRendered(`${checkboxTheme.boxLabel.base} ${checkboxTheme.boxLabel.disabled}`);
      expectSlotRendered(checkboxTheme.boxInput);
      expectSlotRendered(checkboxTheme.optionText);
    });

    it('renders both readonly badge palettes and the readonly group slots', () => {
      fixture.componentRef.setInput('readonly', true);
      fixture.componentRef.setInput('label', 'Notifications');
      fixture.componentRef.setInput('checked', true);
      fixture.detectChanges();
      expectSlotRendered(checkboxTheme.readonlyGroup);
      expectSlotRendered(checkboxTheme.readonlyLabel);
      expectSlotRendered(checkboxTheme.readonlyTextWrap);
      expectSlotRendered(checkboxTheme.badge.on);

      fixture.componentRef.setInput('checked', false);
      fixture.detectChanges();
      expectSlotRendered(checkboxTheme.badge.off);
    });

    it('renders the hint with the per-branch margin of each rendering branch', () => {
      fixture.componentRef.setInput('hint', 'Some hint');
      fixture.detectChanges();
      expectSlotRendered(checkboxTheme.hint.single);

      fixture.componentRef.setInput('switcher', true);
      fixture.detectChanges();
      expectSlotRendered(checkboxTheme.hint.switcher);

      fixture.componentRef.setInput('switcher', false);
      fixture.componentRef.setInput('options', [{ value: 'a', text: 'Option A' }]);
      fixture.detectChanges();
      expectSlotRendered(checkboxTheme.hint.options);
    });
  });

  describe('layout and color props (ion-checkbox parity)', () => {
    it('applies justify/alignment/labelPlacement classes on the control row', () => {
      fixture.componentRef.setInput('label', 'Terms');
      fixture.componentRef.setInput('justify', 'end');
      fixture.componentRef.setInput('alignment', 'end');
      fixture.detectChanges();
      const row = fixture.nativeElement.querySelector('label') as HTMLElement;
      expect(row.classList.contains('justify-end')).toBe(true);
      expect(row.classList.contains('items-end')).toBe(true);
      // default 'end' placement: control is already first in DOM order, so no reorder is
      // applied (order-2 only appears once the label must move ahead of the control).
      expect(row.querySelector('.order-2')).toBeNull();

      fixture.componentRef.setInput('labelPlacement', 'start');
      fixture.detectChanges();
      expect(row.querySelector('.order-1')).toBeTruthy();

      fixture.componentRef.setInput('labelPlacement', 'stacked');
      fixture.detectChanges();
      expect(row.classList.contains('flex-col')).toBe(true);
      // stacked keeps order-2 on the control: label order-1 < control order-2 is what puts the
      // label above the control in the column flow.
      expect(row.querySelector('.order-2')).toBeTruthy();
    });

    it('applies the color palette to the checked box', () => {
      fixture.componentRef.setInput('checked', true);
      fixture.detectChanges();
      const input = fixture.nativeElement.querySelector('input[type="checkbox"]') as HTMLElement;
      expect(input.classList.contains('checked:bg-primary-500')).toBe(true);

      fixture.componentRef.setInput('color', 'gray');
      fixture.detectChanges();
      expect(input.classList.contains('checked:bg-gray-800')).toBe(true);
    });
  });

  it('no dangling associations: the options group labels through aria-labelledby, no orphan for (C34)', async () => {
    fixture.componentRef.setInput('options', [
      { text: 'One', value: 'one' },
      { text: 'Two', value: 'two' },
    ]);
    fixture.componentRef.setInput('label', 'Pick');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('[role="group"]')).toBeTruthy();
    const groupLabelledBy = root.querySelector('[role="group"]')?.getAttribute('aria-labelledby');
    expect(groupLabelledBy).toBeTruthy();
    const labelEl = root.querySelector(`#${groupLabelledBy}`);
    expect(labelEl).toBeTruthy();
    // no for= pointing at a non-existent input
    const ids = new Set(Array.from(root.querySelectorAll('[id]')).map((el) => el.id));
    for (const labeled of Array.from(root.querySelectorAll('[for]'))) {
      expect(ids.has(labeled.getAttribute('for') ?? '')).toBe(true);
    }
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
    expect(root.querySelector(`[id="${component.errorDomId()}"]`)).toBeTruthy();
    // real validation message: never a fallback to the helper text
    expect(errors[0].textContent).toContain('required');
    expect(root.textContent).toContain('Some hint');
    expect(root.querySelector(`[id="${component.helperDomId()}"]`)).toBeTruthy();
    const renderedIds = new Set(Array.from(root.querySelectorAll('[id]')).map((el) => el.id));
    const described = Array.from(root.querySelectorAll('[aria-describedby]')) as HTMLElement[];
    expect(described.length, 'error state did not describe any control').toBeGreaterThan(0);
    for (const el of described) {
      const ids = (el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
      expect(ids, 'control must point at its own error id').toContain(component.errorDomId());
      expect(ids, 'control must point at the rendered helper id').toContain(component.helperDomId());
      for (const id of ids) {
        expect(renderedIds.has(id), `dangling aria-describedby reference: ${id}`).toBe(true);
      }
    }
  });

  it('inside a crud-field host renders no own error and still points at the shared error id', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: DCF_CRUD_FIELD_HOST, useValue: { inputId: () => 'agree-host' } }],
      imports: [DcfCheckboxComponent, TranslateModule.forRoot()],
    });
    fixture = TestBed.createComponent(DcfCheckboxComponent);
    fixture.componentRef.setInput('name', 'agree');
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
      ).toContain('agree-host-error');
    }
  });

  it('without an error shows the hint and renders no error element', () => {
    fixture.componentRef.setInput('hint', 'Some hint');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Some hint');
  });

  it('DcfCheckboxComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
})
