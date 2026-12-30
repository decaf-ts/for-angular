import { readFileSync } from 'fs';
import { join } from 'path';
import { FormControl, FormGroup, RequiredValidator, Validators } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DcfSelectComponent } from './select.component';
import { selectTheme } from './theme';
import { formFieldTheme } from '../../../directives/form-field/config';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DCF_CRUD_FIELD_HOST } from '../../../shared/tokens';
import type { InputChangeEventDetail } from '../../../directives/form-field/form-field.directive';
import libEn from '../../../i18n/data/en.json';
import libPt from '../../../i18n/data/pt.json';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';

describe('DcfSelectComponent', () => {
  let fixture: ComponentFixture<DcfSelectComponent>;
  let component: DcfSelectComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [DcfSelectComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfSelectComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'country');
    fixture.componentRef.setInput('options', [
      { value: 'us', text: 'United States' },
      { value: 'br', text: 'Brazil' },
    ]);
    fixture.detectChanges();
  });

  const trigger = (): HTMLElement => fixture.nativeElement.querySelector('[role="combobox"]');
  const rows = (): HTMLElement[] => Array.from(fixture.nativeElement.querySelectorAll('[role="option"]'));
  const search = (): HTMLInputElement | null => fixture.nativeElement.querySelector('input[type="text"]');
  const hasClasses = (el: Element | null | undefined, classes: string): void => {
    for (const token of classes.split(' ')) expect(el?.classList.contains(token), token).toBe(true);
  };
  const key = (el: HTMLElement, name: string): void => {
    el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
    fixture.detectChanges();
  };
  const open = (): void => {
    trigger().click();
    fixture.detectChanges();
  };
  const manyOptions = (count: number): void => {
    fixture.componentRef.setInput(
      'options',
      Array.from({ length: count }, (_, i) => ({ value: i, text: `Option ${i}` }))
    );
    fixture.detectChanges();
  };

  it('creates', () => expect(component).toBeTruthy());

  it('renders ngx-decaf-label when label is provided', () => {
    fixture.componentRef.setInput('label', 'Select Country');
    fixture.detectChanges();
    const labelEl = fixture.nativeElement.querySelector('ngx-decaf-label');
    expect(labelEl).toBeTruthy();
    expect(labelEl.textContent).toContain('Select Country');
  });

  it('updates value on click and emits changeEvent', () => {
    let detail: InputChangeEventDetail | { value: (string | number)[] } | undefined;
    component.changeEvent.subscribe((d) => (detail = d));
    open();
    rows()[1].click();
    fixture.detectChanges();
    expect(component.value()).toBe('br');
    expect(detail?.value).toBe('br');
    expect(trigger().textContent).toContain('Brazil');
  });

  it('renders all options in the open panel and none while closed', () => {
    expect(rows().length).toBe(0);
    open();
    expect(rows().map((row) => row.textContent?.trim())).toEqual(['United States', 'Brazil']);
  });

  it('never renders a native select', () => {
    open();
    expect(fixture.nativeElement.querySelector('select')).toBeNull();
  });

  it('renders the preselected value in the trigger and marks its option selected', () => {
    fixture.componentRef.setInput('value', 'br');
    fixture.detectChanges();
    expect(trigger().textContent).toContain('Brazil');
    open();
    expect(rows().map((row) => row.getAttribute('aria-selected'))).toEqual(['false', 'true']);
  });

  it('shows an option whose value is the empty string instead of the placeholder', () => {
    fixture.componentRef.setInput('options', [
      { value: '', text: 'All' },
      { value: 'a', text: 'A' },
    ]);
    fixture.componentRef.setInput('value', '');
    fixture.detectChanges();
    expect(trigger().textContent).toContain('All');
  });

  it('renders the placeholder (translated) while nothing is selected', () => {
    fixture.componentRef.setInput('placeholder', 'Pick one');
    fixture.detectChanges();
    expect(trigger().textContent).toContain('Pick one');
  });

  it('keeps non-string option values and emits the original value', () => {
    const detail: unknown[] = [];
    component.changeEvent.subscribe((d) => detail.push(d.value));
    fixture.componentRef.setInput('options', [
      { value: 1, text: 'One' },
      { value: 2, text: 'Two' },
    ]);
    fixture.detectChanges();
    open();
    rows()[1].click();
    expect(component.value()).toBe(2);
    expect(detail).toEqual([2]);
  });

  it('does not select a disabled option', () => {
    fixture.componentRef.setInput('options', [
      { value: 'a', text: 'A', disabled: true },
      { value: 'b', text: 'B' },
    ]);
    fixture.detectChanges();
    open();
    expect(rows()[0].getAttribute('aria-disabled')).toBe('true');
    rows()[0].click();
    expect(component.value()).toBeUndefined();
    expect(component.isOpen()).toBe(true);
  });

  it('writes the bound form control, marks it dirty and shows control changes', () => {
    const control = new FormControl('us');
    const formGroup = new FormGroup({ country: control });
    fixture.componentRef.setInput('formGroup', formGroup);
    fixture.detectChanges();
    expect(trigger().textContent).toContain('United States');
    open();
    rows()[1].click();
    fixture.detectChanges();
    expect(control.value).toBe('br');
    expect(control.dirty).toBe(true);
    control.setValue('us');
    fixture.detectChanges();
    expect(trigger().textContent).toContain('United States');
  });

  it('renders the clear button when a value is set and clears through handleClearValue', () => {
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
    fixture.componentRef.setInput('value', 'br');
    fixture.detectChanges();
    const clear = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(clear.getAttribute('aria-label')).toBeTruthy();
    clear.click();
    expect(component.value()).toBeUndefined();
  });

  it('hides the clear button when required without clearInput, shows it with clearInput', () => {
    fixture.componentRef.setInput('value', 'br');
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
    fixture.componentRef.setInput('clearInput', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button')).toBeTruthy();
  });

  it('disableClear never renders the clear button, beating clearInput and a value', () => {
    fixture.componentRef.setInput('value', 'br');
    fixture.componentRef.setInput('clearInput', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button')).toBeTruthy();
    fixture.componentRef.setInput('disableClear', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
    expect(component.showClear()).toBe(false);
    fixture.componentRef.setInput('disableClear', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button')).toBeTruthy();
  });

  it('clears value when handleClearValue is called', () => {
    fixture.componentRef.setInput('value', 'br');
    fixture.detectChanges();
    component.handleClearValue();
    expect(component.value()).toBeUndefined();
  });

  it('handles open and close methods', async () => {
    vi.spyOn(component.openEvent, 'emit');
    vi.spyOn(component.dismissEvent, 'emit');
    await component.open();
    expect(component.openEvent.emit).toHaveBeenCalledTimes(1);
    expect(component.isOpen()).toBe(true);
    await component.close();
    expect(component.isOpen()).toBe(false);
    expect(component.dismissEvent.emit).toHaveBeenCalledTimes(1);
  });

  it('handles handleCancel and emits cancelEvent', () => {
    vi.spyOn(component.cancelEvent, 'emit');
    component.handleCancel();
    expect(component.cancelEvent.emit).toHaveBeenCalled();
  });

  it('handles handleDismiss and emits dismissEvent', () => {
    vi.spyOn(component.dismissEvent, 'emit');
    component.handleDismiss();
    expect(component.dismissEvent.emit).toHaveBeenCalled();
  });

  it('reflects interface, cancelText, and okText inputs', () => {
    fixture.componentRef.setInput('interface', 'popover');
    fixture.componentRef.setInput('cancelText', 'Cancel');
    fixture.componentRef.setInput('okText', 'OK');
    fixture.detectChanges();
    expect(component.interface()).toBe('popover');
    expect(component.cancelText()).toBe('Cancel');
    expect(component.okText()).toBe('OK');
  });

  it('exposes required state on both Ionic branches without adding RequiredValidator', () => {
    fixture.componentRef.setInput('native', false);
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ion-select').getAttribute('aria-required')).toBe('true');
    fixture.componentRef.setInput('required', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ion-select').getAttribute('aria-required')).toBe('false');

    fixture.componentRef.setInput('formGroup', new FormGroup({ country: new FormControl('') }));
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();
    const ionSelect = fixture.debugElement.query(By.css('ion-select'));
    expect(ionSelect.nativeElement.getAttribute('aria-required')).toBe('true');
    expect(ionSelect.injector.get(RequiredValidator, null)).toBeNull();
    fixture.componentRef.setInput('required', false);
    fixture.detectChanges();
    expect(ionSelect.nativeElement.getAttribute('aria-required')).toBe('false');
  });

  it('renders the custom combobox by default and no ion-select', () => {
    expect(trigger()).toBeTruthy();
    expect(fixture.nativeElement.querySelector('ion-select')).toBeNull();
  });

  it('renders an ion-select with options when native is false', () => {
    fixture.componentRef.setInput('native', false);
    fixture.detectChanges();
    expect(trigger()).toBeNull();
    const ionSelect = fixture.nativeElement.querySelector('ion-select');
    expect(ionSelect).toBeTruthy();
    expect(ionSelect.querySelectorAll('ion-select-option').length).toBe(2);
  });

  it('focuses the Ionic control and retains the host focus outline utilities', async () => {
    fixture.componentRef.setInput('native', false);
    fixture.detectChanges();
    const ionSelect = fixture.nativeElement.querySelector('ion-select') as HTMLElement;

    await vi.waitFor(() => expect(ionSelect.classList.contains('hydrated')).toBe(true));
    const focusTarget = ionSelect.shadowRoot?.querySelector('button') as HTMLButtonElement;
    focusTarget.focus();
    await vi.waitFor(() => expect(ionSelect.shadowRoot?.activeElement).toBe(focusTarget));
    expect(ionSelect.classList.contains('dcf-select')).toBe(true);
    hasClasses(ionSelect, selectTheme.ionicTrigger);
  });

  it('renders the sprite chevron over the ion branch and tracks Ionic overlay state', () => {
    fixture.componentRef.setInput('native', false);
    fixture.detectChanges();
    const ionSelect = fixture.nativeElement.querySelector('ion-select') as HTMLElement;
    const wrapper = ionSelect.parentElement as HTMLElement;
    const chevron = wrapper.querySelector('ngx-decaf-icon[name="chevron-down"]') as HTMLElement;
    expect(wrapper.classList.contains('relative')).toBe(true);
    expect(chevron.getAttribute('aria-hidden')).toBe('true');
    hasClasses(chevron, selectTheme.chevronIcon);

    component.handleSelectClick(new MouseEvent('click'));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(true);
    hasClasses(chevron, selectTheme.chevronOpen);
    ionSelect.dispatchEvent(new CustomEvent('ionDismiss'));
    expect(component.isOpen()).toBe(false);
  });

  it('clears controlled ion value without a form group and never clicks the ion-select host', () => {
    fixture.componentRef.setInput('native', false);
    fixture.componentRef.setInput('controlled', true);
    fixture.componentRef.setInput('value', 'br');
    fixture.detectChanges();

    const ionSelect = fixture.nativeElement.querySelector('ion-select') as HTMLElement & {
      value: unknown;
      isExpanded: boolean;
    };
    const clear = fixture.nativeElement.querySelector(
      'button[aria-label="component.select.clear"]'
    ) as HTMLButtonElement;
    expect(clear).toBeTruthy();
    expect(clear.querySelector('ngx-decaf-icon[name="x"]')?.getAttribute('aria-hidden')).toBe('true');
    hasClasses(clear, selectTheme.clearButton);
    const clickHandler = vi.spyOn(component, 'handleSelectClick');
    const clearHandler = vi.spyOn(component, 'handleClearValue');
    let detail: InputChangeEventDetail | undefined;
    component.changeEvent.subscribe((event) => (detail = event as InputChangeEventDetail));
    const click = new MouseEvent('click', { bubbles: true, cancelable: true });
    clear.dispatchEvent(click);
    fixture.detectChanges();
    expect(clearHandler).toHaveBeenCalledWith(click);
    expect(component.value()).toBeUndefined();
    expect(component.displayedValue()).toBeUndefined();
    expect(ionSelect.value).toBeNull();
    expect(detail?.value).toBe('');
    expect(click.defaultPrevented).toBe(true);
    expect(clickHandler).not.toHaveBeenCalled();
    expect(ionSelect.isExpanded).toBeFalsy();
  });

  it('clears the controlled ion value and FormGroup control, marks it dirty, and emits changeEvent', () => {
    fixture.componentRef.setInput('native', false);
    fixture.componentRef.setInput('controlled', true);
    const control = new FormControl('br');
    fixture.componentRef.setInput('formGroup', new FormGroup({ country: control }));
    fixture.detectChanges();
    const ionSelect = fixture.nativeElement.querySelector('ion-select') as HTMLElement & { value: unknown };
    const clear = fixture.nativeElement.querySelector(
      'button[aria-label="component.select.clear"]'
    ) as HTMLButtonElement;
    let detail: InputChangeEventDetail | undefined;
    component.changeEvent.subscribe((event) => (detail = event as InputChangeEventDetail));

    clear.click();
    fixture.detectChanges();

    expect(component.value()).toBeUndefined();
    expect(control.value).toBeNull();
    expect(control.dirty).toBe(true);
    expect(component.displayedValue()).toBeNull();
    expect(ionSelect.value).toBeNull();
    expect(detail?.value).toBe('');
  });

  it('keeps the ion clear button hidden without a value, when required, disabled, or readonly', () => {
    fixture.componentRef.setInput('native', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button[aria-label="component.select.clear"]')).toBeNull();

    fixture.componentRef.setInput('value', 'br');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button[aria-label="component.select.clear"]')).toBeTruthy();
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button[aria-label="component.select.clear"]')).toBeNull();
    fixture.componentRef.setInput('clearInput', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button[aria-label="component.select.clear"]')).toBeTruthy();
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button[aria-label="component.select.clear"]')).toBeNull();
    fixture.componentRef.setInput('disabled', false);
    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('button[aria-label="component.select.clear"]')).toBeNull();
  });

  it('keeps both overlay icons absolute so clear visibility cannot change ion-select height', () => {
    fixture.componentRef.setInput('native', false);
    fixture.componentRef.setInput('value', 'br');
    fixture.detectChanges();
    const ionSelect = fixture.nativeElement.querySelector('ion-select') as HTMLElement;
    const wrapper = ionSelect.parentElement as HTMLElement;
    const clear = wrapper.querySelector('button[aria-label="component.select.clear"]') as HTMLElement;
    const chevron = wrapper.querySelector('ngx-decaf-icon[name="chevron-down"]') as HTMLElement;
    expect(wrapper.classList.contains('relative')).toBe(true);
    expect(ionSelect.classList.contains('dcf-select')).toBe(true);
    expect(selectTheme.clearButton).toContain('absolute');
    expect(selectTheme.chevronIcon).toContain('absolute');
    expect(selectTheme.clearButton).toContain('left-px');
    expect(selectTheme.clearButton).toContain('w-[max(2rem,calc(var(--dcf-control-height)*8/9))]');
    expect(selectTheme.clearButton).toContain('border-r');
    expect(selectTheme.clearButton).not.toContain('right-8');
    expect(selectTheme.triggerClearable).toBe('pl-[calc(max(2rem,calc(var(--dcf-control-height)*8/9))+0.75rem)]');
    expect(ionSelect.classList.contains('dcf-select-clearable')).toBe(true);
    expect(selectTheme.chevronIcon).toContain('right-3');
    expect(clear.parentElement).toBe(wrapper);
    expect(chevron.parentElement).toBe(wrapper);
    expect(wrapper.querySelector('ion-icon')).toBeNull();
  });

  it('updates value from ionChange and emits changeEvent on the ion branch', () => {
    fixture.componentRef.setInput('native', false);
    fixture.detectChanges();
    let detail: InputChangeEventDetail | undefined;
    component.changeEvent.subscribe((d) => (detail = d as InputChangeEventDetail));
    const ionSelect = fixture.nativeElement.querySelector('ion-select');
    ionSelect.dispatchEvent(new CustomEvent('ionChange', { detail: { value: 'br' } }));
    expect(component.value()).toBe('br');
    expect(detail?.value).toBe('br');
  });

  it('carries the dcf-select hook class on the ion branch', () => {
    fixture.componentRef.setInput('native', false);
    fixture.detectChanges();
    const ionSelect = fixture.nativeElement.querySelector('ion-select');
    expect(ionSelect.classList.contains('dcf-select')).toBe(true);
  });

  it('keeps the ion-select success class bound but paints no success colour (TICKET-22-12-2026-06)', () => {
    fixture.componentRef.setInput('native', false);
    fixture.componentRef.setInput('success', true);
    fixture.detectChanges();
    const ionSelect = fixture.nativeElement.querySelector('ion-select') as HTMLElement;
    expect(ionSelect.classList.contains('dcf-select-success')).toBe(true);
    const ionic = readFileSync(join(process.cwd(), 'src/assets/theme/overrides/ionic.scss'), 'utf8');
    expect(ionic).not.toMatch(/\.dcf-select-success\b/);
  });

  it('flips the disabled state hook class with the disabled input on the ion branch', () => {
    fixture.componentRef.setInput('native', false);
    fixture.detectChanges();
    const ionSelect = fixture.nativeElement.querySelector('ion-select');
    expect(ionSelect.classList.contains('dcf-select-disabled')).toBe(false);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(ionSelect.classList.contains('dcf-select-disabled')).toBe(true);
  });

  it('merges the popover cssClass under caller interface options', () => {
    fixture.componentRef.setInput('native', false);
    fixture.detectChanges();
    expect(component.resolvedInterfaceOptions()['cssClass']).toBe('dcf-select-popover');
    fixture.componentRef.setInput('interfaceOptions', { cssClass: 'caller-class', mode: 'md' });
    expect(component.resolvedInterfaceOptions()['cssClass']).toBe('caller-class');
    expect(component.resolvedInterfaceOptions()['mode']).toBe('md');
  });

  it('renders the field error through ngx-decaf-field-error and keeps the hint visible', () => {
    const ctrl = new FormControl('', { validators: Validators.required });
    fixture.componentRef.setInput('formControl', ctrl);
    fixture.componentRef.setInput('hint', 'This field is invalid');
    ctrl.markAsTouched();
    fixture.detectChanges();
    const alertEl = fixture.nativeElement.querySelector('ngx-decaf-field-error [role="alert"]');
    expect(alertEl).toBeTruthy();
    expect(alertEl.id).toBe(component.errorDomId());
    // real validation message: never a fallback to the helper text
    expect(alertEl.textContent).toContain('required');
    const hint = fixture.nativeElement.querySelector(`[id="${component.helperDomId()}"]`);
    expect(hint).toBeTruthy();
    expect(hint.textContent).toContain('This field is invalid');
    const control = trigger();
    expect(control.getAttribute('aria-invalid')).toBe('true');
    expect(control.getAttribute('aria-describedby')).toBe(`${component.errorDomId()} ${component.helperDomId()}`);
  });

  it('stacks the field messages below the control: the shared wrapper flexes as a column, never a row', () => {
    // the FormGroup branch wrapper (theme.formRow) is the shared control+messages container
    fixture.componentRef.setInput('formGroup', new FormGroup({ country: new FormControl('') }));
    const ctrl = new FormControl('', { validators: Validators.required });
    fixture.componentRef.setInput('formControl', ctrl);
    fixture.componentRef.setInput('hint', 'This field is invalid');
    ctrl.markAsTouched();
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const control = root.querySelector('[role="combobox"]') as HTMLElement;
    const alert = root.querySelector('[role="alert"]') as HTMLElement;
    expect(alert, 'the error renders').toBeTruthy();
    // walk up from the control to the element that also contains the rendered messages
    let wrapper: HTMLElement | null = control.parentElement;
    while (wrapper && !wrapper.contains(alert)) wrapper = wrapper.parentElement;
    expect(wrapper, 'a common wrapper of control and messages exists').toBeTruthy();
    expect(wrapper!.classList.contains('flex'), 'the wrapper is a flex group').toBe(true);
    expect(
      wrapper!.classList.contains('flex-col'),
      'the wrapper flexes as a COLUMN so the messages stack below the control (a row flex put them beside it)'
    ).toBe(true);
  });

  it('drops the error element and the aria error attributes when the error clears', () => {
    fixture.componentRef.setInput('hint', 'This field is invalid');
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();
    fixture.componentRef.setInput('error', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    const control = trigger();
    expect(control.getAttribute('aria-invalid')).toBeNull();
    expect(control.getAttribute('aria-describedby')).toBe(component.helperDomId());
    const hint = fixture.nativeElement.querySelector('p');
    expect(hint).toBeTruthy();
    expect(hint.textContent).toContain('This field is invalid');
  });

  describe('accessibility', () => {
    it('forwards ariaDescribedBy to the select and merges it with the error id', () => {
      fixture.componentRef.setInput('ariaDescribedBy', 'country-help country-status');
      fixture.detectChanges();
      let control = trigger();
      expect(control.getAttribute('aria-describedby')).toBe('country-help country-status');

      // a required touched control: its own error id joins AND the element really renders
      const ctrl = new FormControl('', { validators: Validators.required });
      ctrl.markAsTouched();
      fixture.componentRef.setInput('formControl', ctrl);
      fixture.detectChanges();
      expect(control.getAttribute('aria-describedby')).toBe(`country-help country-status ${component.errorDomId()}`);

      fixture.componentRef.setInput('native', false);
      fixture.detectChanges();
      control = fixture.nativeElement.querySelector('ion-select');
      expect(control.getAttribute('aria-describedby')).toBe(`country-help country-status ${component.errorDomId()}`);
    });

    it('exposes the combobox contract on the trigger and the listbox contract on the panel', () => {
      fixture.componentRef.setInput('label', 'Country');
      fixture.componentRef.setInput('required', true);
      fixture.detectChanges();
      const control = trigger();
      const id = control.id;
      expect(control.getAttribute('aria-expanded')).toBe('false');
      expect(control.getAttribute('aria-controls')).toBeNull();
      expect(control.getAttribute('aria-required')).toBe('true');
      expect(control.getAttribute('aria-labelledby')).toBe(`${id}-label`);
      expect(fixture.nativeElement.querySelector(`#${id}-label`)?.textContent).toContain('Country');
      open();
      expect(control.getAttribute('aria-expanded')).toBe('true');
      const listbox = fixture.nativeElement.querySelector('[role="listbox"]') as HTMLElement;
      expect(control.getAttribute('aria-controls')).toBe(listbox.id);
      expect(control.getAttribute('aria-activedescendant')).toBe(`${id}-option-0`);
      rows().forEach((row, index) => {
        expect(row.id).toBe(`${id}-option-${index}`);
        expect(row.getAttribute('aria-selected')).toBe('false');
      });
      expect(fixture.nativeElement.querySelector(`#${control.getAttribute('aria-activedescendant')}`)).toBe(rows()[0]);
    });

    it('names the trigger from the placeholder when there is no label', () => {
      fixture.componentRef.setInput('placeholder', 'Pick one');
      fixture.detectChanges();
      expect(trigger().getAttribute('aria-labelledby')).toBeNull();
      expect(trigger().getAttribute('aria-label')).toBe('Pick one');
    });

    it('moves with ArrowDown/ArrowUp wrapping, Home and End, and follows aria-activedescendant', () => {
      open();
      const id = trigger().id;
      expect(component.activeIndex()).toBe(0);
      key(trigger(), 'ArrowDown');
      expect(component.activeIndex()).toBe(1);
      expect(trigger().getAttribute('aria-activedescendant')).toBe(`${id}-option-1`);
      key(trigger(), 'ArrowDown');
      expect(component.activeIndex()).toBe(0);
      key(trigger(), 'ArrowUp');
      expect(component.activeIndex()).toBe(1);
      key(trigger(), 'Home');
      expect(component.activeIndex()).toBe(0);
      key(trigger(), 'End');
      expect(component.activeIndex()).toBe(1);
    });

    it('opens on ArrowDown, Enter and Space when closed', () => {
      for (const name of ['ArrowDown', 'Enter', ' ']) {
        key(trigger(), name === ' ' ? 'Space' : name);
        if (name === ' ')
          trigger().dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true }));
        fixture.detectChanges();
        if (!component.isOpen()) trigger().dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true }));
        expect(component.isOpen(), name).toBe(true);
        component.close();
        fixture.detectChanges();
      }
    });

    it('selects the active option exactly once on Enter, closes and refocuses the trigger', () => {
      const emitted: unknown[] = [];
      component.changeEvent.subscribe((d) => emitted.push(d.value));
      open();
      key(trigger(), 'ArrowDown');
      key(trigger(), 'Enter');
      expect(emitted).toEqual(['br']);
      expect(component.value()).toBe('br');
      expect(component.isOpen()).toBe(false);
      expect(document.activeElement === trigger() || trigger().matches(':focus')).toBe(true);
    });

    it('starts the active option on the selected one', () => {
      fixture.componentRef.setInput('value', 'br');
      fixture.detectChanges();
      open();
      expect(component.activeIndex()).toBe(1);
    });

    it('closes on Escape and returns focus to the trigger', () => {
      open();
      key(rows()[0], 'Escape');
      expect(component.isOpen()).toBe(false);
      expect(trigger().matches(':focus')).toBe(true);
    });

    it('default-prevented Escape when it closes an open panel so a hosting dialog stays open', () => {
      open();
      const closing = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      rows()[0].dispatchEvent(closing);
      fixture.detectChanges();
      expect(component.isOpen()).toBe(false);
      expect(closing.defaultPrevented).toBe(true);

      const alreadyClosed = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      trigger().dispatchEvent(alreadyClosed);
      fixture.detectChanges();
      expect(component.isOpen()).toBe(false);
      expect(alreadyClosed.defaultPrevented).toBe(false);
    });

    it('closes on Tab without trapping focus and when focus leaves the control', () => {
      open();
      key(trigger(), 'Tab');
      expect(component.isOpen()).toBe(false);
      open();
      trigger().dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }));
      fixture.detectChanges();
      expect(component.isOpen()).toBe(false);
    });

    it('keeps the panel open while focus moves inside the control', () => {
      open();
      trigger().dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: rows()[0] }));
      expect(component.isOpen()).toBe(true);
    });

    it('never opens when disabled or readonly', () => {
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(trigger().getAttribute('aria-disabled')).toBe('true');
      expect(trigger().getAttribute('tabindex')).toBe('-1');
      open();
      key(trigger(), 'Enter');
      expect(component.isOpen()).toBe(false);
      fixture.componentRef.setInput('disabled', false);
      fixture.componentRef.setInput('readonly', true);
      fixture.detectChanges();
      expect(trigger()).toBeNull();
    });

    it('rotates the chevron while open and hides it from assistive technology', () => {
      const chevron = (): HTMLElement => trigger().querySelector('[aria-hidden="true"]') as HTMLElement;
      expect(chevron().className).not.toContain(selectTheme.chevronOpen);
      open();
      for (const token of `${selectTheme.chevronIcon} ${selectTheme.chevronOpen}`.split(' ')) {
        expect(chevron().className).toContain(token);
      }
    });
  });

  describe('generic label of a blank empty option', () => {
    const setOptions = (opts: { value: unknown; text?: string }[], value?: unknown): void => {
      TestBed.inject(TranslateService).setTranslation(
        'en',
        { component: { select: { no_selection: 'No selection' } } },
        true
      );
      TestBed.inject(TranslateService).use('en');
      fixture.componentRef.setInput('options', opts);
      if (value !== undefined) fixture.componentRef.setInput('value', value);
      fixture.detectChanges();
    };

    it('shows the generic label on the trigger and the panel row for blank labels', () => {
      setOptions(
        [
          { value: '', text: '  ' },
          { value: 'us', text: 'United States' },
        ],
        ''
      );
      expect(trigger().textContent).toContain('No selection');
      open();
      expect(rows()[0].textContent).toContain('No selection');
    });

    it('also covers null/undefined values and a missing text', () => {
      setOptions([{ value: null }, { value: undefined, text: '' }, { value: 'us', text: 'US' }]);
      open();
      expect(
        rows()
          .slice(0, 2)
          .map((r) => r.textContent?.trim())
      ).toEqual(['No selection', 'No selection']);
    });

    it('filters by the generic label', () => {
      setOptions([{ value: '', text: '' }, ...Array.from({ length: 12 }, (_, i) => ({ value: i, text: `Opt ${i}` }))]);
      open();
      const input = search() as HTMLInputElement;
      input.value = 'no sel';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(rows()).toHaveLength(1);
    });

    it('keeps a consumer label and the consumer array untouched', () => {
      const opts = [
        { value: '', text: 'Anything' },
        { value: '', text: '' },
      ];
      setOptions(opts);
      expect(component.resolvedOptions()[0]).toBe(opts[0]);
      expect(component.resolvedOptions()[1].text).toBe('No selection');
      expect(opts[1].text).toBe('');
    });

    it('does not add an empty option to a list without one', () => {
      expect(component.resolvedOptions()).toBe(component.options());
      expect(component.resolvedOptions()).toHaveLength(2);
    });

    it('ships the i18n key in en and pt', () => {
      expect(libEn.component.select.no_selection).toBe('No selection');
      expect(libPt.component.select.no_selection).toBe('Nenhum selecionado');
    });
  });

  describe('search', () => {
    it('renders no search box with 6 options or fewer', () => {
      manyOptions(6);
      open();
      expect(search()).toBeNull();
      expect(component.searchable()).toBe(false);
    });

    it('renders a named search box above 6 options and focuses it on open', () => {
      manyOptions(7);
      open();
      const input = search();
      expect(input).toBeTruthy();
      expect(input?.getAttribute('aria-label')).toBe('component.select.search');
      expect(document.activeElement).toBe(input);
      expect(input?.getAttribute('aria-controls')).toBe(fixture.nativeElement.querySelector('[role="listbox"]').id);
      expect(trigger().getAttribute('aria-activedescendant')).toBeNull();
      expect(input?.getAttribute('aria-activedescendant')).toBe(`${trigger().id}-option-0`);
    });

    it('filters case-insensitively and resets the term when the panel closes', () => {
      manyOptions(9);
      open();
      const input = search() as HTMLInputElement;
      input.value = 'OPTION 1';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(rows().map((row) => row.textContent?.trim())).toEqual(['Option 1']);
      component.close();
      fixture.detectChanges();
      open();
      expect(rows().length).toBe(9);
      expect((search() as HTMLInputElement).value).toBe('');
    });

    it('filters on the translated text when translatable and on the raw text otherwise', () => {
      const translate = TestBed.inject(TranslateService);
      translate.setTranslation('en', { 'opt.alpha': 'Zeta' });
      translate.use('en');
      fixture.componentRef.setInput('translatable', true);
      fixture.componentRef.setInput('options', [
        { value: 'a', text: 'opt.alpha' },
        ...Array.from({ length: 7 }, (_, i) => ({ value: `x${i}`, text: `Other ${i}` })),
      ]);
      fixture.detectChanges();
      open();
      const input = search() as HTMLInputElement;
      input.value = 'zet';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(rows().map((row) => row.textContent?.trim())).toEqual(['Zeta']);

      fixture.componentRef.setInput('translatable', false);
      fixture.detectChanges();
      expect(rows().length).toBe(0);
      input.value = 'opt.al';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(rows().map((row) => row.textContent?.trim())).toEqual(['opt.alpha']);
    });

    it('shows the translated no-results row when nothing matches', () => {
      manyOptions(8);
      open();
      const input = search() as HTMLInputElement;
      input.value = 'zzz';
      input.dispatchEvent(new Event('input'));
      fixture.detectChanges();
      expect(rows().length).toBe(0);
      const empty = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
      expect(empty.textContent).toContain('component.select.no_results');
      for (const token of selectTheme.empty.split(' ')) expect(empty.className).toContain(token);
    });

    it('ArrowDown moves from the search into the options and Enter selects the active one once', () => {
      const emitted: unknown[] = [];
      component.changeEvent.subscribe((d) => emitted.push(d.value));
      manyOptions(8);
      open();
      const input = search() as HTMLInputElement;
      key(input, 'ArrowDown');
      key(input, 'ArrowDown');
      expect(component.activeIndex()).toBe(2);
      expect(input.getAttribute('aria-activedescendant')).toBe(`${trigger().id}-option-2`);
      key(input, 'Enter');
      expect(emitted).toEqual([2]);
      expect(component.isOpen()).toBe(false);
    });

    it('Escape in the search box closes the panel and refocuses the trigger', () => {
      manyOptions(8);
      open();
      key(search() as HTMLInputElement, 'Escape');
      expect(component.isOpen()).toBe(false);
      expect(trigger().matches(':focus')).toBe(true);
    });

    it('caps the option list height with vertical scroll', () => {
      manyOptions(30);
      open();
      const list = fixture.nativeElement.querySelector('[role="listbox"]') as HTMLElement;
      for (const token of selectTheme.list.split(' ')) expect(list.className).toContain(token);
      expect(selectTheme.list).toContain('max-h-60');
      expect(selectTheme.list).toContain('overflow-y-auto');
    });
  });

  describe('controlled', () => {
    it('emits the requested value and keeps showing the host value when the host does not change it', async () => {
      fixture.componentRef.setInput('value', 'us');
      fixture.componentRef.setInput('controlled', true);
      fixture.detectChanges();
      let emitted: unknown;
      component.changeEvent.subscribe((detail) => (emitted = detail.value));
      open();
      rows()[1].click();
      fixture.detectChanges();
      expect(emitted).toBe('br');
      expect(component.value()).toBe('us');
      expect(trigger().textContent).toContain('United States');

      fixture.componentRef.setInput('native', false);
      fixture.detectChanges();
      const ionSelect = fixture.nativeElement.querySelector('ion-select');
      ionSelect.value = 'br';
      ionSelect.dispatchEvent(new CustomEvent('ionChange', { detail: { value: 'br' }, bubbles: true }));
      await fixture.whenStable();
      await new Promise((resolve) => setTimeout(resolve, 0));
      fixture.detectChanges();
      expect(emitted).toBe('br');
      expect(component.value()).toBe('us');
      expect(ionSelect.value).toBe('us');
    });

    it('restores the ion select after it was set to the requested value', () => {
      fixture.componentRef.setInput('value', 'us');
      fixture.componentRef.setInput('controlled', true);
      fixture.componentRef.setInput('native', false);
      fixture.detectChanges();
      const ionSelect = fixture.nativeElement.querySelector('ion-select') as HTMLIonSelectElement;
      ionSelect.value = 'br';
      ionSelect.dispatchEvent(new CustomEvent('ionChange', { detail: { value: 'br' }, bubbles: true }));
      expect(ionSelect.value).toBe('us');
    });

    it('keeps the FormControl and the display on the host value when bound to a form group on the custom and ion branches', async () => {
      const formGroup = new FormGroup({ country: new FormControl('us') });
      fixture.componentRef.setInput('formGroup', formGroup);
      fixture.componentRef.setInput('controlled', true);
      fixture.detectChanges();
      let emitted: unknown;
      component.changeEvent.subscribe((detail) => (emitted = detail.value));

      open();
      rows()[1].click();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(emitted).toBe('br');
      expect(formGroup.get('country')?.value).toBe('us');
      expect(trigger().textContent).toContain('United States');

      fixture.componentRef.setInput('native', false);
      fixture.detectChanges();
      const ionSelect = fixture.nativeElement.querySelector('ion-select') as HTMLIonSelectElement;
      ionSelect.value = 'br';
      ionSelect.dispatchEvent(new CustomEvent('ionChange', { detail: { value: 'br' }, bubbles: true }));
      await fixture.whenStable();
      await new Promise((resolve) => setTimeout(resolve, 0));
      fixture.detectChanges();
      expect(emitted).toBe('br');
      expect(formGroup.get('country')?.value).toBe('us');
      expect(ionSelect.value).toBe('us');
    });

    it('shows the new value when the host accepts it', () => {
      fixture.componentRef.setInput('value', 'us');
      fixture.componentRef.setInput('controlled', true);
      fixture.detectChanges();
      open();
      rows()[1].click();
      fixture.componentRef.setInput('value', 'br');
      fixture.detectChanges();
      expect(trigger().textContent).toContain('Brazil');
    });

    it('keeps the uncontrolled default behaviour unchanged', () => {
      open();
      rows()[1].click();
      fixture.detectChanges();
      expect(component.value()).toBe('br');
      expect(trigger().textContent).toContain('Brazil');
    });
  });

  it('defers the error message to the crud-field when hosted by one', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: DCF_CRUD_FIELD_HOST, useValue: { inputId: () => 'hosted-base' } }],
      imports: [DcfSelectComponent, TranslateModule.forRoot()],
    }).compileComponents();
    const crudFixture = TestBed.createComponent(DcfSelectComponent);
    crudFixture.componentRef.setInput('name', 'hosted');
    crudFixture.componentRef.setInput('hint', 'This field is invalid');
    crudFixture.componentRef.setInput('error', true);
    crudFixture.detectChanges();
    expect(crudFixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    const control = crudFixture.nativeElement.querySelector('[role="combobox"]');
    expect(control.getAttribute('aria-invalid')).toBe('true');
  });

  describe('interface resolution (upstream crud-field scheme)', () => {
    it('upgrades popover to modal above 10 options', () => {
      fixture.componentRef.setInput(
        'options',
        Array.from({ length: 11 }, (_, i) => ({ value: String(i), text: `Option ${i}` }))
      );
      fixture.componentRef.setInput('interface', 'popover');
      expect(component.resolvedInterface()).toBe('modal');
    });

    it('forces popover with at most one option', () => {
      fixture.componentRef.setInput('options', [{ value: 'one', text: 'One' }]);
      fixture.componentRef.setInput('interface', 'alert');
      expect(component.resolvedInterface()).toBe('popover');
    });

    it('keeps a non-popover interface within the middle range', () => {
      fixture.componentRef.setInput('interface', 'alert');
      expect(component.resolvedInterface()).toBe('alert');
    });

    it('hides non-selected options on the modal branch of the ion-select', () => {
      fixture.componentRef.setInput('native', false);
      fixture.componentRef.setInput('value', '5');
      fixture.componentRef.setInput(
        'options',
        Array.from({ length: 11 }, (_, i) => ({ value: String(i), text: `Option ${i}` }))
      );
      fixture.detectChanges();
      const opts = fixture.nativeElement.querySelectorAll('ion-select-option');
      expect(opts.length).toBe(1);
      expect(opts[0].textContent).toContain('Option 5');
    });
  });

  describe('selectTheme contract', () => {
    it('should style the trigger with the shared form field theme base, default state and the trigger slot', () => {
      const control = trigger();
      for (const token of [
        ...formFieldTheme.base.split(' '),
        ...formFieldTheme.default.split(' '),
        ...selectTheme.trigger.split(' '),
      ]) {
        expect(control.className).toContain(token);
      }
      expect(control.parentElement?.className).toContain(selectTheme.combo);
    });

    it('should swap the form field state classes for disabled and error', () => {
      fixture.componentRef.setInput('error', true);
      fixture.detectChanges();
      for (const token of formFieldTheme.error.split(' ')) expect(trigger().className).toContain(token);
      fixture.componentRef.setInput('error', false);
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      for (const token of formFieldTheme.disabled.split(' ')) expect(trigger().className).toContain(token);
    });

    it('should render the placeholder and the selected text with their slots', () => {
      hasClasses(trigger().querySelector('span'), selectTheme.placeholder);
      fixture.componentRef.setInput('value', 'br');
      fixture.detectChanges();
      hasClasses(trigger().querySelector('span'), selectTheme.triggerText);
    });

    it('should render the placeholder with the AA palette, never gray-400 or translucent white (owner decision 2026-12-10)', () => {
      const placeholder = trigger().querySelector('span') as HTMLElement;
      for (const token of ['text-gray-500', 'dark:text-white/50'])
        expect(placeholder.classList.contains(token)).toBe(true);
      expect(placeholder.className).not.toContain('text-gray-400');
      expect(placeholder.className).not.toContain('white/30');
      expect(placeholder.className).not.toContain('dark:text-gray-100');
    });

    it('should raise the wrapper above sibling fields only while open', () => {
      const wrapper = trigger().parentElement as HTMLElement;
      expect(wrapper.classList.contains(selectTheme.comboOpen)).toBe(false);
      open();
      expect(wrapper.classList.contains(selectTheme.comboOpen)).toBe(true);
    });

    it('should render the panel, list, search and option slots', () => {
      manyOptions(8);
      fixture.componentRef.setInput('value', 3);
      fixture.detectChanges();
      open();
      const panel = fixture.nativeElement.querySelector('[role="listbox"]').parentElement as HTMLElement;
      for (const token of [...selectTheme.dropdown.split(' '), selectTheme.dropdownGap]) {
        expect(panel.className).toContain(token);
      }
      hasClasses((search() as HTMLElement).parentElement, selectTheme.search);
      hasClasses(search(), selectTheme.searchInput);
      // Panel filter derives from --dcf-control-height (8/9 min height, 7/18 font), no fixed class.
      expect(search()!.classList.contains('min-h-[calc(var(--dcf-control-height)*8/9)]')).toBe(true);
      expect(search()!.classList.contains('text-[length:calc(var(--dcf-control-height)*7/18)]')).toBe(true);
      expect(search()!.classList.contains('min-h-8')).toBe(false);
      expect(search()!.classList.contains('text-sm')).toBe(false);
      const [first, , , selected] = rows();
      for (const token of selectTheme.option.split(' ')) expect(first.className).toContain(token);
      hasClasses(selected, selectTheme.optionActive);
      expect(first.classList.contains('bg-gray-100')).toBe(false);
      for (const token of selectTheme.optionUnselected.split(' ')) expect(first.className).toContain(token);
      for (const token of selectTheme.optionSelected.split(' ')) expect(selected.className).toContain(token);
      const check = selected.querySelector('ngx-decaf-icon') as HTMLElement;
      expect(check).toBeTruthy();
      hasClasses(check, selectTheme.optionCheckIcon);
      expect(first.querySelector('ngx-decaf-icon')).toBeNull();
    });

    it('keeps the selected option dark text at primary-300 so it passes AA on the hover and active row (BUG-22-12-2026-15)', () => {
      for (const token of selectTheme.optionSelected.split(' ')) {
        expect(token, token).not.toBe('dark:text-primary-400');
      }
      expect(selectTheme.optionSelected.split(' ')).toContain('dark:text-primary-300');
      manyOptions(4);
      fixture.componentRef.setInput('value', 1);
      fixture.detectChanges();
      open();
      const selected = rows()[1];
      expect(selected.classList.contains('dark:text-primary-300')).toBe(true);
      expect(selected.classList.contains('dark:text-primary-400')).toBe(false);
    });

    it('keeps a single focus indicator on the panel search input: strong border and ring, no outline (TICKET-10-12-2026-02)', () => {
      manyOptions(8);
      fixture.componentRef.setInput('value', 3);
      fixture.detectChanges();
      open();
      const input = search() as HTMLElement;
      const outlineTokens = input.className
        .split(' ')
        .filter(Boolean)
        .filter((t) => t.includes('outline') && t !== 'focus:outline-hidden');
      expect(outlineTokens).toEqual([]);
      for (const token of [
        'focus:outline-hidden',
        'focus:ring-3',
        'focus:border-primary-500',
        'focus:ring-primary-500/20',
        'dark:focus:border-primary-300',
      ]) {
        expect(input.className).toContain(token);
      }
    });

    it('should append the disabled option slot', () => {
      fixture.componentRef.setInput('options', [{ value: 'a', text: 'A', disabled: true }]);
      fixture.detectChanges();
      open();
      for (const token of selectTheme.optionDisabled.split(' ')) expect(rows()[0].className).toContain(token);
    });

    it('should pad the trigger and render the clear slots while a value can be cleared', () => {
      expect(trigger().className).not.toContain(selectTheme.triggerClearable);
      fixture.componentRef.setInput('value', 'br');
      fixture.detectChanges();
      for (const token of selectTheme.triggerClearable.split(' ')) expect(trigger().className).toContain(token);
      const clear = fixture.nativeElement.querySelector('button') as HTMLElement;
      for (const token of selectTheme.clearButton.split(' ')) expect(clear.className).toContain(token);
      const clearIcon = clear.querySelector('ngx-decaf-icon') as HTMLElement;
      expect(clearIcon.querySelector('svg')).toBeTruthy();
      hasClasses(clearIcon, selectTheme.clearIcon);
    });

    it('should render the chevron as an icon component and rotate it while open', () => {
      const chevron = (): HTMLElement => trigger().querySelector('ngx-decaf-icon') as HTMLElement;
      hasClasses(chevron(), selectTheme.chevronIcon);
      expect(chevron().classList.contains(selectTheme.chevronOpen)).toBe(false);
      open();
      expect(chevron().classList.contains(selectTheme.chevronOpen)).toBe(true);
    });

    it('keeps the overlay chevron above the ion-select host, which Ionic paints with z-index 2', () => {
      // The ion branch renders the chevron as a sibling of ion-select; without a z-index the
      // opaque ion surface covers it in dark mode (BUG-10-12-2026-03).
      expect(selectTheme.chevronIcon.split(' ')).toContain('z-10');
    });

    it('shows one focus indicator on the ion branch: no outline class, the ring and border come from ionic.scss (TICKET-22-12-2026-02)', () => {
      const tokens = selectTheme.ionicTrigger.split(' ');
      expect(tokens).toContain('dcf-select');
      expect(tokens).toContain('focus-within:outline-hidden');
      expect(tokens.filter((t) => t.includes('outline') && t !== 'focus-within:outline-hidden')).toEqual([]);
    });

    it('should render the hint with the theme classes when provided', () => {
      fixture.componentRef.setInput('hint', 'Pick a country');
      fixture.detectChanges();
      const hint = fixture.nativeElement.querySelector('p');
      expect(hint).toBeTruthy();
      for (const token of selectTheme.hint.split(' ')) {
        expect(hint.className).toContain(token);
      }
    });

    it('should render the read-only slots', () => {
      fixture.componentRef.setInput('readonly', true);
      fixture.componentRef.setInput('value', 'br');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector(`.${selectTheme.readonlyGroup}`)).toBeTruthy();
      expect(fixture.nativeElement.querySelector(`.${selectTheme.readonlyText.split(' ')[0]}`).textContent).toContain(
        'Brazil'
      );
    });

    it('should keep every slot single-spaced', () => {
      for (const [slot, value] of Object.entries(selectTheme)) {
        expect(value, slot).not.toContain('  ');
        expect(value, slot).toBe(value.trim());
      }
    });

    it('paints a bordered className on the trigger only: the wrapper drops the box (BUG-22-12-2026-09)', () => {
      const caller = 'w-44 rounded-md border border-gray-300 bg-white px-2 shadow-theme-xs';
      fixture.componentRef.setInput('className', caller);
      fixture.detectChanges();
      hasClasses(trigger(), caller);
      // The wrapper keeps the caller width (it anchors the panel and the clear button) and no paint.
      hasClasses(trigger().parentElement, 'w-44 border-0! bg-transparent! p-0! shadow-none! ring-0!');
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

  it('DcfSelectComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });

  describe('top-layer panel', () => {
    const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
    afterEach(() => {
      delete proto['showPopover'];
      delete proto['hidePopover'];
    });
    const panel = (): HTMLElement => fixture.nativeElement.querySelector('[role="listbox"]').parentElement;

    it('promotes the open panel to the top layer, anchored to the trigger', () => {
      const showPopover = vi.fn();
      proto['showPopover'] = showPopover;
      proto['hidePopover'] = vi.fn();
      component.toggleDropdown();
      fixture.detectChanges();
      expect(showPopover).toHaveBeenCalled();
      expect(panel().getAttribute('popover')).toBe('manual');
      expect(panel().style.position).toBe('fixed');
      expect(panel().contains(fixture.nativeElement.querySelector('[role="option"]'))).toBe(true);
    });

    it('falls back to the in-flow panel without the Popover API', () => {
      component.toggleDropdown();
      fixture.detectChanges();
      expect(component.isOpen()).toBe(true);
      expect(panel().hasAttribute('popover')).toBe(false);
      expect(panel().getAttribute('style')).toBeNull();
    });

    it('removes the popover state when the panel closes', () => {
      proto['showPopover'] = vi.fn();
      const hidePopover = vi.fn();
      proto['hidePopover'] = hidePopover;
      component.toggleDropdown();
      fixture.detectChanges();
      component.toggleDropdown();
      fixture.detectChanges();
      expect(hidePopover).toHaveBeenCalled();
      expect(fixture.nativeElement.querySelector('[role="listbox"]')).toBeNull();
    });
  });
});
