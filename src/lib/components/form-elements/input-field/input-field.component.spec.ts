import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DcfInputFieldComponent } from './input-field.component';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { inputFieldTheme } from './theme';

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

  it.each([false, true])(
    'combines description IDs without duplicates and adds the error ID only when it exists (form group: %s)',
    (form) => {
      if (form) fixture.componentRef.setInput('formGroup', new FormGroup({ email: new FormControl('') }));
      fixture.detectChanges();
      const nativeInput = fixture.nativeElement.querySelector('input') as HTMLInputElement;
      expect(nativeInput.hasAttribute('aria-describedby')).toBe(false);
      fixture.componentRef.setInput('ariaDescribedBy', 'help  email-error help');
      fixture.detectChanges();
      expect(nativeInput.getAttribute('aria-describedby')).toBe('help email-error');
      // Standalone (no crud-field host) the component renders no error element, so the error id
      // is NOT added; caller-provided description ids are kept as-is.
      fixture.componentRef.setInput('error', true);
      fixture.detectChanges();
      expect(nativeInput.getAttribute('aria-describedby')).toBe('help email-error');
      fixture.componentRef.setInput('ariaDescribedBy', 'help other');
      fixture.detectChanges();
      expect(nativeInput.getAttribute('aria-describedby')).toBe('help other');
      fixture.componentRef.setInput('ariaDescribedBy', undefined);
      fixture.detectChanges();
      expect(nativeInput.hasAttribute('aria-describedby')).toBe(false);
      fixture.componentRef.setInput('error', false);
      fixture.detectChanges();
      expect(nativeInput.hasAttribute('aria-describedby')).toBe(false);
    }
  );

  it('standalone invalid field has no aria-describedby pointing to a missing id', () => {
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();
    const nativeInput = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    expect(nativeInput.getAttribute('aria-invalid')).toBe('true');
    const described = nativeInput.getAttribute('aria-describedby');
    const renderedIds = new Set(
      Array.from(fixture.nativeElement.querySelectorAll('[id]')).map((el) => (el as HTMLElement).id)
    );
    for (const id of (described ?? '').split(/\s+/).filter(Boolean)) {
      expect(renderedIds.has(id), `dangling aria-describedby reference: ${id}`).toBe(true);
    }
  });

  it('applies error classes when error=true', () => {
    fixture.componentRef.setInput('error', true);
    fixture.detectChanges();
    expect(component.elementClass).toContain('error-500');
  });

  it('applies success classes when success=true', () => {
    fixture.componentRef.setInput('success', true);
    fixture.detectChanges();
    expect(component.elementClass).toContain('success-500');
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
    expect(component.elementClass).toContain('focus:border-error-300');
    fixture.componentRef.setInput('error', false);
    fixture.componentRef.setInput('success', true);
    fixture.detectChanges();
    expect(component.elementClass).toContain('focus:outline-hidden');
    expect(component.elementClass).toContain('focus:border-success-300');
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
      fixture.componentRef.setInput('value', 'some text');
      fixture.detectChanges();
      expectSlotRendered(inputFieldTheme.group.standalone);
      expectSlotRendered(inputFieldTheme.inputWrap);
      expectSlotRendered(inputFieldTheme.clearButton);
      expectSlotRendered(inputFieldTheme.clearIcon);
    });

    it('renders the form-group branch slots: group wrapper, clear button and icon', () => {
      fixture.componentRef.setInput('formGroup', new FormGroup({ email: new FormControl('') }));
      fixture.componentRef.setInput('value', 'some text');
      fixture.detectChanges();
      expectSlotRendered(inputFieldTheme.group.form);
      expectSlotRendered(inputFieldTheme.inputWrap);
      expectSlotRendered(inputFieldTheme.clearButton);
      expectSlotRendered(inputFieldTheme.clearIcon);
    });

    it('renders the AA placeholder palette and a centered clear button around an 18px glyph', () => {
      fixture.componentRef.setInput('value', 'some text');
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

    it('keeps the hint and renders no field error when invalid', () => {
      fixture.componentRef.setInput('hint', 'Invalid value');
      fixture.componentRef.setInput('error', true);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('ngx-decaf-field-error')).toBeNull();
      expect(fixture.nativeElement.textContent).toContain('Invalid value');
    });
  });
});
