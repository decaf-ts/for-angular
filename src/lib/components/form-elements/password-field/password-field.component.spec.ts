import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { DCF_CRUD_FIELD_HOST } from '../../../shared/tokens';
import type {
  InputChangeEventDetail,
  InputInputEventDetail,
} from '../../../directives/form-field/form-field.directive';
import { NgxRenderingEngine } from '../../../engine/NgxRenderingEngine';
import { DcfPasswordFieldComponent } from './password-field.component';
import { passwordFieldTheme } from './theme';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';

describe('DcfPasswordFieldComponent', () => {
  let fixture: ComponentFixture<DcfPasswordFieldComponent>;
  let component: DcfPasswordFieldComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [DcfPasswordFieldComponent, TranslateModule.forRoot()],
    }).compileComponents();

    fixture = TestBed.createComponent(DcfPasswordFieldComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'password');
    fixture.detectChanges();
  });

  it('creates instance', () => {
    expect(component).toBeTruthy();
  });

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

  it('registers under the ngx-decaf-password-field tag for dynamic rendering', () => {
    expect(NgxRenderingEngine.components('ngx-decaf-password-field').constructor).toBe(DcfPasswordFieldComponent);
  });

  it('renders ngx-decaf-label when label is provided', () => {
    fixture.componentRef.setInput('label', 'Password');
    fixture.detectChanges();
    const labelEl = fixture.nativeElement.querySelector('ngx-decaf-label');
    expect(labelEl).toBeTruthy();
    expect(labelEl.textContent).toContain('Password');
  });

  it('defaults to masked password type and showPassword=false', () => {
    expect(component.showPassword()).toBe(false);
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.type).toBe('password');
  });

  it('toggles password visibility when button is clicked', () => {
    const toggleBtn = fixture.nativeElement.querySelector('button[aria-label]') as HTMLButtonElement;
    expect(toggleBtn).toBeTruthy();

    toggleBtn.click();
    fixture.detectChanges();

    expect(component.showPassword()).toBe(true);
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(input.type).toBe('text');
    const iconEl = fixture.nativeElement.querySelector('ngx-decaf-icon');
    expect(iconEl).toBeTruthy();

    toggleBtn.click();
    fixture.detectChanges();
    expect(component.showPassword()).toBe(false);
    expect(input.type).toBe('password');
  });

  it('updates value and emits inputEvent on user typing', () => {
    let emitted: InputInputEventDetail | undefined;
    component.inputEvent.subscribe((d) => (emitted = d));

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'Secret123!';
    input.dispatchEvent(new Event('input'));
    expect(component.value()).toBe('Secret123!');
    expect(emitted?.value).toBe('Secret123!');
  });

  it('emits changeEvent on change', () => {
    let emitted: InputChangeEventDetail | { value: Array<string | number> } | undefined;
    component.changeEvent.subscribe((d) => (emitted = d));

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = 'Secret123!';
    input.dispatchEvent(new Event('change'));
    expect(component.value()).toBe('Secret123!');
    expect(emitted?.value).toBe('Secret123!');
  });

  it('masks value in read-only mode', () => {
    fixture.componentRef.setInput('value', 'Secret123!');
    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('••••••••');
  });

  it('clears value when handleClearValue is invoked', () => {
    fixture.componentRef.setInput('value', 'Secret123!');
    fixture.detectChanges();
    component.handleClearValue();
    expect(component.value()).toBeUndefined();
  });

  it('renders only the show/hide button with clearInput and a value, and none without showToggle', () => {
    fixture.componentRef.setInput('value', 'Secret123!');
    fixture.componentRef.setInput('clearInput', true);
    fixture.detectChanges();
    const buttons = Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[];
    expect(buttons).toHaveLength(1);
    expect(buttons[0].getAttribute('aria-label')).toBe('common.show_password');

    fixture.componentRef.setInput('showToggle', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('button')).toHaveLength(0);
  });

  describe('passwordFieldTheme contract', () => {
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
      fixture.componentRef.setInput('value', 'Secret123!');
      fixture.componentRef.setInput('readonly', true);
      fixture.detectChanges();
      expectSlotRendered(passwordFieldTheme.readonlyGroup);
      expectSlotRendered(passwordFieldTheme.readonlyText);
    });

    it('renders the standalone branch slots: group wrapper, actions wrapper and toggle icon', () => {
      fixture.componentRef.setInput('value', 'Secret123!');
      fixture.detectChanges();
      expectSlotRendered(passwordFieldTheme.group.standalone);
      expectSlotRendered(passwordFieldTheme.actionsWrap);
      expectSlotRendered(passwordFieldTheme.toggleIcon);
    });

    it('renders the form-group branch slots: group wrapper, actions wrapper and toggle icon', () => {
      fixture.componentRef.setInput('formGroup', new FormGroup({ password: new FormControl('') }));
      fixture.componentRef.setInput('value', 'Secret123!');
      fixture.detectChanges();
      expectSlotRendered(passwordFieldTheme.group.form);
      expectSlotRendered(passwordFieldTheme.actionsWrap);
      expectSlotRendered(passwordFieldTheme.toggleIcon);
    });

    it('renders the hint slot', () => {
      fixture.componentRef.setInput('hint', 'At least 8 characters');
      fixture.detectChanges();
      expectSlotRendered(passwordFieldTheme.hint);
    });
  });

  it('standalone in error renders one shared field error, keeps the helper visible and points at both ids', () => {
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
    const input = root.querySelector('input') as HTMLInputElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    // order: caller ids (none), then the error id, then the helper id
    expect(input.getAttribute('aria-describedby')).toBe(`${component.errorDomId()} ${component.helperDomId()}`);
    expect(root.querySelector(`[id="${component.helperDomId()}"]`)).toBeTruthy();
  });

  it('inside a crud-field host renders no own error and still points at the shared error id', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: DCF_CRUD_FIELD_HOST, useValue: { inputId: () => 'password-host' } }],
      imports: [DcfPasswordFieldComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfPasswordFieldComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'password');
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
      ).toContain('password-host-error');
    }
  });

  it('without an error shows the hint and renders no error element', () => {
    fixture.componentRef.setInput('hint', 'Some hint');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Some hint');
  });

  it('DcfPasswordFieldComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
})
