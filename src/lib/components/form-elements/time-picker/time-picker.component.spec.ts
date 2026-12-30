import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { DCF_CRUD_FIELD_HOST } from '../../../shared/tokens';
import { DcfTimePickerComponent } from './time-picker.component';
import { timePickerTheme } from './theme';
import { TranslateModule } from '@ngx-translate/core';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';

describe('DcfTimePickerComponent', () => {
  let fixture: ComponentFixture<DcfTimePickerComponent>;
  let component: DcfTimePickerComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [DcfTimePickerComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfTimePickerComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'meeting-time');
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('creates', () => expect(component).toBeTruthy());

  it('announces required on the native input of both branches without a native required attribute', () => {
    const input = () => fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input().hasAttribute('aria-required')).toBe(false);
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();
    expect(input().getAttribute('aria-required')).toBe('true');
    expect(input().hasAttribute('required')).toBe(false);
    fixture.componentRef.setInput('formGroup', new FormGroup({ 'meeting-time': new FormControl('') }));
    fixture.detectChanges();
    expect(input().getAttribute('aria-required')).toBe('true');
    expect(input().hasAttribute('required')).toBe(false);
    fixture.componentRef.setInput('required', false);
    fixture.detectChanges();
    expect(input().hasAttribute('aria-required')).toBe(false);
  });

  it('renders ngx-decaf-label when label is provided', () => {
    fixture.componentRef.setInput('label', 'Meeting Time');
    fixture.detectChanges();
    const labelEl = fixture.nativeElement.querySelector('ngx-decaf-label');
    expect(labelEl).toBeTruthy();
    expect(labelEl.textContent).toContain('Meeting Time');
  });

  it('renders input element', () => {
    expect(fixture.nativeElement.querySelector('input')).toBeTruthy();
  });

  it('accepts a default time (WithDefault story)', () => {
    fixture.componentRef.setInput('defaultTime', '14:30');
    expect(component.defaultTime()).toBe('14:30');
  });

  describe('timePickerTheme contract', () => {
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

    it('renders the control slot on the input', () => {
      expectSlotRendered(timePickerTheme.control);
    });

    it('renders the readonly branch slots', () => {
      fixture.componentRef.setInput('readonly', true);
      fixture.detectChanges();
      expectSlotRendered(timePickerTheme.readonlyGroup);
      expectSlotRendered(timePickerTheme.readonlyText);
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
        expect(timePickerTheme.clearButton.split(' ')).toContain(token);
      expect(timePickerTheme.clearButton).not.toMatch(/(^| )(right-|size-|top-1\/2)/);
    });

    it('reserves start padding for the clear strip only while it shows', () => {
      expect(timePickerTheme.controlClearable).toBe('pl-[calc(max(2rem,calc(var(--dcf-control-height)*8/9))+0.75rem)]');
      const input = (): HTMLInputElement =>
        fixture.nativeElement.querySelector('input:not([type="hidden"])') as HTMLInputElement;
      fixture.detectChanges();
      expect(input().classList.contains(timePickerTheme.controlClearable)).toBe(false);
      fixture.componentRef.setInput('value', '10:30');
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('button[aria-label]')).toBeTruthy();
      expect(input().classList.contains(timePickerTheme.controlClearable)).toBe(true);
    });

    it('disableClear never renders the clear button, beating clearInput and a value', () => {
      fixture.componentRef.setInput('value', '10:30');
      fixture.componentRef.setInput('clearInput', true);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('button[aria-label]')).toBeTruthy();
      fixture.componentRef.setInput('disableClear', true);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('button[aria-label]')).toBeNull();
      const input = fixture.nativeElement.querySelector('input:not([type="hidden"])') as HTMLInputElement;
      expect(input.classList.contains(timePickerTheme.controlClearable)).toBe(false);
      fixture.componentRef.setInput('disableClear', false);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('button[aria-label]')).toBeTruthy();
    });

    it('renders the standalone branch slots: group wrapper, clear button, icons and hint', () => {
      fixture.componentRef.setInput('value', '14:30');
      fixture.componentRef.setInput('hint', 'Pick a time');
      fixture.detectChanges();
      expectSlotRendered(timePickerTheme.group.standalone);
      expectSlotRendered(timePickerTheme.control);
      expectSlotRendered(timePickerTheme.clearButton);
      expectSlotRendered(timePickerTheme.clearIcon);
      expectSlotRendered(timePickerTheme.iconWrap);
      expectSlotRendered(timePickerTheme.icon);
      expectSlotRendered(timePickerTheme.hint);
    });

    it('renders the form-group branch slots: group wrapper, clear button, icons and hint', () => {
      fixture.componentRef.setInput('formGroup', new FormGroup({ 'meeting-time': new FormControl('') }));
      fixture.componentRef.setInput('value', '14:30');
      fixture.componentRef.setInput('hint', 'Pick a time');
      fixture.detectChanges();
      expectSlotRendered(timePickerTheme.group.form);
      expectSlotRendered(timePickerTheme.control);
      expectSlotRendered(timePickerTheme.clearButton);
      expectSlotRendered(timePickerTheme.clearIcon);
      expectSlotRendered(timePickerTheme.iconWrap);
      expectSlotRendered(timePickerTheme.icon);
      expectSlotRendered(timePickerTheme.hint);
    });
  });

  it('standalone in error renders one shared field error, keeps the helper visible and describes both ids', async () => {
    const ctrl = new FormControl('', { validators: Validators.required });
    fixture.componentRef.setInput('formControl', ctrl);
    fixture.componentRef.setInput('hint', 'Some hint');
    ctrl.markAsTouched();
    fixture.detectChanges();
    await fixture.whenStable();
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

  it('inside a crud-field host renders no own error and still points at the shared error id', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DCF_CRUD_FIELD_HOST, useValue: { inputId: () => 'meeting-time-host' } },
      ],
      imports: [DcfTimePickerComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfTimePickerComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'meeting-time');
    fixture.componentRef.setInput('hint', 'Some hint');
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    const described = Array.from(fixture.nativeElement.querySelectorAll('[aria-describedby]')) as HTMLElement[];
    expect(described.length, 'error state did not describe any control').toBeGreaterThan(0);
    for (const el of described) {
      expect(
        el.getAttribute('aria-describedby') ?? '',
        'wrapped control still points at the shared error id'
      ).toContain('meeting-time-host-error');
    }
  });

  it('without an error shows the hint and renders no error element', () => {
    fixture.componentRef.setInput('hint', 'Some hint');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Some hint');
  });

  it('DcfTimePickerComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
});
