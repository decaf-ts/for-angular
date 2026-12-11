import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FormControl, FormGroup } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import type { InputChangeEventDetail, InputInputEventDetail } from '../../../directives/form-field/form-field.directive';
import { DcfPasswordFieldComponent } from './password-field.component';
import { passwordFieldTheme } from './theme';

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

    it('renders the standalone branch slots: group wrapper, actions wrapper and icons', () => {
      fixture.componentRef.setInput('value', 'Secret123!');
      fixture.componentRef.setInput('clearInput', true);
      fixture.detectChanges();
      expectSlotRendered(passwordFieldTheme.group.standalone);
      expectSlotRendered(passwordFieldTheme.actionsWrap);
      expectSlotRendered(passwordFieldTheme.clearIcon);
      expectSlotRendered(passwordFieldTheme.toggleIcon);
    });

    it('renders the form-group branch slots: group wrapper, actions wrapper and icons', () => {
      fixture.componentRef.setInput(
        'formGroup',
        new FormGroup({ password: new FormControl('') }),
      );
      fixture.componentRef.setInput('value', 'Secret123!');
      fixture.componentRef.setInput('clearInput', true);
      fixture.detectChanges();
      expectSlotRendered(passwordFieldTheme.group.form);
      expectSlotRendered(passwordFieldTheme.actionsWrap);
      expectSlotRendered(passwordFieldTheme.clearIcon);
      expectSlotRendered(passwordFieldTheme.toggleIcon);
    });

    it('renders the hint slot', () => {
      fixture.componentRef.setInput('hint', 'At least 8 characters');
      fixture.detectChanges();
      expectSlotRendered(passwordFieldTheme.hint);
    });
  });

  it('standalone invalid field has no aria-describedby pointing to a missing id', () => {
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();
    const described = Array.from(fixture.nativeElement.querySelectorAll('[aria-describedby]')) as HTMLElement[];
    const renderedIds = new Set(
      Array.from(fixture.nativeElement.querySelectorAll('[id]')).map((el) => (el as HTMLElement).id)
    );
    // Standalone (no crud-field host) no error element renders, so the `<name>-error` id
    // must not exist and no aria-describedby reference may dangle.
    expect(fixture.nativeElement.querySelector('#password-error')).toBeNull();
    const invalid = Array.from(fixture.nativeElement.querySelectorAll('[aria-invalid="true"]'));
    expect(invalid.length, 'error state did not render on any element').toBeGreaterThan(0);
    for (const el of described) {
      for (const id of (el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean)) {
        expect(renderedIds.has(id), `dangling aria-describedby reference: ${id}`).toBe(true);
      }
    }
  });
});
