import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { DCF_CRUD_FIELD_HOST } from '../../../shared/tokens';
import { DcfTimePickerComponent } from './time-picker.component';
import { timePickerTheme } from './theme';
import { TranslateModule } from '@ngx-translate/core';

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

    it('renders the readonly branch slots', () => {
      fixture.componentRef.setInput('readonly', true);
      fixture.detectChanges();
      expectSlotRendered(timePickerTheme.readonlyGroup);
      expectSlotRendered(timePickerTheme.readonlyText);
    });

    it('renders the standalone branch slots: group wrapper, clear button, icons and hint', () => {
      fixture.componentRef.setInput('value', '14:30');
      fixture.componentRef.setInput('hint', 'Pick a time');
      fixture.detectChanges();
      expectSlotRendered(timePickerTheme.group.standalone);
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

  it('DcfTimePickerComponent theme input overrides every theme slot one level deep', () => {
    const read = (): Record<string, unknown> =>
      (component as unknown as { resolvedTheme: () => Record<string, unknown> }).resolvedTheme();
    expect(typeof (component as unknown as { theme: unknown }).theme).toBe('function');
    const defaults = read();
    const leaves: string[][] = [];
    const walk = (value: unknown, path: string[]): void => {
      if (typeof value === 'string') {
        leaves.push(path);
        return;
      }
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        for (const [key, child] of Object.entries(value)) walk(child, [...path, key]);
      }
    };
    walk(defaults, []);
    expect(leaves.length).toBeGreaterThan(0);
    const valueAt = (source: unknown, path: string[]): unknown =>
      path.reduce<unknown>((acc, key) => (acc as Record<string, unknown>)[key], source);
    for (const path of leaves) {
      const override: Record<string, unknown> = {};
      let cursor = override;
      path.forEach((key, index) => {
        if (index === path.length - 1) {
          cursor[key] = 'theme-probe-slot';
        } else {
          cursor[key] = {};
          cursor = cursor[key] as Record<string, unknown>;
        }
      });
      fixture.componentRef.setInput('theme', override);
      fixture.detectChanges();
      expect(valueAt(read(), path), path.join('.')).toBe('theme-probe-slot');
      for (const other of leaves.filter((p) => p.join('.') !== path.join('.') && !(path.length > 2 && p.slice(0, 2).join('.') === path.slice(0, 2).join('.')))) {
        expect(valueAt(read(), other), `sibling ${other.join('.')}`).toBe(valueAt(defaults, other));
      }
    }
    fixture.componentRef.setInput('theme', undefined);
    fixture.detectChanges();
    expect(read()).toEqual(defaults);
  });
})
